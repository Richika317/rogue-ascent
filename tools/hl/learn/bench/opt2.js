// opt.js html ch sp out seed : 重みと配分をまとめて探す（荒く→良い物だけ回数を増やす→近くを探す）
const fs=require('fs');const m=require('/tmp/mkjobs.js');
let src=fs.readFileSync('/tmp/gaunt.js','utf8');const [,,html,ch,sp,out,sd]=process.argv;
src=src.replace("const jobs=JSON.parse(fs.readFileSync(0,'utf8'));","const jobs=[];").replace("const res=[];for(const j of jobs){","const runJob=async j=>{const res=[];{").replace(/if\(out\)fs\.writeFileSync\(out,JSON\.stringify\(res\)\);\}[\s\S]*$/,"}return res[0]};module.exports.go(runJob)})()").replace("const [,,h,out]=process.argv;","const h=process.argv[2];");
let x=+sd;const rnd=()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296},rr=(a,b)=>a+(b-a)*rnd(),pk=a=>a[Math.floor(rnd()*a.length)];

const isG=ch=='gori',isA=ch=='ast';
const SPS={far:['sp_f1','sp_f2','sp_f3'],gori:['sp_g1','sp_g2','sp_g3'],gra:['sp_x1','sp_x2','sp_x3'],slime:['tf7']}[ch];
const AT={far:['a1','a2','a3','a6','a10'],gori:['a1','a2','a3','a6','a10'],gra:['a1','a2','a3','a6'],slime:['a2','a3','a4','a5','a11']}[ch];
const deck=c=>{const v=c.v,o={dn1:v.dn|0,d1:v.d|0,h1:v.h|0,du1:v.du|0,fz1:v.fz|0};o[v.mb?'mu1':'ap1']=v.b|0;let n=20-Object.values(o).reduce((a,b)=>a+b,0);const r={};for(let i=0;i<n;i++){const k=c.at[i%c.at.length];r[k]=(r[k]||0)+1}for(const k in o)if(o[k])r[k]=(r[k]||0)+o[k];return Object.entries(r)};
const C0={far:{dn:3,b:1,h:6,d:2},gori:{dn:0,b:0,h:0,d:8},gra:{dn:1,b:1,h:5,d:7},slime:{dn:4,b:0,h:8,d:2}}[ch];
const D0={aiq:{},v:C0,at:ch=='slime'?['a5','a4','a11']:['a3','a2'],sp:{far:'sp_f2',gori:'sp_g2',gra:'sp_x2',slime:'tf7'}[ch],acc:['thorn','hp4',null,null]};
const rg={kH:[.6,2.6],kD:[.6,2],rate:[.4,1.8],inc:[0,1],sh:[0,1.6],mpv:[0,1.2],cz:[0,1]};
const rv=()=>isG?{dn:0,b:0,h:0,d:pk([2,4,6,8,11,14]),du:0,fz:0}:{dn:pk([1,2,3,4,5]),b:pk([0,1,2,3]),h:pk([0,1,2,4,6,8]),d:pk([0,2,4,6,9]),du:pk([0,0,1,2,4]),fz:pk([0,0,1,2,3]),mb:ch=='slime'?1:0};
const ok=v=>['dn','b','h','d','du','fz'].reduce((a,k)=>a+(v[k]||0),0)<=16;
const ra=()=>{const n=pk([1,2,2,3]);const s=new Set();while(s.size<n)s.add(pk(AT));return[...s]};
const rand=()=>{const q={};for(const k in rg)q[k]=+rr(...rg[k]).toFixed(2);let v;do v=rv();while(!ok(v));return{aiq:q,v,at:ra(),sp:pk(SPS),acc:[pk(['thorn','ring1','pu1']),'hp4',null,null]}};
const mut=c=>{const q={...c.aiq};for(const k in rg)if(rnd()<.35)q[k]=+Math.max(0,Math.min(rg[k][1]*1.2,(q[k]??1)*rr(.6,1.5))).toFixed(2);let v,t=0;do{v={...c.v};if(rnd()<.75){const n=rv(),k=pk(Object.keys(n));v[k]=n[k]}}while(!ok(v)&&t++<50);if(!ok(v))v={...c.v};return{aiq:q,v,at:rnd()<.3?ra():c.at,sp:rnd()<.12?pk(SPS):c.sp,acc:c.acc}};
module.exports.go=async run=>{let seed=+sd*100;const C=[];
const ev=async(c,n)=>{const r=await run({tag:'o',ch,sp:c.sp,deck:deck(c),plan:'tank',aiq:{...c.aiq,hp:0},acc:c.acc,n,seed:seed+=7,from:70});c.n=(c.n||0)+n;
 // 負けた回は、そのボスを何形態まで削ったかも点に入れる
 let g=0;const fl=r.fl;let q=0;for(const y of r.r){let last=null;while(q<fl.length){const x=fl[q++];last=x;if(x.hp<=0)break;if(/迷宮の主（最終/.test(x.bn)&&x.ehp<=0)break}
  if(y.w){c.s=(c.s||0)+115;c.w=(c.w||0)+1}else{const f=last?(/最終/.test(last.bn)?2:/第二/.test(last.bn)?1:0)+(1-Math.max(0,Math.min(1,last.ehp))):0;c.s=(c.s||0)+y.f+10*f/3}}return c};
const mean=c=>c.s/c.n;const save=()=>fs.writeFileSync(out,JSON.stringify([...C].sort((a,b)=>(mean(b)-4/Math.sqrt(b.n))-(mean(a)-4/Math.sqrt(a.n))).slice(0,12)));
const f=c=>`${mean(c).toFixed(1)} 勝${c.w||0}/${c.n} ${c.sp} ${c.at} ${JSON.stringify(c.v)} ${JSON.stringify(c.aiq)} ${c.acc[0]}`;
const base=await ev(D0,16);base.base=1;C.push(base);
for(let i=0;i<40;i++)C.push(await ev(rand(),5));
for(let g=0;g<4;g++){C.sort((a,b)=>mean(b)-mean(a));for(const c of C.slice(0,7))if(c.n<60)await ev(c,8);C.sort((a,b)=>mean(b)-mean(a));const top=C.filter(c=>c.n>=13).slice(0,5);for(let i=0;i<12;i++)C.push(await ev(mut(pk(top)),5));save();console.log('途中',g,f([...C].filter(c=>c.n>=13).sort((a,b)=>mean(b)-mean(a))[0]))}
C.sort((a,b)=>mean(b)-mean(a));const fin=C.filter(c=>c.n>=13&&!c.base).slice(0,3).map(c=>({...c,n:0,s:0,w:0,old:mean(c).toFixed(1)}));seed=777000+(+sd);
for(const c of [{...D0,n:0,s:0,w:0},...fin]){await ev(c,30);console.log('確認',c.old||'基準',f(c))}process.exit()};
eval(src.replace(/^\/\/.*\n/,''));
