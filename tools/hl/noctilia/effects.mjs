import {chromium} from '/opt/npm-tools/node_modules/playwright/index.mjs';
const b=await chromium.launch();const errs=[];
const c=await b.newContext({viewport:{width:667,height:375},locale:'ja-JP',serviceWorkers:'block'});
await c.route(/^https?:\/\/(?!127\.0\.0\.1)/,r=>r.abort());const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
await p.goto(`http://127.0.0.1:8077/?lite&nointro`);await p.waitForTimeout(2500);
const R=await p.evaluate(async()=>{const o={};const W=ms=>new Promise(r=>setTimeout(r,ms));
 document.getElementById('nmd')?.remove();
 o.ch=!!CH.noct&&CH.noct.n;o.price=stP('ch','noct');
 S.ch='noct';start();clearInterval(IV);o.deck=G.deck.join(',');o.hp=[G.hp,maxHP(),G.mp,maxMP()];
 G.floor=3;G.loc=LOCS[0];fight();clearInterval(IV);
 // 吸血カード
 G.hp=10;B.e.hp=9999;B.e.max=9999;const a7=mk('a7');B.eB=0;o.drain=act(a7,1);o.hpAfterDrain=G.hp;
 // 物理（かみつく相当: a1）で吸収・オーバーヒール
 G.hp=maxHP();G.mp=0;o.phys=act(mk('a1'),1);o.over=[G.hp,maxHP(),G.mp];
 // 回復2倍
 G.hp=1;o.heal=act(mk('h2'),1);o.healHp=G.hp;
 // 魔法CT
 o.ct=[effCT(mk('a16')),mk('a16').ct,effCT(mk('a1')),mk('a1').ct];
 // スペシャル
 G.hp=maxHP();o.nd=act({...mk('sp_y1')},1);o.ss=act({...mk('sp_y2')},1);o.hpss=G.hp;
 o.bg=act({...mk('sp_y3')},1);o.grail=B.grail;
 B.e.mp=99;const ec={...B.e.deck.find(x=>ATK.includes(x.t))||mk('a1')};o.eat=act(ec,0);o.grail2=B.grail;
 // 氷結 ボスで2倍
 const fz=mk('fz1')||mk('a16');o.fzN=shownChance(mk('fz1'),1);B.e.boss=1;o.fzB=shownChance(mk('fz1'),1);B.e.boss=0;
 // 専用カード
 o.bt2=act(mk('bt2'),1);o.pB=[B.pB,B.eB];o.lock=[fLock(mk('lm1')),fLock(mk('lm2'))];
 o.bmaj=act(mk('bi2'),1);
 o.desc=[cdesc0(mk('sp_y3'),0).join(' / ').slice(0,80),cdesc0(mk('bi1'),1).join(' / ').slice(-60)];
 o.acc=[ACC.ign.n,ACC.nocr.n,ACC.mirr.n,ACC.wulr.n];
 return o});
console.log(JSON.stringify(R,null,1));console.log('errs',errs);await b.close();
