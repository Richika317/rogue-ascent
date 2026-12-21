// Verify persistent startup preference in the packaged Electron app.
const {app,session}=require('electron');
const fs=require('node:fs');const path=require('node:path');
app.commandLine.appendSwitch('disable-gpu');
app.whenReady().then(()=>session.defaultSession.webRequest.onBeforeRequest({urls:['http://*/*','https://*/*']},(_d,cb)=>cb({cancel:true})));
const out=path.resolve(__dirname,'../../docs/verification/v1007');
const deadline=setTimeout(()=>app.exit(1),120000);
app.on('browser-window-created',(_event,win)=>{
 win.webContents.once('did-finish-load',async()=>{
  const run=s=>win.webContents.executeJavaScript(s);
  async function wait(s){for(let i=0;i<160;i++){if(await run(s))return;await new Promise(r=>setTimeout(r,250))}throw Error('wait timeout: '+s)}
  const play=()=>wait("document.querySelector('#mfFilm video')?.currentTime>.35");
  const title=()=>wait("!!document.querySelector('.ttl')&&!document.querySelector('#mfFilm')");
  const skip=()=>run("(()=>{const p=document.querySelector('#mfFilm');p.click();p.click();p.click()})()");
  const reload=()=>new Promise(resolve=>{win.webContents.once('did-finish-load',resolve);win.reload()});
  try{
   await play();await skip();await title();
   await run("settings()");
   if(!await run("document.querySelector('#openingPref').checked"))throw Error('not default on');
   await run("document.querySelector('#openingPref').click()");
   if(await run("localStorage.getItem('mf-opening')")!=='off')throw Error('not saved');
   await reload();await title();await run("settings()");
   if(await run("document.querySelector('#openingPref').checked"))throw Error('not persistent');
   await run("document.querySelector('#openingPref').click()");
   await reload();await play();
   fs.writeFileSync(path.join(out,'electron-check.json'),JSON.stringify({default:'played',off:'skipped',persisted:true,on_again:'played'},null,2));
   console.log('PASS: Electron default, OFF persistence, ON after reload');
   clearTimeout(deadline);app.exit(0);
  }catch(e){console.error(e);clearTimeout(deadline);app.exit(1)}
 });
});
require('../../app/electron/main.js');
