(function(r,f){typeof module==='object'?module.exports=f():r.Engine=f()})(this,function(){
const cl=(x,a,b)=>Math.min(b,Math.max(a,x)),norm=(x,a,b)=>cl((x-a)/(b-a)*100,0,100);
// Availability = MTBF/(MTBF+MTTR)
const availability=(f,r)=>f+r>0?f/(f+r):1;
// Skor = 0.4*Norm(availability) + 0.3*Norm(biaya, dibalik) + 0.3*Norm(respons, dibalik); batas min-max tetap
const score=(a,c,t)=>+(.4*norm(a,.5,1)+.3*(100-norm(c,0,6000))+.3*(100-norm(t,0,40))).toFixed(1);

class Entity{constructor(x,y){this.x=x;this.y=y}move(dx,dy){this.x+=dx;this.y+=dy}}
class Technician extends Entity{constructor(x,y){super(x,y);this.inv=[]}}
class Item{constructor(n){this.name=n}}
class SparePart extends Item{constructor(){super('Spare Part')}}

class Machine extends Entity{
  constructor(id,x,y,l){super(x,y);Object.assign(this,{id,lambda:l,temp:40,vib:1,since:0,state:'ok',repairLeft:0,known:false,hist:[1],limit:10,cur:null})}
  stress(){return 0}
  degrade(){this.since++}
  R(){return Math.exp(-this.lambda*(1+this.stress())*this.since)}      // R(t)=e^(-lambda t)
  hazard(){return 1-Math.exp(-this.lambda*(1+this.stress()))}
  over(){return this.vib>=this.limit}
  rul(){const h=this.hist.slice(-5),g=(h[h.length-1]-h[0])/Math.max(1,h.length-1);return g>0?(this.limit-this.vib)/g:Infinity} // moving average
  reset(){Object.assign(this,{temp:40,vib:1,since:0,hist:[1]})}
}
class CNC extends Machine{degrade(){super.degrade();this.temp+=.5;this.vib+=.06}stress(){return Math.max(0,(this.temp-40)/25)}over(){return super.over()||this.temp>=100}}
class Conveyor extends Machine{degrade(){super.degrade();this.vib+=.12;this.temp+=.1}stress(){return this.vib/4}}

class Plant{
  constructor(){
    Object.assign(this,{W:24,H:13,len:240,budget:6000,target:.85,step:0,cost:0,up:0,down:0,repaired:0,faults:[],events:[],status:'run',reason:''});
    this.tech=new Technician(12,6);
    this.layout();
  }
  layout(){
    const R=n=>Math.random()*n|0,D=(a,b)=>Math.max(Math.abs(a[0]-b[0]),Math.abs(a[1]-b[1]));
    // area yang biasanya tertutup HUD, tepi peta, dan jalan setapak tengah dihindari
    const bad=(x,y)=>(x<=5&&y<=4)||(x>=17&&y<=5)||(x<=4&&y>=9)||(x>=19&&y>=10)||y>=11||y<=1||x<=0||x>=23||x===11||x===12;
    const mkGrid=()=>{const g=[];for(let y=0;y<13;y++){g.push([]);for(let x=0;x<24;x++)g[y].push(x==0||y==0||x==23||y==12?'#':'.')}g[0][11]=g[0][12]='G';return g};
    const ok=(g,ms,wh)=>{ // semua mesin dan gudang harus terjangkau dari posisi awal
      const seen=new Set(['12,6']),q=[[12,6]],isM=(x,y)=>ms.some(m=>m[0]==x&&m[1]==y);
      while(q.length){const[x,y]=q.shift();for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Y=y+b,k=X+','+Y;if(!seen.has(k)&&g[Y]&&g[Y][X]==='.'&&!isM(X,Y)){seen.add(k);q.push([X,Y])}}}
      const reach=c=>{for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)if(seen.has((c[0]+a)+','+(c[1]+b)))return true;return false};
      return ms.every(reach)&&reach(wh)&&reach([wh[0]+1,wh[1]])};
    let best=null;
    for(let t=0;t<300&&!best;t++){
      const wh=[1+R(21),2+R(8)];
      if([[0,0],[1,0],[0,-1],[1,-1]].some(([a,b])=>bad(wh[0]+a,wh[1]+b)))continue;
      const pts=[wh,[wh[0]+1,wh[1]]],ms=[];
      for(let i=0;i<4;i++)for(let j=0;j<40;j++){const p=[1+R(22),2+R(9)];if(!bad(p[0],p[1])&&pts.every(q=>D(p,q)>=3)){pts.push(p);ms.push(p);break}}
      if(ms.length<4)continue;
      const g=mkGrid(),dec=[];g[wh[1]][wh[0]]=g[wh[1]][wh[0]+1]='W';
      for(let i=0;i<40&&dec.length<9;i++){const p=[1+R(22),1+R(11)];if(p[0]===11||p[0]===12||D(p,[12,6])<2||!pts.every(q=>D(p,q)>=2)||dec.some(q=>D(p,q)<2))continue;dec.push(p);g[p[1]][p[0]]='oorq#'[R(5)]}
      if(ok(g,ms,wh))best={g,ms,wh};
    }
    if(!best){const g=mkGrid();g[6][1]=g[6][2]='W';[[10,4,'o'],[13,8,'o'],[19,6,'r'],[19,7,'q'],[5,10,'o']].forEach(([x,y,c])=>g[y][x]=c);best={g,ms:[[8,3],[15,3],[8,9],[15,9]],wh:[1,6]}}
    this.grid=best.g;this.wh={x:best.wh[0],y:best.wh[1]};
    const[a,b,c,d]=best.ms;
    this.machines=[new CNC('CNC-01',a[0],a[1],.003),new CNC('CNC-02',b[0],b[1],.003),new Conveyor('CONV-01',c[0],c[1],.0027),new Conveyor('CONV-02',d[0],d[1],.0027)];
  }
  blocked(x,y){return x<0||y<0||x>=24||y>=13||this.grid[y][x]!=='.'||this.machines.some(m=>m.x==x&&m.y==y)}
  near(){return this.machines.find(m=>Math.abs(m.x-this.tech.x)<=1&&Math.abs(m.y-this.tech.y)<=1)}
  nearW(){const{x,y}=this.tech;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)if((this.grid[y+b]||[])[x+a]==='W')return true;return false}
  rec(type,m){this.events.push({type,machine:m.id,step:this.step})}
  respond(m){if(m.cur&&m.cur.r==null)m.cur.r=this.step}
  move(dx,dy){if(this.blocked(this.tech.x+dx,this.tech.y+dy))return;this.tech.move(dx,dy);this.tick()}
  wait(){this.tick()}
  inspect(){const m=this.near();if(!m)return'Tidak ada mesin di dekatmu';m.known=true;this.respond(m);this.rec('inspect',m);this.tick();return m.id+' diperiksa'}
  pickup(){if(!this.nearW())return'Ambil suku cadang di GUDANG';if(this.tech.inv.length>=3)return'Tas penuh (maks 3)';this.tech.inv.push(new SparePart());this.tick();return'+1 suku cadang'}
  repair(){const m=this.near();if(!m)return'Tidak ada mesin di dekatmu';if(m.repairLeft)return'Sedang diperbaiki';if(!this.tech.inv.length)return'Butuh suku cadang: ambil dulu di GUDANG';
    this.tech.inv.pop();this.respond(m);m.repairLeft=3;this.tick();return'Memperbaiki '+m.id}
  tick(){
    if(this.status!=='run')return;this.step++;
    for(const m of this.machines){
      m.degrade();m.hist.push(m.vib);if(m.hist.length>6)m.hist.shift();
      if(m.repairLeft>0&&--m.repairLeft===0){if(m.state!=='ok')this.repaired++;this.rec('repair',m);m.reset();m.state='ok';m.cur=null}
      else if(m.repairLeft===0&&m.state==='ok'&&this.step>15&&(m.over()||Math.random()<m.hazard())){m.state='minor';m.cur={f:this.step,r:null};this.faults.push(m.cur);this.rec('failure',m)}
      else if(m.state==='minor'&&this.step-m.cur.f>=25)m.state='major';
      if(m.state==='ok')this.up++;else{this.down++;this.cost+=m.state==='minor'?8:25}
    }
    if(this.cost>this.budget)this.end('lose','Biaya melewati anggaran');
    else if(this.step>=this.len)this.availability()>=this.target?this.end('win','Availability di atas target'):this.end('lose','Availability di bawah target');
  }
  end(s,r){this.status=s;this.reason=r}
  metrics(){const F=this.faults.length,t=this.faults.reduce((a,f)=>a+((f.r??this.step)-f.f),0);
    return{mtbf:F?this.up/F:this.up,mttr:F?this.down/F:0,cost:Math.round(this.cost),response:F?t/F:0,failures:F,repaired:this.repaired,steps:this.step}}
  availability(){const m=this.metrics();return availability(m.mtbf,m.mttr)}
}
return{Entity,Technician,Item,SparePart,Machine,CNC,Conveyor,Plant,availability,score,norm};
});
