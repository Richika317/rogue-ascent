// 麻痺カード（v1045：50%・2回不発、敵も攻撃に付く麻痺も同じ）の検査：PW=<playwright> node tools/qa1037/para.mjs （server.py を先に動かす）
import {createRequire} from 'module'
const {chromium}=createRequire(import.meta.url)(process.env.PW||'playwright')
const OUT=process.env.OUT||'/tmp/mf-qa/';(await import('fs')).mkdirSync(OUT,{recursive:true})
const b=await chromium.launch({args:['--no-proxy-server','--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1']})
let bad=0
async function open(w,h,lang='ja'){
 const c=await b.newContext({viewport:{width:w,height:h},serviceWorkers:'block',locale:({ja:'ja',en:'en-US',zh:'zh-CN',ko:'ko-KR'})[lang]}),p=await c.newPage()
 await p.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1')?r.continue():r.abort())
 p.errs=[];p.on('pageerror',e=>p.errs.push(e.message))
 await p.addInitScript(l=>{try{localStorage.setItem('hy_name','T');localStorage.setItem('hy_lang',l)}catch{}},lang)
 await p.goto('http://127.0.0.1:8078/index.html?lite&nointro');await p.waitForTimeout(2500)
 await p.evaluate(()=>{document.querySelectorAll('#nmd').forEach(x=>x.remove());SV.ch=Object.keys(CH);S.ch='war';start()
  G.lv=30;G.hp=maxHP();G.mp=maxMP();G.floor=10;G.acc=[null,null,null,null];G.loc=G.loc||(G.opts.find(o=>o.loc)||{}).loc;fight(1)})
 await p.waitForTimeout(3500);return p
}
const p=await open(1280,720)
const R=await p.evaluate(()=>{clearInterval(IV);const out=[],ok=(n,g,w)=>out.push([n,g,w,g===w]),rnd=Math.random
 const t0=P=>B.S[P?'e':'p'],reset=()=>{B.over=0;B.S.p=nS();B.S.e=nS();B._cc=null;B._ccI=null;G.hp=maxHP();B.e.hp=B.e.max=1e6;B.hand=null}
 const en=id=>({...mk(id),en:1,eC:1})
 for(const [ch,P,w] of [['war',1,50],['mage',1,55],['war',0,50],['gra',0,60],['val',0,40]]){G.ch=ch;ok(`${ch} ${P?'自分が使う':'敵が使う'} 確率`,shownChance(P?mk('pa1'):en('pa1'),P),w)}
 G.ch='war';G.acc=['nr_a',null,null,null];ok('耐性の首飾り・敵が使う',shownChance(en('pa1'),0),25);G.acc=[null,null,null,null]
 for(const P of [1,0]){reset();const t=B.S[P?'e':'p'],nm=P?'敵':'自分';Math.random=()=>.3;act(P?mk('pa1'):en('pa1'),P);ok(nm+'が麻痺：残り',t.para,2)
  let n=0;while(t.para>0&&n<9){const h=[G.hp,B.e.hp];act(P?en('a1'):mk('a1'),1-P);n++;if(h[0]!==G.hp||h[1]!==B.e.hp)ok(nm+' 不発のはずが当たった',1,0)}ok(nm+'の不発の回数',n,2)
  const x=[G.hp,B.e.hp];Math.random=()=>.5;act(P?en('a1'):mk('a1'),1-P);ok(nm+' 3枚目は当たる',x[P?0:1]>[G.hp,B.e.hp][P?0:1],true)
  Math.random=rnd;let q=0;for(let i=0;i<900&&!q;i++){reset();act(P?mk('a5'):en('a5'),P);q=t0(P).para}ok(nm+'が雷撃で麻痺：残り',q,2);G.ch='war'}
 for(const P of [1,0]){const i=BSPC.findIndex(b=>b.st=='para'),c=bspCard(i,1);let q=0;for(let n=0;n<900&&!q;n++){reset();act(P?{...c}:{...c,en:1,eC:1},P);q=t0(P).para}ok((P?'敵':'自分')+'がボスの必殺「'+c.n+'」で麻痺：残り',q,2)}
 reset();G.ch='war';let k=0;Math.random=rnd;for(let i=0;i<4000;i++){B.S.e=nS();B._cc=null;B._ccI=null;act(mk('pa1'),1);if(B.S.e.para>0)k++}out.push(['4000回の割合',(k/40).toFixed(1),'50±3',Math.abs(k/40-50)<3])
 return out})
for(const [n,g,w,o] of R){if(!o)bad++;console.log(o?'ok':'NG',n,g,'/',w)}
if(p.errs.length){bad++;console.log(p.errs)}
await p.context().close()
for(const [w,h,l] of [[1280,720,'ja'],[375,667,'ja'],[1280,720,'en'],[375,667,'zh'],[375,667,'ko']]){const p=await open(w,h,l)
 console.log(l,await p.evaluate(()=>JSON.stringify([cdesc(mk('pa1'),0),cdesc({...mk('pa1'),en:1,eC:1},0)])))
 await p.evaluate(()=>{B.S.e.para=2;B.S.p.para=2;G.deck.push('pa1+3');B.hand=['pa1+3','a1','a5','d1','pa1'];clearInterval(IV);ui&&bt()});await p.waitForTimeout(900)
 const c=await p.$('.arena .hand .card2');if(c)await c.hover({force:true}).catch(()=>{});await p.waitForTimeout(700)
 await p.screenshot({path:`${OUT}para-${l}-${w}.png`});if(p.errs.length){bad++;console.log(l,w,p.errs)};await p.context().close()}
await b.close();console.log(bad?'NG '+bad:'all ok');process.exit(bad?1:0)
