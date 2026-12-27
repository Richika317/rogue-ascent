// マルチの戦闘で、演出の画像（1枚で最大約35MB）が同時に何枚ぶん開かれるか。スマホの大きさ・4人・カードを使い続ける。勝手に入口へ戻る・読み直しがないかも見る
// 使い方：LITE=1（スマホの軽い設定）SEC=60 node multi-mem.mjs
const pw=await import(process.env.PW||'playwright').then(m=>m.default||m),LITE=process.env.LITE!='0',SEC=+process.env.SEC||60;
const b=await pw.chromium.launch({args:['--no-proxy-server','--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1']}),c=await b.newContext({viewport:LITE?{width:375,height:667}:{width:1280,height:720},isMobile:LITE,hasTouch:LITE,serviceWorkers:'block',locale:'ja'});
await c.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1')?r.continue():r.abort());
await c.addInitScript(()=>{const L=window.__films=[];window.__peak=0;const d=HTMLImageElement.prototype.decode;HTMLImageElement.prototype.decode=function(){if(/vfx\//.test(this.src))L.push([new WeakRef(this),this.src]);return d.call(this)}});
const p=await c.newPage();let bad=0,loads=0;p.on('pageerror',e=>{bad++;console.log('エラー',e.message)});p.on('load',()=>loads++);p.on('crash',()=>{bad++;console.log('NG ページが落ちた')});
await p.goto('http://127.0.0.1:8078/?nointro&dev=1'+(LITE?'&lite':''));await p.waitForTimeout(2500);
await p.evaluate(()=>{document.getElementById('nmd')?.remove();const B=MULTI.BAL;B.pre=0;B.hpk=B.hpk.map(r=>r.map(x=>x*200));B.atk=B.atk.map(r=>r.map(x=>x*.02));MULTI.open();MULTI.ch('mage');MULTI.make();for(let i=0;i<3;i++)MULTI.bot();MULTI.go()});await p.waitForTimeout(5000);
const cdp=await c.newCDPSession(p);let peakN=0,peakMB=0,t0=Date.now(),plays=0;
while(Date.now()-t0<SEC*1000){plays+=await p.evaluate(()=>{const e=[...document.querySelectorAll('#mlt .mcards .mc:not(.off) .card2')];if(!e.length)return 0;const x=e[Math.random()*e.length|0];(x.onclick?x:x.closest('[onclick]')||x.querySelector('[onclick]')||x).click();return 1});await p.waitForTimeout(250);
 if(Math.random()<.2)await cdp.send('HeapProfiler.collectGarbage');
 const r=await p.evaluate(()=>{const s=new Map;for(const[w,u]of __films){const i=w.deref();if(i&&i.naturalWidth)s.set(i,i.naturalWidth*i.naturalHeight*4/1e6)}return[s.size,[...s.values()].reduce((a,b)=>a+b,0),!!document.querySelector('#mlt .mtop'),__films.length]});
 if(r[2]){bad++;console.log('NG 入口へ戻った',plays,'枚目');break}if(r[1]>peakMB){peakMB=r[1];peakN=r[0]}}
if(loads>1){bad++;console.log('NG 読み直された',loads)}
console.log((LITE?'スマホ':'PC')+` ${plays}枚使用　演出の画像 最大${peakN}枚 ${Math.round(peakMB)}MB　`+(bad?'NG '+bad:'ok'));await b.close();process.exit(bad?1:0)
