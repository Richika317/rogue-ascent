const {app,session}=require('electron')
const assert=require('node:assert/strict')
app.setPath('userData',process.env.QA_PROFILE)
app.whenReady().then(()=>session.defaultSession.webRequest.onBeforeRequest({urls:['https://*/*','http://*/*']},(_,cb)=>cb({cancel:true})))
app.on('browser-window-created',(_,win)=>win.webContents.once('did-finish-load',async()=>{
 try{
 const run=code=>win.webContents.executeJavaScript(code)
 const phase=process.env.QA_PHASE
 const v=await run('GVER')
 assert.equal(v,'v1016')
 if(phase==='save')await run("localStorage.setItem('mf-opening','off');localStorage.hyakusou=JSON.stringify({name:'AppQA',share:false,tutDone:1});S.ch='noct';S.d=0;start();G.hp=23;persist()")
 const hp=await run("JSON.parse(localStorage.hyakusou_run).hp")
 assert.equal(hp,23)
 if(phase==='resume')assert.equal(await run("resume();G.hp"),23)
 console.log('ELECTRON',phase,v,hp)
 await session.defaultSession.flushStorageData()
 app.quit()
 }catch(e){console.error(e);app.exit(1)}
}))
require('./electron/main.js')
setTimeout(()=>app.exit(1),45000)
