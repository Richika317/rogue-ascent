// Guards against two phone-only surprises: stray taps after a skipped scene,
// and an audio context that the OS silenced while the game was in the background.
;(()=>{
 const now=()=>performance.now()

 // ---- Stray taps -------------------------------------------------------
 // After a skip, ignore touches until the player stops hammering the screen.
 const QUIET=170,LIMIT=800
 const taps=[]
 let until=0,limit=0
 function tapGuard(ms=320){
  ms=Math.min(ms,320)
  if(window.__fsim||window.AI?.on)return
  const t=now()
  if(t>=until)limit=t+LIMIT
  until=Math.max(until,Math.min(limit,t+ms))
 }
 // Three taps in 0.42 s is hammering; skip, next, card at a normal pace is not.
 const hammering=()=>taps.length>=3&&taps[taps.length-1]-taps[taps.length-3]<420&&now()-taps[taps.length-1]<400
 // An "up" only disappears together with its own "down", so long presses never stick.
 const pair={pointerup:'pointerdown',mouseup:'mousedown',touchend:'touchstart'},held={}
 // 設定で切れる（SV.tg===0）。タイトル画面ではいつも有効
 const off=()=>typeof SV!=='undefined'&&SV&&SV.tg===0&&mode!=='title'
 function swallow(e){
  if(!e.isTrusted)return
  if(off()){until=0;return}
  const t=now(),down=pair[e.type],press=e.type==='pointerdown'
  if(press){taps.push(t);if(taps.length>6)taps.shift()}
  if(down){if(!held[down])return;held[down]=false}
  else if(e.type!=='click')held[e.type]=t<until
  if(!down&&t>=until)return
  if(press)until=Math.max(until,Math.min(limit,t+QUIET))
  e.stopImmediatePropagation()
  if(e.cancelable&&e.type!=='touchstart')e.preventDefault()
 }
 for(const k of ['pointerdown','mousedown','touchstart','pointerup','mouseup','touchend','click'])
  window.addEventListener(k,swallow,{capture:true,passive:false})
 window.tapGuard=tapGuard
 window.tapGuarded=()=>!off()&&now()<until
 // A scene that arrives in the middle of a burst of taps gets the same pause.
 const change=setMode
 setMode=function(next){
  const moved=mode!==next
  const r=change.apply(this,arguments)
  if(moved&&hammering())tapGuard()
  return r
 }

 // ---- Sound after returning -------------------------------------------
 // iOS parks the context as "interrupted", and it can stay silent even when it
 // later claims to be running. Compare its clock with real time to find out.
 let left=null,broken=false
 const leave=()=>{if(AC&&!left)left={ctx:AC,audio:AC.currentTime,wall:Date.now(),state:AC.state}}
 const watch=ctx=>{
  if(!ctx||ctx._watched)return
  ctx._watched=1
  ctx.addEventListener?.('statechange',()=>{if(ctx===AC&&ctx.state==='interrupted')broken=true})
 }
 function back(){
  watch(AC)
  if(!left)return
  const away=(Date.now()-left.wall)/1000,heard=AC?AC.currentTime-left.audio:0
  if(AC===left.ctx&&left.state==='running'&&away>1&&heard<away*.6)broken=true
  if(AC?.state==='interrupted')broken=true
  left=null
  try{if(AC&&AC.state!=='running'&&AC.state!=='closed')AC.resume()?.catch?.(()=>{})}catch{}
 }
 // Browsers only let a new context start from a real touch.
 function revive(){
  watch(AC)
  if(!broken||window.__fsim)return
  broken=false
  const old=AC
  try{ciBgmStop(0)}catch{}
  for(const s of [FS,AMB?.s]){if(s){s.onended=null;try{s.stop()}catch{}}}
  FS=null;FK=null;FGN=null;AMB=null;AC=null
  try{old?.close?.()?.catch?.(()=>{})}catch{}
  ac();watch(AC)
  if(!document.getElementById('ci'))syncBGM()
 }
 document.addEventListener('visibilitychange',()=>document.hidden?leave():back())
 window.addEventListener('pagehide',leave)
 window.addEventListener('pageshow',back)
 window.addEventListener('focus',back)
 for(const k of ['touchend','click','keydown'])
  window.addEventListener(k,e=>{if(e.isTrusted)revive()},{capture:true,passive:true})
 window.SoundReturn={leave,back,revive,state:()=>({broken,away:!!left})}

 // ---- Screen size after returning -------------------------------------
 // iOS can report a stale size while the app comes back, and may not send a
 // resize afterwards, leaving the stage too tall or narrow. Fit again whenever
 // the real size or the safe area differs from the one last fitted.
 const sizeKey=()=>{
  try{
   const p=document.getElementById('arprobe'),s=p&&getComputedStyle(p)
   return [RAWW(),RAWH(),s?.paddingTop,s?.paddingRight,s?.paddingBottom,s?.paddingLeft].join()
  }catch{return ''}
 }
 let fitted=''
 // Remember the size every fit was made for (the resize listener keeps the
 // original function, so it is recorded separately).
 const fit=AR_APPLY
 AR_APPLY=function(){fitted=sizeKey();return fit.apply(this,arguments)}
 addEventListener('resize',()=>{fitted=sizeKey()})
 const refit=()=>{
  if(window.__fsim||document.hidden)return
  if(sizeKey()!==fitted)AR_APPLY()
 }
 const refitSoon=()=>{for(const ms of [0,300,900,2000])setTimeout(refit,ms)}
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refitSoon()})
 window.addEventListener('pageshow',refitSoon)
 window.addEventListener('focus',refitSoon)
 window.visualViewport?.addEventListener('resize',refitSoon)
 setInterval(refit,1000)
 window.ScreenReturn={refit,key:sizeKey}
})()
