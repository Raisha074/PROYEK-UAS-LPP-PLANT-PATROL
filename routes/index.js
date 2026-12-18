const r=require('express').Router(),path=require('path');
const {sequelize,Player,Shift,MaintenanceEvent}=require('../models');
const E=require('../public/js/engine.js'),{recommend}=require('../services/ai'),{exportReport}=require('../services/report');
const wrap=f=>(q,s,n)=>f(q,s,n).catch(n);
const pid=q=>+((q.headers.cookie||'').match(/(?:^|; )pid=(\d+)/)||[])[1];
async function stats(){
  const ps=await Player.findAll({include:Shift,order:[['id','ASC']]});
  return ps.map(p=>{const s=p.Shifts;return{id:p.id,name:p.name,avatar:p.avatar,total:Math.round(s.reduce((a,x)=>a+x.score,0)),played:s.length,best:Math.round(Math.max(0,...s.map(x=>x.score)))}}).sort((a,b)=>b.total-a.total);
}
const cur=(all,q)=>all.find(p=>p.id===pid(q))||all[0];
const err=m=>'/players?err='+encodeURIComponent(m);

r.get('/',wrap(async(q,s)=>{const all=await stats();s.render('index',{cur:cur(all,q)})}));
r.get('/players',wrap(async(q,s)=>{const all=await stats();s.render('players',{all,sel:cur(all,q),err:q.query.err||''})}));
r.get('/players/:id/use',(q,s)=>{s.cookie('pid',q.params.id,{sameSite:'lax'});s.redirect('/players')});
r.post('/players',wrap(async(q,s)=>{
  try{const p=await Player.create({name:(q.body.name||'').trim(),avatar:+q.body.avatar||0});s.cookie('pid',p.id);s.redirect('/players')}
  catch(e){s.redirect(err('Nama kosong atau sudah dipakai'))}}));
r.post('/players/:id/update',wrap(async(q,s)=>{
  try{await Player.update({name:(q.body.name||'').trim(),avatar:+q.body.avatar||0},{where:{id:q.params.id}});s.redirect('/players')}
  catch(e){s.redirect(err('Nama kosong atau sudah dipakai'))}}));
r.post('/players/:id/delete',wrap(async(q,s)=>{await Player.destroy({where:{id:q.params.id}});s.clearCookie('pid');s.redirect('/players')}));
r.get('/history',wrap(async(q,s)=>{
  const all=await stats(),shifts=await Shift.findAll({include:Player,order:[['createdAt','DESC']],limit:20});
  s.render('history',{all,shifts,cur:cur(all,q)})}));
r.get('/game/:id',wrap(async(q,s)=>{
  const player=await Player.findByPk(q.params.id);if(!player)return s.redirect('/players');
  s.cookie('pid',player.id);s.render('game',{player,bg:'game'})}));

r.post('/api/shifts',wrap(async(q,s)=>{
  const b=q.body,availability=E.availability(b.mtbf,b.mttr),score=E.score(availability,b.cost,b.response);
  const sh=await sequelize.transaction(async t=>{
    const sh=await Shift.create({PlayerId:b.playerId,availability,score,cost:b.cost,response:b.response,steps:b.steps,repaired:b.repaired,failures:b.failures,mtbf:b.mtbf,mttr:b.mttr,outcome:b.outcome,reason:b.reason},{transaction:t});
    await MaintenanceEvent.bulkCreate((b.events||[]).map(e=>({type:e.type,machine:e.machine,step:e.step,ShiftId:sh.id})),{transaction:t});
    return sh;
  });
  const player=await Player.findByPk(b.playerId);
  const [rec]=await Promise.all([recommend(sh,b.events||[],player),exportReport(sh,b.events||[],player)]);
  await sh.update({recommendation:rec});
  s.json({id:sh.id});
}));
r.get('/shifts/:id',wrap(async(q,s)=>{
  const sh=await Shift.findByPk(q.params.id,{include:Player});if(!sh)return s.redirect('/');
  const top=await Shift.findAll({include:Player,order:[['score','DESC']],limit:4});
  s.render('result',{sh,top,bg:'day'});
}));
r.get('/shifts/:id/report',(q,s)=>s.download(path.join(__dirname,'..','reports',`shift-${+q.params.id}.json`)));
module.exports=r;
