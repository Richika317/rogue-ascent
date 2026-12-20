import {chromium} from '/opt/npm-tools/node_modules/playwright/index.mjs';
const b=await chromium.launch();const errs=[];
const c=await b.newContext({viewport:{width:667,height:375},locale:'ja-JP',serviceWorkers:'block'});
await c.route(/^https?:\/\/(?!127\.0\.0\.1)/,r=>r.abort());const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
await p.goto(`http://127.0.0.1:8077/?lite&nointro`);await p.waitForTimeout(2500);
const R=await p.evaluate(async()=>{const o={};
 document.getElementById('nmd')?.remove();
 // ノクティリアリング
 S.ch='noct';start();clearInterval(IV);G.acc=['nocr'];G.floor=3;G.loc=LOCS[0];fight();clearInterval(IV);B.e.hp=B.e.max=9999;G.hp=1;B.eB=0;o.nocr=act(mk('a7'),1);
 // 剣士＋リング
 S.ch='war';start();clearInterval(IV);G.acc=['nocr'];G.floor=3;G.loc=LOCS[0];fight();clearInterval(IV);B.e.hp=B.e.max=9999;G.hp=1;B.eB=0;o.warDrain=act(mk('a7'),1);o.warPhys=act(mk('a1'),1);
 // ウルフィアリング：バフ+1
 G.acc=['wulr'];o.atkup=act(mk('du1')||mk('a1'),1);o.au=JSON.stringify(B.S.p.atkup);o.dfu=act(mk('du2'),1);o.dd=JSON.stringify(B.S.p.defup);
 // ガルドリング
 S.ch='gard';start();clearInterval(IV);G.floor=3;G.loc=LOCS[0];fight();clearInterval(IV);G.acc=[];B.eB=50;const m0=mod(mk('a1'));G.acc=['ign'];const m1=mod(mk('a1'));o.gardMod=[m0,m1];
 // ウルフィア：変身延長
 S.ch='wulf';start();clearInterval(IV);G.floor=3;G.loc=LOCS[0];fight();clearInterval(IV);G.acc=['wulr'];wfSet(1,0);let n=0;while(B.wf&&n<20){B.wc=(B.wc||0);turnStart();n++}o.wulfTurns=n;
 wfSet(1,0);o.lupx=act(mk('lm2'),1);n=0;while(B.wf&&n<20){turnStart();n++}o.wulfTurnsLupx=n;
 wfSet(0,0);o.hand=(()=>{G.deck=['lm2','lm2','lm2','a1','a2'];let k=0;for(let i=0;i<30;i++){if(dealHand().some(x=>x=='lm2'))k++}return k})();
 // ミレイリング
 S.ch='war';start();clearInterval(IV);G.floor=10;let s0=0,s1=0;for(let i=0;i<300;i++){G.acc=[];s0+=shopStock().cards.filter(x=>x.sale).length;G.acc=['mirr'];s1+=shopStock().cards.filter(x=>x.sale).length}o.sale=[s0,s1];
 // グレイル：デバフ・バフ・グラビティ
 S.ch='noct';start();clearInterval(IV);G.floor=30;G.loc=LOCS[0];fight(true);clearInterval(IV);
 B.grail=1;o.gp=act({...mk('dn1')},0);o.ad=JSON.stringify(B.S.e.atkdown);
 B.grail=1;o.gb=act({...mk('du2')},0);o.pd=JSON.stringify(B.S.p.defup);
 B.grail=1;G.hp=maxHP();o.gg=act({n:'グラビティ',t:'grv',v:30,mp:0,ct:3},0);o.ghp=[G.hp,maxHP()];
 return o});
console.log(JSON.stringify(R,null,1));console.log('errs',errs);await b.close();
