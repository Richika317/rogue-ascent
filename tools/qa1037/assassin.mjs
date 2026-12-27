// 暗殺（sp_r3）の検査：PW=<playwright> node tools/qa1037/assassin.mjs （server.py を先に動かす）
import {createRequire} from 'module'
const {chromium}=createRequire(import.meta.url)(process.env.PW||'playwright')
const OUT=process.env.OUT||'/tmp/mf-qa/'
const b=await chromium.launch({args:['--no-proxy-server','--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1']})
let bad=0
async function open(w,h,lang='ja'){
 const c=await b.newContext({viewport:{width:w,height:h},serviceWorkers:'block',locale:({ja:'ja',en:'en-US',zh:'zh-CN',ko:'ko-KR'})[lang]}),p=await c.newPage()
 await p.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1')?r.continue():r.abort())
 p.errs=[];p.on('pageerror',e=>p.errs.push(e.message))
 await p.addInitScript(l=>{try{localStorage.setItem('hy_name','T')}catch{}},lang)
 await p.goto('http://127.0.0.1:8078/index.html?lite&nointro');await p.waitForTimeout(2500)
 await p.evaluate(()=>{document.querySelectorAll('#nmd').forEach(x=>x.remove());SV.ch=Object.keys(CH);S.ch='rogue';start()
  G.lv=30;G.hp=maxHP();G.mp=maxMP();G.spl={sp_r3:0};G.spe='sp_r3';G.floor=10;G.acc=[null,null,null,null]
  G.loc=G.loc||(G.opts.find(o=>o.loc)||{}).loc;fight(1)})
 await p.waitForTimeout(3500);return p
}
const p=await open(1280,720)
const R=await p.evaluate(()=>{
 clearInterval(IV);const out=[],rnd=Math.random,ok=(n,got,want)=>out.push([n,got,want,got===want])
 const go=({c,ass=1,x=1,roll=.99,pB=0,def=0,eB=0,atk})=>{Math.random=()=>roll;B.over=0;B.S.p=nS();B.S.e=nS();B.enr=0;B.e.hp=B.e.max=1e6;B.e.fi=0;B.eB=eB;B.pB=pB;G.hp=maxHP();B.hand=null
  if(def)B.S.p.defup={v:def,n:3};B.ass=ass?{n:5,x}:null;const h0=G.hp,cc={...mk(c),en:1,eC:1,v:20,...atk};const raw=Math.round(aV(cc,0));const log=act(cc,0);Math.random=rnd;return{raw,ret:1e6-B.e.hp,lost:h0-G.hp,log}}
 let r=go({c:'a1'});ok('命中・物理',r.ret,r.raw*2);ok('  自分も受ける',r.lost,r.raw)
 r=go({c:'a1',roll:.4});ok('回避・物理',r.ret,r.raw*4);ok('  ダメージなし',r.lost,0)
 r=go({c:'a4',atk:{mg:true}});ok('命中・魔法',r.ret,r.raw*2)
 r=go({c:'a4',roll:.4,atk:{mg:true}});ok('回避・魔法',r.ret,r.raw*4)
 r=go({c:'a1',pB:9999});ok('盾で全部防ぐ',r.ret,r.raw*2);ok('  ダメージなし',r.lost,0)
 r=go({c:'a1',def:9999});ok('防御アップで0',r.ret,r.raw*2);ok('  ダメージなし',r.lost,0)
 r=go({c:'a1',pB:9999,def:9999,eB:500});ok('両方＋敵の盾',r.ret,r.raw*2)
 r=go({c:'a6'});ok('貫通',r.ret,r.raw*2)
 r=go({c:'a8',roll:.6});ok('三段突き（3発命中）',r.ret,r.raw*3*2)
 r=go({c:'a8',roll:.4});ok('三段突きを回避',r.ret,r.raw*3*4)
 r=go({c:'a1',x:2});ok('強化5',r.ret,r.raw*4)
 r=go({c:'a1',ass:0});ok('構えなし',r.ret,0)
 r=go({c:'d1'});ok('敵の防御カード',r.ret,0)
 const g=Object.keys(CARDS).find(k=>CARDS[k].t=='grv');if(g){r=go({c:g});ok('グラビティ '+g,r.ret,0)}
 const gv=(B.e.deck||[]).find(c=>c.t=='grv');if(gv){Math.random=()=>.99;B.ass={n:5,x:1};B.e.hp=1e6;act(gv,0);Math.random=rnd;ok('ボスのグラビティ',1e6-B.e.hp,0)}
 // 使ったとき：ダメージなし・構えが付く・CT5
 B.S.e=nS();B.e.hp=1e6;B.ass=null;const c=mk('sp_r3',1);act(c,1);ok('使うと構えだけ',1e6-B.e.hp,0);ok('  5秒',B.ass&&B.ass.n,5);ok('  CT',c.ct,5);ok('  MP',c.mp,30)
 // 時間：手札を選んでいる間は減らない
 B.over=0;B.lock=0;B.anim=0;B.et=0;B.ed=999;B.pt=0;B.pd=999;B.hand=null;for(let i=0;i<60;i++)tick();ok('3秒後',Math.round(B.ass.n*10)/10,2)
 B.hand=dealHand();B.free=0;B.wt=0;for(let i=0;i<20;i++)tick();ok('手札中は止まる',Math.round(B.ass.n*10)/10,2)
 B.hand=null;for(let i=0;i<41;i++)tick();ok('5秒で終わる',B.ass,null)
 // セーブして続きから
 B.ass={n:3,x:1.4};ok('セーブに残る',JSON.stringify(JSON.parse(JSON.stringify(B)).ass),'{"n":3,"x":1.4}')
 // 回避率
 let n=0;for(let i=0;i<4000;i++){B.S.p=nS();B.S.e=nS();G.hp=maxHP();B.e.hp=1e6;B.ass={n:5,x:1};B.nopop=1;act({...mk('a1'),en:1,eC:1,v:1},0);if(B.evd)n++}
 out.push(['回避率',n/4000,'約0.5',Math.abs(n/4000-.5)<.03]);document.querySelectorAll('#fxl>*').forEach(e=>e.remove())
 return out})
for(const [n,g,w,k] of R){if(!k)bad++;console.log(k?'ok':'NG',n,g,k?'':'期待 '+w)}
if(p.errs.length){bad++;console.log('エラー',p.errs)}
await p.context().close()
for(const [w,h,l] of [[1280,720,'ja'],[667,375,'ja'],[375,667,'ja'],[720,1280,'ja'],[375,667,'en'],[1280,720,'zh'],[1280,720,'ko']]){
 const q=await open(w,h,l),t=w+'x'+h+l
 await q.evaluate(()=>{B.lock=0;B.S.p=nS();B.S.e=nS();B.e.hp=B.e.max=5000;B.hand=['sp_r3','a10','a10','h1','a6'];B.free=0;B.et=0;B.ed=3;bt()});await q.waitForTimeout(700)
 await q.evaluate(()=>tap(0));await q.waitForTimeout(1500);await q.screenshot({path:OUT+'as-'+t+'-1.png'})
 await q.evaluate(()=>{B.intent={...mk('a1'),en:1,eC:1,v:60};B.et=B.ed-.05});await q.waitForTimeout(1100);await q.screenshot({path:OUT+'as-'+t+'-2.png'})
 const info=await q.evaluate(()=>({log:B.log,ehp:B.e.hp,d:MFDetails?1:0}));console.log(t,JSON.stringify(info),'エラー',q.errs.length);if(q.errs.length||info.ehp>=5000){bad++;console.log(q.errs)}
 await q.context().close()
}
await b.close();console.log(bad?'NG '+bad:'全部合格');process.exit(bad?1:0)
