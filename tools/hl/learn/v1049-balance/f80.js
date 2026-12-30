// 迷宮の主のデッキ比べ（ゲームは変えない）。
// 集める: node lord.js snap 出力.json シード [all]   … 13人1回ずつ冒険し、100階のボス戦に入った瞬間の G を保存
// 戦う  : node lord.js duel 状態.json 出力.json 名前 "デッキ" 番号から 番号まで シード … 同じ状態から100階だけ戦う
const path=require('path'),fs=require('fs'),R=path.join(__dirname,'../../../..');
const {boot}=require(path.join(R,'tools/hl/run.js'));
// HTML=写し で別の index.html を使える。敵のカウンターを見て殴るのを控える写し：scoreCard を scoreCard0 に改名し、次を足す
// function scoreCard(c,ctx){let s=scoreCard0(c,ctx);try{const rv=B.S.e.rv;if(rv&&ISATK(c)){const raw=Math.max(0,dmgOf(c,1)),eh=B.e.hp+(B.eB||0),add=Math.min(raw,eh)*(c.mg?.5:1);if(raw<eh){window.__ca=(window.__ca||0)+1;s-=add*rv.m*ctx.wH;if((rv.d+add)*rv.m>=(G.hp+(B.pB||0))*.8)s-=1e6}}}catch(e){window.__cerr=String(e)}return s}
// 毒のときは回復も優先する写し：上のラッパーの return s の前に
//   const q=B.S.p.poison;if(c.t==='heal'&&q>0)s+=.3*q*(ctx.long?10:3)*ctx.wH;
const [,,cmd,...a]=process.argv,html=process.env.HTML||path.join(R,'index.html');
const RND=s=>`Math.random=(()=>{let s=${s};return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}})();`;
const wait=(f,ms)=>new Promise(r=>{const t=setInterval(()=>{try{if(f()){clearInterval(t);r()}}catch(e){}},ms)});
(async()=>{const B=boot(html,{norp:true}),run=B.run;
await wait(()=>run("[...document.querySelectorAll('button')].some(x=>x.textContent.includes('冒険に出る'))"),20);
run(`document.querySelectorAll('#nmd').forEach(x=>x.remove());SV.ch=Object.keys(CH);`);
if(cmd==='snap'){const [out,seed,all]=a;
 if(all)run(`SV.cd=Object.keys(CARDS).filter(k=>{const c=CARDS[k];return !c.nr&&!SPC[k]&&!c.sp&&!c.bsp&&c.t!=='evade'&&(c.tier||1)<99})`);
 run(`window.__sn=[];{const f=fight;fight=function(b){try{if(b&&G&&G.floor==80){const g=JSON.parse(JSON.stringify(G));delete g.bt;window.__sn.push(g)}}catch(e){}return f.apply(this,arguments)}}${RND(seed)}simStart(Object.keys(CH),1)`);
 await wait(()=>!run('FSIM.on'),50);
 const s=JSON.parse(run('JSON.stringify({sn:window.__sn,r:FSIM.res.map(x=>[x.ch,x.f,x.h&&x.h.win?1:0]),e:FSIM.errs.length})'));s.e+=B.errs.length;
 fs.writeFileSync(out,JSON.stringify(s));console.log(seed,'100階',s.sn.length,'err',s.e);
}else{const [sf,out,tag,deck,from,to,seed]=a,S=JSON.parse(fs.readFileSync(sf)).slice(+from,+to);
 if(deck)run(`firstBossDecks['迷宮の主']=${JSON.stringify(deck)}`);
 run(`window.__S=${JSON.stringify(S)};window.__i=-1;window.__o=[];
 {const f=floor;floor=function(){if(G&&!G.__q){window.__i++;const s=window.__S[window.__i];Object.assign(G,JSON.parse(JSON.stringify(s)));G.__q=1;G.floor=80;G.keep=0;G.hp=s.hp;G.mp=s.mp;${RND('('+(+seed)+'+window.__i*7919)').slice(0,-1)}}
  const h=G.hp,m=G.mp,r=f.apply(this,arguments);if(G&&G.floor==80&&G.opts)G.opts.forEach(o=>{if(o.k!='b')o.used=1});return r}}
 {const f=fight;fight=function(b){const r=f.apply(this,arguments);window.__o.push([G.ch,Math.round(G.hp/maxHP()*100),B.e.deck.length,G.floor]);return r}}
 simStart(window.__S.map(s=>s.ch),1)`);
 await wait(()=>!run('FSIM.on'),20);
 const r=JSON.parse(run('JSON.stringify({o:window.__o,r:FSIM.res.map(x=>[x.ch,x.f,x.h&&x.h.win?1:0,Math.round(x.vsec),x.kn,x.kc||""]),e:FSIM.errs.concat([]).slice(0,3)})'));r.tag=tag;r.ca=run('window.__ca||0');if(run('window.__cerr'))r.e.push(run('window.__cerr'));r.from=+from;r.e=r.e.concat(B.errs.slice(0,3));
 fs.writeFileSync(out,JSON.stringify(r));console.log(tag,from,'勝ち',r.r.reduce((q,x)=>q+x[2],0)+'/'+r.r.length,'err',r.e.length,r.e[0]||'');}
process.exit(0)})();
