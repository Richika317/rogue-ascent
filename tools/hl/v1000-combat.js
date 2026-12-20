'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),{boot}=require('./run');
(async()=>{
 const env=boot(path.join(__dirname,'../../index.html'),{norp:true});
 try {
  for(let i=0;i<200&&!env.W.TTL;i++)await new Promise(r=>setTimeout(r,20));
  const r=env.run(`(()=>{
   const check=(v,m)=>{if(!v)throw Error(m)};
   Math.random=()=>.99;
   const setup=ch=>{clearInterval(IV);S.ch=ch;start();G.loc=LOCS[0];fight(0,0);clearInterval(IV);B.over=0;B.lock=0;B.anim=0;B.nopop=1;B.e.hp=B.e.max=1000;B.eB=0;B.pB=0;B.e.boss=0;B.e.mini=1;B.e.bn='';B.S={p:nS(),e:nS()};G.acc=[null,null,null,null];B.ed=999;B.et=0;B.hand=null;B.pend=null;B.noShuf=0;B.loss=0;B.nextLoss=0;B.bt=0;G.lv=1;G.hp=maxHP();G.mp=maxMP();};
   setup('noct');check(maxHP()===40&&capHP()===80,'HP/cap '+maxHP()+'/'+capHP());G.lv=2;check(maxHP()===42,'HP growth');G.lv=1;
   G.hp=42;check(hpT().startsWith('40/40')&&hpT().includes('(+2)'),'overheal text '+hpT());
   G.hp=20;G.mp=0;B.eB=100;let c=mk('a7');let hit0=aV(c,true);let log=play(c,true);check(B.e.hp===1000&&B.eB===100-hit0,'shield attack '+log);let gain=4*Math.ceil(hit0/4);check(G.hp===20+gain,'shield drain '+G.hp+' / '+gain+' '+log);check(G.mp===Math.floor(gain/4),'MP drain');
   G.hp=40;G.mp=0;B.eB=0;log=play(c,true);check(G.hp===40+gain,'HP drain');G.hp=79;play(c,true);check(G.hp===80,'overheal cap');
   G.hp=10;const heal=mk('h2'),v=mod(heal);play(heal,true);check(G.hp===10+v,'healing no doubling');const fire=mk('a11');check(aV(fire,true)===Math.round(mod(fire)*1.2),'magic power');
   B.e.boss=1;const freeze=mk('fz1');check(unresistedChance(freeze,true)===Math.min(100,statusChance(freeze,true)*1.5),'freeze multiplier');B.e.boss=0;B.e.mini=0;check(unresistedChance(freeze,true)===statusChance(freeze,true),'normal freeze');
   B.e.mini=1;G.hp=70;B.eB=0;const e0=B.e.hp;play(mk('sp_y2'),true);check(G.hp===35&&e0-B.e.hp===70,'spiral overhead');
   check(mk('sp_y2').ct===3,'spiral ct');let expected=Math.max(.3,+(c.ct-.8).toFixed(2));
   check(Math.abs(effCT(c)-expected)<.001,'display CT '+effCT(c)+' expected '+expected);
   const origAnim=playAnim;playAnim=(c,P,r,cb)=>cb();B.hand=['a7'];B.over=0;B.anim=0;B.lock=0;G.hp=40;G.mp=60;tap(0);check(Math.abs(B.pd-expected)<.001,'actual CT '+B.pd+' expected '+expected);playAnim=origAnim;
   setup('war');let mps=[0,1,2,3].map(n=>mk('mb1+'+n).mp);check(mps.join(',')==='80,65,50,35','barrier mp '+mps);play(mk('mb1+3'),true);check(B.mbar===3,'barrier duration '+B.mbar);play(mk('mb1+3'),false);check(B.embar===3,'enemy barrier duration');
   let counters={};for(const [ch,m] of [['war',1],['gra',1.5],['priest',1.3]]){setup(ch);B.eB=0;B.S.p.rv={n:1,d:20,m:1};B.S.p.atkup={v:5,m:2,n:2};const e=B.e.hp;const msg=ctrTurn('p');counters[ch]={damage:e-B.e.hp,log:msg};check(e-B.e.hp===Math.round((20*m+5)*2),'counter damage '+JSON.stringify(counters[ch]));check(B.S.p.atkup.n===1,'counter consumes buff');check(msg.includes('カウンター')&&msg.includes('ダメージ'),'counter log')}
   setup('war');B.S.p.rv={n:1,d:100,m:1};B.e.hp=10;B.pd=0;B.pt=1;let victories=0;const def=defeatFx,origWin=win;win=()=>{victories++};defeatFx=()=>{B.over=1;win()};let prev=B.n||0;tick();check(victories===1&&B.e.hp===0&&B.over&&B.n===prev+1&&B.log.includes('カウンター'),'lethal counter '+B.log);defeatFx=def;win=origWin;
   setup('war');B.loss=2;B.nextLoss=0;B.noShuf=1;B.pd=0;B.pt=1;tick();check(B.loss===2&&B.hand.length===3,'shuffle status '+B.hand?.length);B.noShuf=0;B.hand=null;B.pd=0;B.pt=1;tick();check(B.loss===0&&B.hand.length===5,'normal release');
   check(!trOpen()&&TRIALS.length>0,'trial disabled/preserved');
   return {version:GVER,shieldHeal:gain,drainCT:expected,barrierMP:mps,counters,lethalCounter:victories,trialCount:TRIALS.length};
  })()`);
  console.log(JSON.stringify(r));console.log('errors',env.errs);assert.equal(env.errs.length,0);
 }finally{env.dispose()}
})().then(()=>process.exit(0),e=>{console.error(e);process.exit(1)});
