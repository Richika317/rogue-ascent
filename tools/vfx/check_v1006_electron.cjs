// Isolated Electron smoke test: no network beyond the packaged app:// origin.
const {app,session}=require('electron');
const fs=require('node:fs');
const path=require('node:path');
app.commandLine.appendSwitch('disable-gpu');
app.whenReady().then(()=>session.defaultSession.webRequest.onBeforeRequest({urls:['http://*/*','https://*/*']},(_d,cb)=>cb({cancel:true})));
const out=path.resolve(__dirname,'../../docs/verification/v1006');
const deadline=setTimeout(()=>{console.error('Electron test timed out');app.exit(1)},65000);
app.on('browser-window-created',(_event,win)=>{
 win.webContents.once('did-finish-load',async()=>{
  try{
   const start=Date.now();let result;
   do{
    result=await win.webContents.executeJavaScript(`(()=>{const p=document.querySelector('#mfFilm'),v=p?.querySelector('video');return {orientation:p?.dataset.orientation,src:v?.currentSrc,time:v?.currentTime,width:v?.videoWidth,height:v?.videoHeight,error:v?.error?.message,fit:v&&getComputedStyle(v).objectFit}})()`);
    if(result.time>.35)break;
    await new Promise(r=>setTimeout(r,250));
   }while(Date.now()-start<35000)
   if(!(result.time>.35&&result.orientation==='landscape'&&result.width===960&&result.height===540&&result.fit==='contain'))throw Error(JSON.stringify(result));
   const range=await win.webContents.executeJavaScript(`(async()=>{const r=await fetch('stage/opening.mp4',{headers:{Range:'bytes=0-15'}});return [r.status,r.headers.get('content-range'),(await r.arrayBuffer()).byteLength]})()`);
   if(range[0]!==206||range[2]!==16)throw Error('bad video range '+JSON.stringify(range));
   fs.writeFileSync(path.join(out,'electron-opening.jpg'),(await win.webContents.capturePage()).toJPEG(90));
   fs.writeFileSync(path.join(out,'electron-check.json'),JSON.stringify({result,range},null,2));
   console.log('PASS: packaged Electron app:// native video playback and range request',result,range);
   clearTimeout(deadline);app.exit(0);
  }catch(e){console.error(e);clearTimeout(deadline);app.exit(1)}
 });
});
require('../../app/electron/main.js');
