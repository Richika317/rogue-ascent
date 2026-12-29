// ユニーク戦と90階の曲（v1046）の検査：PW=<playwright> node tools/qa1037/unique-bgm.mjs （server.py を先に動かす）
import {createRequire} from 'module'
const {chromium}=createRequire(import.meta.url)(process.env.PW||'playwright')
const OUT=process.env.OUT||'/tmp/mf-qa/';(await import('fs')).mkdirSync(OUT,{recursive:true})
const b=await chromium.launch({args:['--no-proxy-server','--autoplay-policy=no-user-gesture-required','--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1']})
let bad=0;const ok=(n,g,w)=>{const o=g===w;if(!o)bad++;console.log(o?'ok':'NG',n,g,'/',w)}
async function open(w,h,lang='ja'){
 const c=await b.newContext({viewport:{width:w,height:h},serviceWorkers:'block'}),p=await c.newPage()
 await p.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1')?r.continue():r.abort())
 p.errs=[];p.on('pageerror',e=>p.errs.push(e.message))
 await p.addInitScript(l=>{try{localStorage.setItem('hy_name','T');localStorage.setItem('mf-locale',l)}catch{}},lang)
 await p.goto('http://127.0.0.1:8078/index.html?lite&nointro');await p.waitForTimeout(2500)
 await p.evaluate(()=>document.querySelectorAll('#nmd').forEach(x=>x.remove()));return p
}
const song=(p,k)=>p.waitForFunction(k=>FK===k&&FS,k,{timeout:20000}).then(()=>p.evaluate(()=>FK)).catch(()=>p.evaluate(()=>FK))
for(const [w,h] of [[1280,720],[375,667]]){
 const p=await open(w,h);await p.mouse.click(3,3)
 await p.evaluate(()=>{SV.ch=Object.keys(CH);S.ch='war';start()});await p.waitForTimeout(800)
 const go=(f,boss,mini)=>p.evaluate(([f,boss,mini])=>{G.floor=f;G.lv=30;G.hp=maxHP();G.loc=LOCS.find(l=>MINI.some(x=>x[3]==l.n))||LOCS[0];fight(boss,mini)},[f,boss,mini])
 await go(25,0,0);ok(w+' ふつうの敵',await song(p,'battle'),'battle')
 await go(25,0,1);ok(w+' 25階のユニーク',await song(p,'bossU'),'bossU')
 const i=await p.evaluate(()=>({mini:!!B.e.mini,len:+FS.buffer.duration.toFixed(1),loop:FS.loop}));ok(w+' ユニークか',i.mini,true);ok(w+' 長さ',i.len>201&&i.len<203,true);ok(w+' くり返し',i.loop,true)
 await p.waitForTimeout(900);ok(w+' 音が出ている',await p.evaluate(()=>{const a=ac(),n=a.createAnalyser(),d=new Float32Array(2048);FGN.connect(n);return new Promise(r=>setTimeout(()=>{n.getFloatTimeDomainData(d);r(d.some(x=>Math.abs(x)>.001))},700))}),true)
 await p.screenshot({path:`${OUT}unique-${w}.png`})
 const won=async n=>{await p.waitForTimeout(5500);await p.evaluate(()=>{B.e.hp=0;B.over=1;clearInterval(IV);win()});ok(w+' '+n,await song(p,'victory'),'victory')}
 await won('勝ったあと');await go(25,0,1);await song(p,'bossU')
 await p.evaluate(()=>{setMode('field');for(const k in FBS)delete FBS[k];resumeFight()});ok(w+' 続きから',await song(p,'bossU'),'bossU');await won('続きから勝ったあと')
 await go(95,0,1);ok(w+' 95階のユニーク',await song(p,'bossU'),'bossU')
 await go(10,1,0);ok(w+' 10階のゴーレム',await song(p,'boss1'),'boss1')
 await go(80,1,0);ok(w+' 80階のボス',await song(p,'boss8'),'boss8')
 await go(90,1,0);ok(w+' 90階のボス',await song(p,'boss9'),'boss9');const n9=await p.evaluate(()=>FS.buffer.duration);ok(w+' 90階の長さ',n9>181&&n9<183,true)
 await go(100,1,0);ok(w+' 100階のボス',await song(p,'boss10'),'boss10')
 ok(w+' エラー',p.errs.join('|'),'');await p.context().close()
}
for(const [w,h,l] of [[1280,720,'ja'],[375,667,'ja'],[1280,720,'en'],[375,667,'zh'],[375,667,'ko']]){
 const p=await open(w,h,l);const f=await p.evaluate(()=>{const b=[...document.querySelectorAll('button,[onclick]')].find(e=>/pnShow|patch|PN|pnO/i.test(e.getAttribute('onclick')||''));const c=b&&b.getAttribute('onclick');if(b)b.click();return c})
 await p.waitForTimeout(900);await p.screenshot({path:`${OUT}pn-${l}-${w}.png`});ok(`パッチノート ${l} ${w} (${f})`,await p.evaluate(()=>document.body.innerText.includes('Divine Judgment Break')&&document.body.innerText.includes('Final Showdown')),true);ok(l+' エラー',p.errs.join('|'),'');await p.context().close()}
await b.close();console.log(bad?'NG '+bad:'all ok');process.exit(bad?1:0)
