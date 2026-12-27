// gauntlet: node gaunt.js html out.json  < jobs(JSON配列: {tag,ch,deck:[[id,n]..],plan,sp,aiq,n,seed})
const {boot}=require('/home/claude/rogue-ascent/tools/hl/run.js');const fs=require('fs');const [,,h,out]=process.argv;const jobs=JSON.parse(fs.readFileSync(0,'utf8'));
(async()=>{const B=boot(h,{norp:true});const run=B.run;
await new Promise(r=>{const t=setInterval(()=>{try{if(run("[...document.querySelectorAll('button')].some(x=>x.textContent.includes('冒険に出る'))")){clearInterval(t);r()}}catch(e){}},20)});
run(`document.querySelectorAll('#nmd').forEach(x=>x.remove());SV.ch=Object.keys(CH);window.__J=null;
{const _f=floor;floor=function(){const J=window.__J;if(J&&J.stop&&G){if(G.floor>J.stop){G.floor=100;return clear()}}else if(J&&G){const first=!G.__b;if(first){G.__b=1;G.floor=J.from||50}else if(G.floor%10){G.floor=Math.ceil(G.floor/10)*10}
 if(G.floor%10==0&&G.floor<=100){const f=G.floor,m=Math.round(100+(J.mk||2.5)*f);G.lv=Math.round(f*.4+4);G.exp=0;G.gold=J.gold||0;G.deck=J.list.map(k=>k+'+3+'+m+'+'+m);G.spl={};if(J.sp)G.spl[J.sp]=Math.min(5,Math.floor(f/10)-1);G.spe=J.sp||null;G.acc=J.acc||['thorn',f>=40?'hp4':'hp2',null,null];G.bonus=0;G.hp=maxHP();G.mp=maxMP();G.keep=0}}
 const r=_f.apply(this,arguments);if(J&&!J.stop&&G&&G.opts)G.opts.forEach(o=>{if(o.k!='b')o.used=1});return r}}`);
run(`{window.__T={t:0,l:0,ea:0,em:0,c:{},pr:0,ok:0};
const _t=tick;tick=function(){const b=B,x0=b&&b.bt||0;const r=_t.apply(this,arguments);if(b&&b.bt>x0){const e=b.S.e;__T.t+=b.bt-x0;if(e.frz>0||e.para>0)__T.l+=b.bt-x0}return r};
const _a=act;act=function(c,P){const e=B.S.e,pa=e.para,g=B._ccI&&B._ccI.e&&B._ccI.e.para;if(P)__T.c[c.id]=(__T.c[c.id]||0)+1;else{__T.ea++;if(pa>0)__T.em++}
 if(P&&c.id=='pa1'&&g&&!(pa>0))__T.pr++;const r=_a.apply(this,arguments);if(P&&c.id=='pa1'&&e.para>0&&!(pa>0))__T.ok++;return r};
window.__smart=function(c){const e=B.S.e,g=B._ccI&&B._ccI.e&&B._ccI.e.para;return c.id=='pa1'&&(e.para>0||e.frz>0||g)?-500:null};window.__combo=function(c){const e=B.S.e,g=B._ccI&&B._ccI.e&&B._ccI.e.para;
 if(c.id=='sp_m3'){if(e.frz>0)return -500;if(e.para>0){const ef=EF(),n=[(B.ed||0)-(B.et||0),((B.e.nq&&B.e.nq.ct)||3)*ef,3*ef];let t=0;for(let i=0;i<e.para;i++)t+=n[i];return t<7.5?900:-500}return 900}
 if(c.id=='pa1'){if(e.para>0||g)return -500;return e.frz>(window.__lim||99)?-500:e.frz>0?900:300}return null}}`);
const res=[];for(const j of jobs){j.list=(j.deck||[]).flatMap(([k,n])=>Array(n).fill(k));run('Object.assign(__T,{t:0,l:0,ea:0,em:0,c:{},pr:0,ok:0});window.__lim='+(j.lim||99)+';window.__pol='+(j.combo?'__combo':j.smart?'__smart':'null')+';window.__p50='+(j.np?1:0));run(`window.AIV={plan:{all:${JSON.stringify(j.plan||'atk')}}};window.__fl=[];window.__C0=window.__C0||SV.cd.slice();SV.cd=${j.all?'Object.keys(CARDS).filter(k=>{const c=CARDS[k];return !c.nr&&!SPC[k]&&!c.sp&&!c.bsp&&c.t!=="evade"&&(c.tier||1)<99})':'window.__C0.slice()'};Object.assign(AI.P,window.__P0||(window.__P0={...AI.P}),${JSON.stringify(j.aiq||{})});window.__J=${JSON.stringify(j)};Math.random=(()=>{let s=${j.seed||1};return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}})();simStart(${JSON.stringify([j.ch])},${j.n})`);
await new Promise(r=>{const t=setInterval(()=>{if(!run('FSIM.on')){clearInterval(t);r()}},10)});
const R=JSON.parse(run('JSON.stringify({r:FSIM.res.map(x=>({f:x.f,w:x.h&&x.h.win?1:0,kn:x.kn})),e:FSIM.errs.length,E:FSIM.errs.slice(0,2),fl:window.__fl.map(x=>({f:x.f,t:x.t,hp:x.hp,ehp:x.ehp,bn:x.bn,mh:x.mh,lv:x.lv,hp0:x.hp0}))})'));
console.error('#',j.tag,j.ch,run('JSON.stringify(__T)'));res.push({tag:j.tag,ch:j.ch,r:R.r,e:R.e,E:R.E,fl:R.fl});if(out)fs.writeFileSync(out,JSON.stringify(res));}
if(!out){for(const x of res)console.log(x.tag,x.ch,'n',x.r.length,'err',x.e,'f',x.r.map(y=>y.f+(y.w?'★':'')).join(' '),JSON.stringify(x.E).slice(0,900))}process.exit()})()
