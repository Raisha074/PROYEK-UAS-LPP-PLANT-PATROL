(function(){
const TS=16,PAD=4,GW=24,GH=13,WW=(GW+2*PAD)*TS,WH=(GH+2*PAD)*TS;
const P=new Engine.Plant(),$=i=>document.getElementById(i),cv=$('cv'),cx=cv.getContext('2d'),mm=$('mm').getContext('2d');
const buf=document.createElement('canvas');buf.width=WW;buf.height=WH;const x=buf.getContext('2d');
const LAB={ok:'OK',minor:'Minor Fault',major:'Major Fault'},pad=n=>String(n).padStart(2,'0'),fmt=s=>pad(s/60|0)+':'+pad(s%60);
const hs=(a,b)=>((a*73856093)^(b*19349663))>>>0;

/* ---------- sprite pixel art (16x16, huruf = warna palet) ---------- */
const COL={k:'#1a1a1a',w:'#fff',g:'#aab0b8',G:'#7d8590',d:'#4a525c',r:'#c8372d',R:'#8e2018',y:'#f1b02e',Y:'#b07a12',b:'#a9743a',B:'#6b4a2a',o:'#c9965a',c:'#7fd0e0',C:'#3a8fa8',l:'#6bbf62',L:'#2f7a38',D:'#1f5a2c',s:'#f2c9a0',S:'#d9a577',u:'#2f55a4',e:'#e08a2e',x:'rgba(0,0,0,.28)'};
const mk=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));return c};
const spr=(rows,pal)=>{const p={...COL,...pal};return mk(16,rows.length,g=>rows.forEach((r,y)=>{for(let i=0;i<16;i++){const ch=r[i];if(ch&&ch!=='.'){g.fillStyle=p[ch]||'#f0f';g.fillRect(i,y,1,1)}}}))};
const TREE=["......DlD.......",".....DlLLD......","....DlLLLLD.....",".....DLLLLLD....","....DlLLLLLLD...","...DlLLLLDLLLD..","....DLLLLLLLLD..","...DlLLLDLLLLLD.","..DlLLLLLLLLDLLD",".DlLLLDLLLLLLLLD","..DDLLLLLLDLLDD.",".DlLLLLLLLLLLLLD","DDDLLLLDDLLLLDDD",".DDDDDDDBBDDDDD.",".......kBBk.....",".......kBBk.....","......xxxxxx...."];
const CRATE=["................","................","................",".kkkkkkkkkkkkkk.",".kooooooBoooook.",".kobbbbbBbbbbbk.",".kobbbbbBbbbbbk.",".kobbbbbBbbbbbk.",".kBBBBBBBBBBBBk.",".kobbbbbBbbbbbk.",".kobbbbbBbbbbbk.",".kobbbbbBbbbbbk.",".kBBBBBBBBBBBBk.",".kkkkkkkkkkkkkk.","..xxxxxxxxxxxx..","................"];
const BAR=["................","................","...kkkkkkkkkk...","..kRrrrrrrrrRk..","..kRrwrrrrrrRk..","..kkkkkkkkkkkk..","..kRrwrrrrrrRk..","..kRrrrrrrrrRk..","..kRrrrrrrrrRk..","..kkkkkkkkkkkk..","..kRrwrrrrrrRk..","..kRrrrrrrrrRk..","...kkkkkkkkkk...","..xxxxxxxxxxxx..","................","................"];
const CNC=["................","..kkkkkkkkkkkk..",".kmmmmmmmmmmmmk.",".knnnnnnnnnnnNk.",".knkkkkkkkkkkNk.",".knkcccccccCkNk.",".knkcccccccCkNk.",".knkCCCCCCCCkNk.",".knkkkkkkkkkkNk.",".knnyynnnnrgnNk.",".knnnnnnnnnnnNk.",".kNNNNNNNNNNNNk.",".kddddddddddddk.",".kkkkkkkkkkkkkk.","..xxxxxxxxxxxx..","................"];
const CONV=["................","................","................",".kkkkkkkkkkkkkk.",".kmmmmmmmmmmmmk.",".knnnnnnnnnnnNk.",".kkkkkkkkkkkkkk.",".kddddddddddddk.",".kdGGdGGdGGdGGk.",".kddddddddddddk.",".kkkkkkkkkkkkkk.","..kg........gk..","..kd........dk..","..kkk......kkk..","..xxxxxxxxxxxx..","................"];
const TB=["....kkkkkkkk....","...kHHHHHHHHk...","..kHHHwHHHHHHk..","..kkkkkkkkkkkk..","...kssssssssk...","...kssksskssk...","...kssksskssk...","...ksssSSsssk...","....kssssssk....","...keeeeeeeek...","..kuueeeeeeuuk..","..kuuuuuuuuuuk..","..kuuuuuuuuuuk.."];
const TL=[["...kuuukkuuuk...","...kBBBkkBBBk...","...kkkkkkkkkk..."],["...kuuk..kuuk...","..kBBBk..kBBBk..","..kkkkk..kkkkk.."]];
const ST={ok:{n:'#4f8a4f',N:'#2f5f35',m:'#7fb87f'},minor:{n:'#c9a227',N:'#8c6f12',m:'#e8cd5a'},major:{n:'#b0332b',N:'#751c16',m:'#d9635a'}};
const HC=['#c8372d','#f1b02e','#1d3a73','#4b2e1b'];
const S={tree:spr(TREE),crate:spr(CRATE),barR:spr(BAR,{r:'#c8372d',R:'#8e2018'}),barB:spr(BAR,{r:'#2f6fb5',R:'#1d4a80'}),CNC:{},CONV:{},tech:HC.map(h=>TL.map(l=>spr(TB.concat(l),{H:h})))};
for(const k in ST){S.CNC[k]=spr(CNC,ST[k]);S.CONV[k]=spr(CONV,ST[k])}

/* ---------- tile: paving & rumput ---------- */
const pave=(v,beige)=>mk(16,16,g=>{const b=beige?['#b9ad92','#cbbfa4','#a39877']:['#868c93','#9aa0a8','#6c727a'];
  g.fillStyle=b[0];g.fillRect(0,0,16,16);g.fillStyle=b[1];g.fillRect(0,0,16,1);g.fillRect(0,0,1,16);g.fillStyle=b[2];g.fillRect(0,15,16,1);g.fillRect(15,0,1,16);
  for(let i=0;i<6;i++){const h=hs(v,i);g.fillStyle=h&1?b[1]:b[2];g.fillRect(2+h%12,2+(h>>4)%12,1+(h>>9)%2,1)}});
const grass=v=>mk(16,16,g=>{g.fillStyle='#3f7d3a';g.fillRect(0,0,16,16);
  for(let i=0;i<14;i++){const h=hs(v,i+9);g.fillStyle=['#4a8a43','#356b31','#58a04f'][h%3];g.fillRect(h%15,(h>>4)%15,1,2)}
  if(v%3==0){g.fillStyle='#f3e27a';g.fillRect(hs(v,3)%14,hs(v,5)%14,1,1)}});
const PV=[0,1,2,3].map(v=>pave(v)),PB=[0,1].map(v=>pave(v+9,1)),GV=[0,1,2,3,4,5].map(grass);

function warehouse(g,px,py){
  g.fillStyle='#1a1a1a';g.fillRect(px-1,py-1,34,18);g.fillStyle='#8c3b2f';g.fillRect(px,py,32,6);g.fillStyle='#6e2c22';for(let i=0;i<32;i+=4)g.fillRect(px+i,py,1,6);
  g.fillStyle='#c9a46a';g.fillRect(px,py+6,32,10);g.fillStyle='#a8844e';g.fillRect(px,py+10,32,1);g.fillRect(px,py+14,32,1);
  g.fillStyle='#2b2f36';g.fillRect(px+10,py+7,12,9);for(let i=0;i<12;i+=4){g.fillStyle=(i/4)%2?'#222':'#f1b02e';g.fillRect(px+10+i,py+7,4,2)}
  g.fillStyle='#f1b02e';g.fillRect(px+2,py+8,6,5);g.fillStyle='#1a1a1a';g.fillRect(px+4,py+9,2,3);g.fillRect(px+24,py+8,6,6);g.fillStyle='#6b4a2a';g.fillRect(px+25,py+9,4,4)}
function gate(g,px,py){
  g.fillStyle='#14181e';g.fillRect(px,py,32,16);g.fillStyle='#4c5663';g.fillRect(px+1,py+1,30,14);g.fillStyle='#232830';g.fillRect(px+6,py+4,20,12);
  for(let i=0;i<32;i+=4){g.fillStyle=(i/4)%2?'#222':'#f1b02e';g.fillRect(px+i,py+1,4,3)}g.fillStyle='#e04040';g.fillRect(px+2,py+5,3,3);g.fillRect(px+27,py+5,3,3)}
function paint(g){
  const TW=GW+2*PAD,TH=GH+2*PAD,cell=(tx,ty)=>{const a=tx-PAD,b=ty-PAD;return a>=0&&b>=0&&a<GW&&b<GH?P.grid[b][a]:'#'};
  for(let ty=0;ty<TH;ty++)for(let tx=0;tx<TW;tx++){const c=cell(tx,ty),h=hs(tx,ty),gx=tx-PAD;g.drawImage(c==='#'?GV[h%6]:(gx===11||gx===12?PB[h&1]:PV[h&3]),tx*TS,ty*TS)}
  for(let ty=0;ty<TH;ty++)for(let tx=0;tx<TW;tx++){const c=cell(tx,ty),h=hs(tx,ty),px=tx*TS,py=ty*TS,ins=tx>=PAD&&ty>=PAD&&tx<PAD+GW&&ty<PAD+GH;
    if(c==='#'){if(ins||h%5)g.drawImage(S.tree,px,py+TS-S.tree.height)}
    else if(c==='o')g.drawImage(S.crate,px,py);else if(c==='r')g.drawImage(S.barR,px,py);else if(c==='q')g.drawImage(S.barB,px,py);
    else if(c==='W'&&cell(tx-1,ty)!=='W')warehouse(g,px,py);else if(c==='G'&&tx===11+PAD)gate(g,px,py)}}
const stat=mk(WW,WH,paint);

/* ---------- render ---------- */
let vx=P.tech.x,vy=P.tech.y,parts=[],last=0;
const put=(px,py,c,vx2,vy2,d,s)=>parts.push({x:px,y:py,vx:vx2,vy:vy2,life:1,d,c,s});
function frame(t){
  const dt=Math.min(.05,(t-last)/1000||0);last=t;
  x.drawImage(stat,0,0);
  const nm=P.near(),items=[];
  P.machines.forEach(m=>items.push([m.y,()=>{const px=(m.x+PAD)*TS,py=(m.y+PAD)*TS;
    x.drawImage(S[m.id.startsWith('CNC')?'CNC':'CONV'][m.state],px,py);
    if(m.state!=='ok'){const b=Math.sin(t/220)*1.5|0;x.fillStyle='#1a1a1a';x.fillRect(px+3,py-9+b,10,9);x.fillStyle='#f6e36a';x.fillRect(px+4,py-8+b,8,7);x.fillStyle='#1a1a1a';x.fillRect(px+7,py-7+b,2,4);x.fillRect(px+7,py-2+b,2,1);
      if(Math.random()<dt*(m.state==='major'?12:5))put(px+5+Math.random()*6,py+1,m.state==='major'?'#4a4a4a':'#9a9a9a',(Math.random()-.5)*4,-9-Math.random()*6,.8,2+(Math.random()*2|0))}
    if(m.repairLeft&&Math.random()<dt*40)put(px+3+Math.random()*10,py+4+Math.random()*8,Math.random()<.5?'#ffe38a':'#fff',(Math.random()-.5)*30,-10-Math.random()*20,3,1);
    if(nm===m){x.fillStyle='#fff';[[-1,-1],[13,-1],[-1,13],[13,13]].forEach(([a,b])=>{x.fillRect(px+a,py+b,4,1);x.fillRect(px+a+(a>0?0:0),py+b,1,4);if(a>0)x.fillRect(px+a+3,py+b,1,4);if(b>0)x.fillRect(px+a,py+b+3,4,1)})}}]));
  const tx=P.tech.x,ty=P.tech.y;vx+=(tx-vx)*Math.min(1,dt*12);vy+=(ty-vy)*Math.min(1,dt*12);
  const mv=Math.abs(vx-tx)+Math.abs(vy-ty)>.08;
  items.push([vy,()=>{const ex=Math.round((vx+PAD)*TS),ey=Math.round((vy+PAD)*TS);x.fillStyle='rgba(0,0,0,.3)';x.fillRect(ex+3,ey+14,10,2);x.drawImage(S.tech[PLAYER.avatar%4][mv&&(t/110|0)%2?1:0],ex,ey-(mv?1:0)-1)}]);
  items.sort((a,b)=>a[0]-b[0]).forEach(i=>i[1]());
  if(!P.tech.inv.length&&P.machines.some(m=>m.state!=='ok')){const wx=(P.wh.x+PAD)*TS+16,wy=(P.wh.y+PAD)*TS-6+(Math.sin(t/180)*2|0);x.fillStyle='#1a1a1a';x.fillRect(wx-5,wy-1,10,1);x.fillStyle='#f1b02e';for(let i=0;i<4;i++)x.fillRect(wx-4+i,wy+i,8-2*i,1)}
  parts=parts.filter(p=>(p.life-=dt*p.d)>0);parts.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;x.globalAlpha=Math.min(1,p.life);x.fillStyle=p.c;x.fillRect(p.x|0,p.y|0,p.s,p.s)});x.globalAlpha=1;
  /* ke layar penuh: peta di-fit ke ukuran tab */
  const W=innerWidth,H=innerHeight;if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
  const k=Math.min(W/(GW*TS),H/(GH*TS)),dx=(W-WW*k)/2,dy=(H-WH*k)/2;
  cx.fillStyle='#2f5f2c';cx.fillRect(0,0,W,H);cx.imageSmoothingEnabled=false;cx.drawImage(buf,dx,dy,WW*k,WH*k);
  const gr=cx.createRadialGradient(W/2,H/2,Math.min(W,H)*.45,W/2,H/2,Math.max(W,H)*.75);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,.45)');cx.fillStyle=gr;cx.fillRect(0,0,W,H);
  cx.font=`700 ${Math.max(11,k*3.4)|0}px 'Pixelify Sans',monospace`;cx.textAlign='center';cx.lineWidth=3;cx.strokeStyle='#000';cx.fillStyle='#fff';
  const lab=(s,wx,wy)=>{const sx=dx+wx*k,sy=dy+wy*k;cx.strokeText(s,sx,sy);cx.fillText(s,sx,sy)};
  P.machines.forEach(m=>lab(m.id,(m.x+PAD)*TS+8,(m.y+PAD+1)*TS+4));lab('GUDANG',(P.wh.x+PAD)*TS+16,(P.wh.y+PAD)*TS-3);
  mm.fillStyle='#1d3a28';mm.fillRect(0,0,120,65);
  for(let y=0;y<13;y++)for(let i=0;i<24;i++){const g=P.grid[y][i];if(g!=='.'){mm.fillStyle=g==='#'?'#2f7a38':'#8a7a5a';mm.fillRect(i*5,y*5,5,5)}}
  P.machines.forEach(m=>{mm.fillStyle={ok:'#5ad05a',minor:'#f6e36a',major:'#e04040'}[m.state];mm.fillRect(m.x*5,m.y*5,5,5)});
  mm.fillStyle='#fff';mm.fillRect(P.tech.x*5,P.tech.y*5,5,5);
  requestAnimationFrame(frame)}

/* ---------- HUD ---------- */
let toast;function say(m){if(!m)return;const e=$('toast');e.textContent=m;e.hidden=false;clearTimeout(toast);toast=setTimeout(()=>e.hidden=true,2600)}
function update(){
  $('time').textContent=fmt(P.len-P.step);$('cost').textContent='$'+Math.round(P.cost)+' / $'+P.budget;
  const av=P.availability()*100;$('phv').textContent=Math.round(av)+'%';$('ph').style.width=av+'%';
  $('inv').innerHTML=[0,1,2].map(i=>`<span class="slot">${P.tech.inv[i]?'⚙':''}</span>`).join('')+`<div class="dim">Suku cadang ${P.tech.inv.length}/3</div>`;
  const m=P.near();
  $('mi').innerHTML=m?'<h4>Machine Info</h4>'+`<div><b>${m.id}</b><br>Status : <span class="st ${m.state}">${LAB[m.state]}</span><br>Downtime : ${m.cur?fmt(P.step-m.cur.f):'00:00'}</div>`+
    (m.known?`<div class="rd">Suhu ${m.temp.toFixed(0)}°C · Getaran ${m.vib.toFixed(1)}<br>R(t) ${(m.R()*100).toFixed(0)}% · Sisa umur ${isFinite(m.rul())?Math.round(m.rul()):'∞'} langkah</div>`:'<div class="rd">Belum diperiksa</div>')+
    `<button class="btn y" data-a="repair">🔧 Repair (R)</button><button class="btn" data-a="inspect">🔍 Inspect (I)</button>`
    :P.nearW()?'<h4>Gudang</h4><p class="dim">Suku cadang untuk memperbaiki mesin.</p><button class="btn y" data-a="pickup">⚙ Ambil suku cadang (E)</button>'
    :'<h4>Machine Info</h4><p class="dim">Dekati mesin untuk memeriksa atau memperbaiki. Suku cadang diambil di GUDANG.</p>';
  const L=P.machines.map(m=>({m,r:m.known?m.rul():NaN})).sort((a,b)=>(isNaN(a.r)-isNaN(b.r))||a.r-b.r);
  $('pri').innerHTML='<b>Maintenance Priority</b>'+L.map(({m,r})=>`<div class="${m.state!=='ok'||r<30?'warn':''}">${m.id} · ${m.state!=='ok'?LAB[m.state]:isNaN(r)?'belum diperiksa':'sisa '+(isFinite(r)?Math.round(r):'∞')+' langkah'}</div>`).join('');
  if(P.status!=='run')finish()}
let sent=0;
async function finish(){if(sent++)return;
  const e=$('end');e.hidden=false;e.textContent=(P.status==='win'?'Shift selesai! ':'Shift gagal. ')+P.reason+'. Menyimpan hasil...';
  try{const r=await fetch('/api/shifts',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({playerId:PLAYER.id,...P.metrics(),outcome:P.status,reason:P.reason,events:P.events})});
    location.href='/shifts/'+(await r.json()).id}catch(_){e.textContent='Gagal menyimpan hasil. Muat ulang halaman.'}}

/* ---------- input ---------- */
const K={ArrowUp:[0,-1],w:[0,-1],ArrowDown:[0,1],s:[0,1],ArrowLeft:[-1,0],a:[-1,0],ArrowRight:[1,0],d:[1,0]},A={i:'inspect',1:'inspect',r:'repair',2:'repair',e:'pickup',3:'pickup',' ':'wait',4:'wait'};
let help=true;const closeHelp=()=>{help=false;$('help').hidden=true};
addEventListener('keydown',e=>{if(help){closeHelp();return}if(P.status!=='run')return;const k=e.key.length>1?e.key:e.key.toLowerCase();
  if(K[k]){e.preventDefault();say(P.move(...K[k]))}else if(A[k]){e.preventDefault();say(P[A[k]]())}else return;update()});
document.body.addEventListener('click',e=>{if(help){closeHelp();return}const a=e.target.dataset.a;if(a&&P.status==='run'){say(P[a]());update()}});
const fit=()=>document.body.style.setProperty('--f',Math.max(11,Math.min(20,innerWidth/70,innerHeight/40))+'px');addEventListener('resize',fit);fit();
update();requestAnimationFrame(frame);
})();
