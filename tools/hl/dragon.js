'use strict';
/* 炎竜戦の記録を取る：敵のどのカードでどれだけ削られたか、こちらは何をしたか */
const { boot } = require('./run.js');
const fs = require('fs');
const chars = process.argv[2].split(','), N = +process.argv[3], OUT = process.argv[4];
const INSTR = `(()=>{window.__DL=[];let cur=null;
const _play=play;play=function(c,P){const isD=B&&B.e&&B.e.bn==='炎竜'&&B.e.boss;let hp0,mp0,pb0;if(isD){if(!cur||cur.id!==B){cur={id:B,ch:G.ch,lv:G.lv,f:G.floor,hp0:G.hp,mx:maxHP(),mp0:G.mp,mmx:maxMP(),deck:G.deck.length,sp:G.spe||'-',acc:(G.acc||[]).slice(),ehp:B.e.max,e:{},p:{},pdeal:0,turns:0,res:null};window.__DL.push(cur)}hp0=G.hp;mp0=G.mp;pb0=B.pB||0;var eh0=B.e.hp}
 const r=_play.apply(this,arguments);
 if(isD){const nm=(c.n||c.id||'?')+(c.mg?'(魔)':'')+(c.t=='pierce'||c.pierce?'(貫)':'')+(c.t=='grv'?'(重)':'');if(!P){const o=cur.e[nm]||(cur.e[nm]={n:0,dmg:0,mp:0,blk:0});o.n++;o.dmg+=Math.max(0,hp0-G.hp);o.mp+=Math.max(0,mp0-G.mp);o.blk+=Math.max(0,pb0-(B.pB||0))}else{cur.turns++;const o=cur.p[nm]||(cur.p[nm]={n:0,deal:0});o.n++;o.deal+=Math.max(0,eh0-B.e.hp);cur.pdeal+=Math.max(0,eh0-B.e.hp)}}
 return r};
const _win=win;win=function(){if(cur&&B===cur.id){cur.res='win';cur.ehpEnd=0;cur.hpEnd=G.hp}return _win.apply(this,arguments)};
setInterval(()=>{try{if(cur&&!cur.res&&G&&G.hp<=0){cur.res='lose';cur.ehpEnd=B&&B.e?B.e.hp:null}}catch(e){}},50);
})()`;
(async () => {
  const all = [];
  for (let k = 0; k < N; k++) {
    const B = boot('/home/claude/work/test2/simrun.html', { norp: 1 });
    await new Promise(r => { const t = setInterval(() => { try { if (B.run("[...document.querySelectorAll('button')].some(x=>x.textContent.includes('冒険に出る'))")) { clearInterval(t); r(); } } catch (e) {} }, 10); });
    B.run("document.querySelectorAll('#nmd').forEach(x=>x.remove());SV.ch=Object.keys(CH);");
    B.run(INSTR);
    B.run(`simStart(${JSON.stringify(chars)},1)`);
    await new Promise(r => { const t = setInterval(() => { if (!B.run('FSIM.on')) { clearInterval(t); r(); } }, 5); });
    const L = JSON.parse(B.run('JSON.stringify(window.__DL.map(x=>{const y={...x};delete y.id;return y}))'));
    all.push(...L); B.dispose();
    fs.writeFileSync(OUT, JSON.stringify(all));
    process.stdout.write(k + ':' + L.length + ' ');
  }
  console.log('done', all.length);
  process.exit(0);
})();
