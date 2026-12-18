(function(){
const P=[['#c8372d','#5a3420'],['#f1b02e','#5a3420'],[null,'#1d3a73'],[null,'#4b2e1b']],cache={};
function head(c,a){const x=c.getContext('2d'),u=c.width/16,[h,hr]=P[a%4];x.clearRect(0,0,c.width,c.height);
  const R=(k,a,b,w,d)=>{x.fillStyle=k;x.fillRect(a*u,b*u,w*u,d*u)};
  R('#1a1a1a',3,3,10,11);R('#f2c9a0',4,5,8,8);R(hr,4,4,8,2);
  if(h){R('#1a1a1a',2,5,12,1);R(h,4,1,8,4);R('#fff',7,2,2,1)}else R(hr,3,2,10,3);
  if(a%4==3){R('#dfe8f0',4,7,3,3);R('#dfe8f0',9,7,3,3)}
  R('#1a1a1a',5,8,2,2);R('#1a1a1a',9,8,2,2);R('#c06060',7,11,2,1)}
function robot(c){const x=c.getContext('2d'),u=c.width/16,R=(k,a,b,w,d)=>{x.fillStyle=k;x.fillRect(a*u,b*u,w*u,d*u)};
  R('#8a93a0',7,0,2,3);R('#e04040',7,0,2,1);R('#1a1a1a',2,3,12,10);R('#eef2f6',3,4,10,8);R('#1c2733',4,5,8,5);R('#5ad0f0',5,6,2,2);R('#5ad0f0',9,6,2,2);R('#5ad0f0',7,9,2,1);R('#8a93a0',1,7,1,3);R('#8a93a0',14,7,1,3)}
function tech(x,px,py,a){
  if(!cache[a]){cache[a]=document.createElement('canvas');cache[a].width=cache[a].height=32;head(cache[a],a)}
  const R=(k,a,b,w,h)=>{x.fillStyle=k;x.fillRect(px+a,py+b,w,h)};
  R('#1a1a1a',9,24,22,15);R('#2f55a4',10,25,20,13);R('#e08a2e',12,25,16,7);R('#6b4a2a',12,37,6,3);R('#6b4a2a',22,37,6,3);
  x.drawImage(cache[a],px+6,py-1,28,28)}
window.Sprites={head,robot,tech};
document.querySelectorAll('canvas[data-av]').forEach(c=>head(c,+c.dataset.av));
document.querySelectorAll('canvas[data-robot]').forEach(robot);
})();
