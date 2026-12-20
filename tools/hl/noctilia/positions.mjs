import {chromium} from '/opt/npm-tools/node_modules/playwright/index.mjs';
const b=await chromium.launch();const errs=[];const out={};
for(const [W,H] of [[375,667],[667,375]]){
const c=await b.newContext({viewport:{width:W,height:H},locale:'ja-JP',serviceWorkers:'block'});
await c.route(/^https?:\/\/(?!127\.0\.0\.1)/,r=>r.abort());const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
await p.goto(`http://127.0.0.1:8077/?lite&nointro`);await p.waitForTimeout(2500);
for(const ch of ['wulf','wulfw','noct']){
 await p.evaluate((ch)=>{document.getElementById('nmd')?.remove();S.ch=ch=='wulfw'?'wulf':ch;start();G.floor=3;G.loc=LOCS[0];fight();clearInterval(IV);B.e.hp=B.e.max=99999;if(ch=='wulfw'){wfSet(1,0)}bt()},ch);
 await p.waitForTimeout(1500);
 const shot=async(tag,fn)=>{await p.evaluate(fn);await p.waitForTimeout(350);const r=await p.evaluate(()=>{const i=document.querySelector('.arena .achar img.cst');if(!i)return null;const q=i.getBoundingClientRect();return {src:i.getAttribute('src').split('/').pop(),x:Math.round(q.left),w:Math.round(q.width),y:Math.round(q.top),h:Math.round(q.height),cx:Math.round(q.left+q.width/2)}});out[`${W}_${ch}_${tag}`]=r;await p.screenshot({path:`/tmp/wf/s_${W}_${ch}_${tag}.png`})};
 await shot('st',()=>{B.jy=0;G.hp=maxHP();bt()});
 await shot('dmg',()=>{G.hp=1;bt()});
 await shot('jo',()=>{G.hp=maxHP();B.jy=1;bt()});
 await shot('frz',()=>{B.jy=0;B.S.p.frz=5;bt()});
 await shot('shk',()=>{B.S.p.frz=0;B.shk='p';bt()});
 // 攻撃アニメーション中
 await p.evaluate(()=>{B.shk=null;B.hand=['a1','a1','a1','a1','a1'];B.pt=99;B.lock=0;B.anim=0;bt();tap(0)});
 for(const t of [120,300,600]){await p.waitForTimeout(t==120?120:t-120);const r=await p.evaluate(()=>{const i=document.querySelector('.arena .achar img.cst');const q=i&&i.getBoundingClientRect();return q?{src:i.getAttribute('src').split('/').pop(),cx:Math.round(q.left+q.width/2),y:Math.round(q.top),h:Math.round(q.height)}:null});out[`${W}_${ch}_atk${t}`]=r;await p.screenshot({path:`/tmp/wf/s_${W}_${ch}_atk${t}.png`})}
 // 被弾アニメーション
 await p.waitForTimeout(800);await p.evaluate(()=>{B.anim=0;B.lock=0;enemyAct()});
 for(const t of [150,400]){await p.waitForTimeout(t==150?150:250);const r=await p.evaluate(()=>{const i=document.querySelector('.arena .achar img.cst');const q=i&&i.getBoundingClientRect();return q?{src:i.getAttribute('src').split('/').pop(),cx:Math.round(q.left+q.width/2),y:Math.round(q.top),h:Math.round(q.height)}:null});out[`${W}_${ch}_hurt${t}`]=r;await p.screenshot({path:`/tmp/wf/s_${W}_${ch}_hurt${t}.png`})}
}
await c.close()}
for(const k in out)console.log(k,JSON.stringify(out[k]));console.log('errs',errs);await b.close();
