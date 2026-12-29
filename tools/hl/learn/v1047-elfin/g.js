// gauntlet: node gaunt.js html out.json  < jobs(JSON配列: {tag,ch,deck:[[id,n]..],plan,sp,aiq,n,seed})
const {boot}=require('/home/claude/rogue-ascent/tools/hl/run.js');const fs=require('fs');const [,,h,out]=process.argv;const jobs=JSON.parse(fs.readFileSync(0,'utf8'));
(async()=>{const B=boot(h,{norp:true});const run=B.run;
await new Promise(r=>{const t=setInterval(()=>{try{if(run("[...document.querySelectorAll('button')].some(x=>x.textContent.includes('冒険に出る'))")){clearInterval(t);r()}}catch(e){}},20)});
run(`document.querySelectorAll('#nmd').forEach(x=>x.remove());SV.ch=Object.keys(CH);window.__J=null;
{const _f=floor;floor=function(){const J=window.__J;if(J&&J.stop&&G){if(G.floor>J.stop){G.floor=100;return clear()}}else if(J&&G){const first=!G.__b;if(first){G.__b=1;G.floor=J.from||50}else if(G.floor%10){G.floor=Math.ceil(G.floor/10)*10}
 if(G.floor%10==0&&G.floor<=100){const f=G.floor,m=Math.round(100+(J.mk||2.5)*f);G.lv=Math.round(f*.4+4);G.exp=0;G.gold=J.gold||0;G.deck=J.list.map(k=>k+'+3+'+m+'+'+m);G.spl={};if(J.sp)G.spl[J.sp]=Math.min(5,Math.floor(f/10)-1);G.spe=J.sp||null;G.acc=J.acc||['thorn',f>=40?'hp4':'hp2',null,null];G.bonus=0;G.hp=maxHP();G.mp=maxMP();G.keep=0}}
 const r=_f.apply(this,arguments);if(J&&!J.stop&&G&&G.opts)G.opts.forEach(o=>{if(o.k!='b')o.used=1});return r}}`);
run(`window.__mxS=0;{const h=hit;hit=function(){const r=h.apply(this,arguments);if(B&&B.pB>window.__mxS)window.__mxS=B.pB;return r}}
window.__flare=function(c){const p=B.S.p,H=(B.hand||[]).map(k=>mk(k).id),mg=p.mgup&&p.mgup.n>0,mb=B.mbar>0;
if(c.id=='mu1'){if(mg)return -500;return 700}if(c.id=='mb1'){if(mb)return -500;return mg?800:600}
if(c.id=='sp_m1'){if(mg&&mb)return 900;if(H.includes('mu1')&&!mg||H.includes('mb1')&&!mb)return -200;return (mg||mb)?850:null}return null}`);
const res=[];for(const j of jobs){run('window.__pol='+(j.pol?'__flare':'null')+';window.__mxS=0');j.list=(j.deck||[]).flatMap(([k,n])=>Array(n).fill(k));run(`window.AIV={plan:{all:${JSON.stringify(j.plan||'atk')}}};window.__fl=[];window.__C0=window.__C0||SV.cd.slice();SV.cd=${j.all?'Object.keys(CARDS).filter(k=>{const c=CARDS[k];return !c.nr&&!SPC[k]&&!c.sp&&!c.bsp&&c.t!=="evade"&&(c.tier||1)<99})':'window.__C0.slice()'};Object.assign(AI.P,window.__P0||(window.__P0={...AI.P}),${JSON.stringify(j.aiq||{})});window.__J=${JSON.stringify(j)};Math.random=(()=>{let s=${j.seed||1};return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}})();simStart(${JSON.stringify([j.ch])},${j.n})`);
await new Promise(r=>{const t=setInterval(()=>{if(!run('FSIM.on')){clearInterval(t);r()}},10)});
const R=JSON.parse(run('JSON.stringify({r:FSIM.res.map(x=>({f:x.f,w:x.h&&x.h.win?1:0,kn:x.kn})),e:FSIM.errs.length,E:FSIM.errs.slice(0,2),fl:window.__fl.map(x=>({f:x.f,t:x.t,hp:x.hp,ehp:x.ehp,bn:x.bn,mh:x.mh,lv:x.lv,hp0:x.hp0}))})'));
res.push({tag:j.tag,ch:j.ch,r:R.r,e:R.e,E:R.E,fl:R.fl});if(out)fs.writeFileSync(out,JSON.stringify(res));}
if(!out){for(const x of res)console.log(x.tag,x.ch,'n',x.r.length,'err',x.e,'f',x.r.map(y=>y.f+(y.w?'★':'')).join(' '),JSON.stringify(x.E).slice(0,900))}process.exit()})()
