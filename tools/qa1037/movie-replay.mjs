// 途中でタイトルムービーが流れないか：①マルチ中は更新のお知らせを出さない・出たら元に戻る・更新しても開発モードのまま ②31分遊んだあとの読み直しでムービーなし、離れて31分たてば流れる
const pw=await import(process.env.PW||'playwright').then(m=>m.default||m),U='http://127.0.0.1:8078/';const b=await pw.chromium.launch({args:['--no-proxy-server','--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1']});let bad=0;const ok=(n,v)=>{if(!v)bad++;console.log(v?'ok':'NG',n)};
const ctx=async(w,h)=>{const c=await b.newContext({viewport:{width:w,height:h},serviceWorkers:'block',locale:'ja'});await c.route('**/*',r=>{const u=r.request().url();return!u.startsWith(U)?r.abort():u.includes('index.html?_=')?r.fulfill({body:"const GVER='v9999'"}):r.continue()});return c};
for(const [w,h] of [[1280,720],[667,375],[375,667]]){const c=await ctx(w,h),p=await c.newPage(),z=w+'x'+h;p.on('pageerror',e=>ok('エラー '+e.message,0));await p.goto(U+'?nointro&dev=1');await p.waitForTimeout(3500);
 const vis=()=>p.evaluate(()=>{const d=document.getElementById('nvbar');return!!d&&getComputedStyle(d).display!='none'});
 await p.evaluate(()=>{document.getElementById('nmd')?.remove();dbg();nvCheck()});await p.waitForTimeout(1500);ok(z+' デバッグ画面ではお知らせが出る',await vis());
 await p.evaluate(()=>{MULTI.BAL.pre=0;MULTI.open();MULTI.make();MULTI.go()});await p.waitForTimeout(1500);ok(z+' マルチ中は出ない',!await vis());
 await p.evaluate(()=>MULTI.close());await p.waitForTimeout(1000);ok(z+' 閉じるとまた出る',await vis());
 await p.evaluate(()=>document.getElementById('nvgo').click());await p.waitForTimeout(3500);ok(z+' 更新しても開発モードのまま',/v=v9999/.test(p.url())&&/dev=1/.test(p.url())&&await p.evaluate(()=>window.MF_DEV===true));await c.close()}
{const c=await ctx(1280,720),p=await c.newPage();await p.addInitScript(()=>{const si=window.setInterval;window.__min=[];window.setInterval=(f,t,...a)=>{if(t==60000)window.__min.push(f);return si(f,t,...a)};const n=Date.now.bind(Date);Date.now=()=>n()+(+sessionStorage.getItem('__off')||0)});const film=()=>p.evaluate(()=>!!document.getElementById('mfFilm')),add=m=>p.evaluate(m=>sessionStorage.setItem('__off',(+sessionStorage.getItem('__off')||0)+m*60000),m);
 await p.goto(U+'?dev=1');await p.waitForTimeout(1200);ok('最初の起動では流れる',await film());await p.evaluate(()=>document.getElementById('mfFilm')?.click());await p.waitForTimeout(500);
 for(let i=0;i<31;i++){await add(1);await p.evaluate(()=>window.__min.forEach(f=>{try{f()}catch(e){}}))}await p.reload();await p.waitForTimeout(1200);ok('31分遊んだあとの読み直しでは流れない',!await film());
 /* 端末がページを捨てて31分後に読み直した場合（捨てられるときは何も動かない） */await p.addInitScript(()=>sessionStorage.setItem('mf-opening-seen',Date.now()-31*60000));await p.reload();await p.waitForTimeout(1200);ok('31分離れたあとは今までどおり流れる',await film());await c.close()}
await b.close();console.log(bad?'NG '+bad:'全部ok');process.exit(bad?1:0)
