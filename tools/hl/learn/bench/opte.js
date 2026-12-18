// opt.js html ch sp out seed : 重みと配分をまとめて探す（荒く→良い物だけ回数を増やす→近くを探す）
const fs=require('fs');const m=require('/tmp/mkjobs.js');
let src=fs.readFileSync('/tmp/gaunt.js','utf8');const [,,html,ch,sp,out,sd]=process.argv;
src=src.replace("const jobs=JSON.parse(fs.readFileSync(0,'utf8'));","const jobs=[];").replace("const res=[];for(const j of jobs){","const runJob=async j=>{const res=[];{").replace(/if\(out\)fs\.writeFileSync\(out,JSON\.stringify\(res\)\);\}[\s\S]*$/,"}return res[0]};module.exports.go(runJob)})()").replace("const [,,h,out]=process.argv;","const h=process.argv[2];");
let x=+sd;const rnd=()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296},rr=(a,b)=>a+(b-a)*rnd(),pk=a=>a[Math.floor(rnd()*a.length)];
const isG=ch=='gori',isA=ch=='ast';
const D0={aiq:{},v:isG?{dn:0,b:0,h:0,d:8}:isA?{dn:3,b:1,h:0,d:4}:{dn:3,b:1,h:6,d:2},acc:['thorn',isA?'mp4':'hp4',null,null]};
const rg={kH:[.6,2.4],kD:[.6,1.8],rate:[.4,1.6],inc:[0,1],sh:[0,1.6],mpv:[0,1.2],cz:[0,1]};
const rv=()=>isG?{dn:0,b:0,h:0,d:pk([3,5,8,11,14]),du:0}:{dn:pk([1,2,3,4,5]),b:pk([0,1,2,3]),h:isA?0:pk([2,4,6,8]),d:pk([0,2,4,7,10]),du:pk([0,0,1,2])};
const ok=v=>Object.values(v).reduce((a,b)=>a+(b||0),0)<=16;
const rand=()=>{const q={};for(const k in rg)q[k]=+rr(...rg[k]).toFixed(2);let v;do v=rv();while(!ok(v));return{aiq:q,v,acc:[pk(['thorn','ring1','pu1']),isA?pk(['mp4','mp4','hp4']):'hp4',null,null]}};
const mut=c=>{const q={...c.aiq};for(const k in rg)if(rnd()<.35)q[k]=+Math.max(0,Math.min(rg[k][1]*1.2,(q[k]??1)*rr(.6,1.5))).toFixed(2);let v;let t=0;do{v={...c.v};if(rnd()<.7){const n=rv();const k=pk(Object.keys(n));v[k]=n[k]}}while(!ok(v)&&t++<50);if(!ok(v))v={...c.v};return{aiq:q,v,acc:rnd()<.2?rand().acc:c.acc}};
module.exports.go=async run=>{let seed=+sd*100;const rq={kH:[.6,2.4],kD:[.6,2],rate:[.4,1.8],inc:[0,1],sh:[0,1.6],mpv:[0,1.2],qh:[2,8],qdn:[0,4],qd:[1,7],qb:[0,3],pot:[.2,1]};const I=new Set(['qh','qdn','qd','qb']);const g=(k,v)=>I.has(k)?Math.round(v):+v.toFixed(2);
const C=[];const ev=async(c,n)=>{const r=await run({tag:'e',ch,stop:30,plan:'tank',aiq:c.q,n,seed:seed+=7});c.n=(c.n||0)+n;for(const y of r.r)c.w=(c.w||0)+(y.w?1:0);return c};const mean=c=>(c.w+.5)/(c.n+1);
const base=await ev({q:{},base:1},26);C.push(base);const rd=()=>{const q={};for(const k in rq)if(rnd()<.6)q[k]=g(k,rr(...rq[k]));return q};
for(let i=0;i<16;i++)C.push(await ev({q:rd()},10));
for(let z=0;z<2;z++){C.sort((a,b)=>mean(b)-mean(a));for(const c of C.slice(0,5))await ev(c,16);C.sort((a,b)=>mean(b)-mean(a));console.log("途中",z,C.slice(0,4).map(c=>c.w+"/"+c.n+JSON.stringify(c.q)).join(" "),"基準",base.w+"/"+base.n);const top=C.filter(c=>c.n>=26).slice(0,4);for(let i=0;i<6;i++){const q={...pk(top).q};for(const k in rq)if(rnd()<.3)q[k]=g(k,Math.max(0,Math.min(rq[k][1],(q[k]??(rq[k][0]+rq[k][1])/2)*rr(.6,1.5))));C.push(await ev({q},10))}}
C.sort((a,b)=>mean(b)-mean(a));const fin=C.filter(c=>c.n>=26&&!c.base).slice(0,2).map(c=>({q:c.q,old:c.w+'/'+c.n}));seed=999000+(+sd);for(const c of [{q:{},base:1},...fin]){await ev(c,50);console.log(ch,c.base?'基準':'候補','確認',c.w+'/'+c.n,c.old||'',JSON.stringify(c.q))}process.exit()};
eval(src.replace(/^\/\/.*\n/,''));
