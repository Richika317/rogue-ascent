// 倒れたあと、結果を見る前に閉じて「続きから」：HP0で冒険が続かず、結果の画面が1回だけ出るか（縦横）。戦闘の途中に閉じたときは今までどおり続くか。勝った直後は勝った画面からか（細かくは win-resume.mjs）。体験版に余計なカードが出ないか。攻撃ダウンの説明が2行動か
const {chromium}=await import(process.env.PW||'playwright').then(m=>m.default||m);const base=process.env.BASE||'http://127.0.0.1:8078/';let ng=0;
const b=await chromium.launch({args:['--no-proxy-server','--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1','--mute-audio']});const OUT=process.env.OUT||'/tmp/mf-qa/';
const open=async(c,er)=>{const p=await c.newPage();p.on('pageerror',e=>er.push(e.message));await p.goto(base+'?lite&nointro&dev=1');await p.waitForFunction(()=>typeof showTitle=='function'&&document.querySelector('.ttl'),null,{timeout:60000});await p.waitForTimeout(900);await p.evaluate(()=>document.querySelectorAll('#nmd').forEach(x=>x.remove()));return p};
for(const [w,h] of [[1280,720],[375,667]])for(const [name,wait,act,want] of [
 ['倒れた瞬間',300,'die','result'],['倒れた画面',2500,'die','result'],['変身中に倒れた',2500,'dietf','result'],['戦闘の途中',300,'none','battle'],['勝った直後',300,'kill','win'],['変身中に勝った直後',300,'tfkill','win']]){
 const er=[],c=await b.newContext({viewport:{width:w,height:h},serviceWorkers:'block',locale:'ja-JP'});await c.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1')?r.continue():r.abort());let p=await open(c,er);
 await p.evaluate(tf=>{SV.name='A';SV.tutDone=1;SV.ch=Object.keys(CH);SV.hist=[];save();G=null;S.ch=tf?'slime':'war';start();G.floor=23;G.lv=20;G.hp=maxHP();G.opts=null;floor();choose(G.opts.findIndex(o=>o.k=='x'))},/tf/.test(act));
 await p.waitForFunction(()=>B&&!B.over&&!B.lock&&mode=='battle',null,{timeout:30000});
 await p.evaluate(a=>{const end=()=>{G.hp=0;clearInterval(IV);G.kill={e:B.e.n,em:B.e.e,c:'テスト',cd:null,dmg:7};B.over=1;bt();setTimeout(playerDown,800)};if(a=='die'||a=='dietf')end();if(a=='tfkill')tfStart(4);if(a=='kill'||a=='tfkill'){B.e.hp=0;defeatFx()}},act);await p.waitForTimeout(wait);
 const en=await p.evaluate(()=>{flushAll();return B.e.n});await p.close();p=await open(c,er);
 await p.evaluate(()=>document.querySelector('[data-title-action=continue]')?.click());await p.waitForTimeout(2500);
 const z=await p.evaluate(()=>({mode,tf:!!G.tf,hp:G.hp,run:hasRun(),hist:(SV.hist||[]).length,t:document.querySelector('#app').innerText}));await p.screenshot({path:`${OUT}fr_${w}_${act}_${wait}.jpg`,type:'jpeg',quality:60});
 const ok=(want=='result'?z.mode=='result'&&!z.run&&z.hist==1&&z.t.includes('力尽きた')&&z.t.includes(en.replace(/【.*?】/g,'')):(want=='win'?/none|victory/.test(z.mode)&&z.t!=null:z.mode==want)&&!z.tf&&z.hp>0&&z.run&&!z.hist)&&!er.length;if(!ok)ng++;
 console.log(ok?'ok':'NG',w+'x'+h,name,z.mode,'HP'+z.hp,'続き'+z.run,'履歴'+z.hist,er[0]||'');
 if(ok&&want=='result'){await p.close();p=await open(c,er);const q=await p.evaluate(()=>[hasRun(),(SV.hist||[]).length]);if(q[0]||q[1]!=1){ng++;console.log('NG もう一度開いた',q)}}
 await c.close()}
{const c=await b.newContext({serviceWorkers:'block',locale:'ja-JP'});await c.route('**/*',r=>{const u=r.request().url();if(!u.startsWith('http://127.0.0.1'))return r.abort();if(/config\.js/.test(u))return r.fetch().then(async x=>r.fulfill({response:x,body:await x.text()+"\nwindow.EDITION='trial';"}));return r.continue()});const p=await open(c,[]);
 const odd=await p.evaluate(()=>{G=null;S.ch='war';start();return PCD().filter(k=>SPC[k]||CARDS[k].nr||CARDS[k].bsp||CARDS[k].sp||(CARDS[k].tier||1)>=99)});if(odd.length)ng++;console.log(odd.length?'NG':'ok','体験版に出るはずのないカード',odd.length);
 const d=await p.evaluate(()=>cdesc(mk('dn1')).join());if(!/2行動/.test(d))ng++;console.log(/2行動/.test(d)?'ok':'NG',d);await c.close()}
console.log(ng?'NG '+ng:'all ok');await b.close();
