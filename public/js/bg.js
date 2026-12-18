(function(){const c=document.getElementById('bg');if(!c)return;
const day=c.dataset.mode==='day',W=c.width=214,H=c.height=120,x=c.getContext('2d');let s=7;
const rn=()=>(s=s*16807%2147483647)/2147483647,R=(k,a,b,w,h)=>{x.fillStyle=k;x.fillRect(a|0,b|0,w|0,h|0)};
R(day?'#8ccdf2':'#16301f',0,0,W,H);if(day){R('#5f8f78',20,30,70,30);R('#4a7a66',60,22,60,38)}
R('#3f7d3a',0,day?58:0,W,H);R('#8d8575',88,62,38,60);
const tree=(a,b)=>{R('#5b3a1e',a-1,b+2,2,4);R('#245f2e',a-6,b-1,12,4);R('#2f7a38',a-4,b-5,8,4);R('#4fa04a',a-2,b-8,4,3)};
const bld=(a,b,w,h,k)=>{R('#14181e',a-1,b-1,w+2,h+2);R(k,a,b,w,h);R('#3a3f46',a,b,w,4);R('#232830',a+3,b+7,6,5);R('#232830',a+w-10,b+7,6,5)};
const chim=(a,b)=>{R('#14181e',a-1,b-1,10,30);R('#b9bcc2',a,b,8,28);R('#c8372d',a,b+4,8,4);R('#c8372d',a,b+14,8,4);R('#e8e8e8',a+1,b-8,7,6);R('#d0d0d0',a+4,b-13,6,5)};
bld(52,38,40,26,'#6b6258');bld(128,36,44,28,'#6b6258');chim(60,12);chim(140,10);chim(152,14);bld(10,46,26,16,'#7a6a58');
R('#14181e',176,32,28,36);R('#9aa0a8',177,33,26,34);R('#4aa3e6',187,44,6,9);
for(let i=0;i<150;i++){const a=rn()*W,b=48+rn()*72;if(a>84&&a<130&&b>56)continue;tree(a,b)}})();
