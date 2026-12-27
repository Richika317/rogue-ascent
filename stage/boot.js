// Start in parallel with asset loading. The title waits for the movie or a skip.
// 遊んでいる間は「見た」の時刻を新しくし続ける。長く遊んだあとに読み直しが入っても、途中でムービーを流さない
const OPENING_SEEN='mf-opening-seen'
{const keep=()=>{try{if(sessionStorage.getItem(OPENING_SEEN))sessionStorage.setItem(OPENING_SEEN,Date.now())}catch{}}
 setInterval(()=>{if(!document.hidden)keep()},60000)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)keep()})}
window.playOpening=function(preview=false){
 const args=new URLSearchParams(location.search)
 // Normal launches play by default. Only the dedicated preference or explicit debug/skip flags bypass it;
 // manually requested previews remain available even when startup playback is off.
 if(!preview&&(window.Stage?.openingEnabled?.()===false||args.has('classic')||args.has('effects')||args.has('nointro')||window.__fsim))return Promise.resolve()
 // ほかの端末のセーブを読み込んだとき・更新したとき・端末がページを読み直したときは、タイトルのあとに
 // もう一度読み込みが入る。同じ起動の中（30分以内）ならムービーは繰り返さない
 const SEEN=OPENING_SEEN
 if(!preview&&!args.has('opening'))try{if(Date.now()-(+sessionStorage.getItem(SEEN)||0)<18e5)return Promise.resolve()}catch{}
 return new Promise(resolve=>{
  const panel=document.createElement('div'),clip=document.createElement('video')
  panel.id='mfFilm';panel.classList.add('openingFit')
  const lang=document.documentElement.lang
  const tip=document.createElement('span')
  tip.textContent=({ja:'タップでスキップ',zh:'点击跳过',ko:'탭하여 건너뛰기'})[lang]||'Tap to skip'
  const speaker=document.createElement('button')
  speaker.setAttribute('aria-label','Sound')
  clip.playsInline=true;clip.preload='auto';clip.muted=!!mute;clip.defaultMuted=clip.muted/* v1020: 音は最初からオン（自動再生で音が拒否されたら無音で流し、最初のタップで音を出す） */
  const retry=document.createElement('button')
  retry.className='openingRetry';retry.hidden=true
  const retryLabels={ja:['▶ オープニングを再生','映像を再生できません — タイトルへ'],zh:['▶ 播放开场','无法播放影片 — 返回标题'],ko:['▶ 오프닝 재생','영상을 재생할 수 없습니다 — 타이틀로']}
  const labels=retryLabels[lang]||['▶ Play opening','Unable to play the movie — Go to title']
  let mediaFailed=false
  function promptRetry(failed=false){if(ended)return;mediaFailed=failed;retry.textContent=labels[failed?1:0];retry.hidden=false}
  retry.onclick=ev=>{ev.stopPropagation();if(mediaFailed)return stop();resumeVideo()}
  clip.volume=Math.min(1,typeof VOL!=='undefined'?VOL.bgm:.5)
  panel.append(clip,speaker,tip,retry);document.body.append(panel)
  // Two separately composed masters. Resizing or rotating preserves playback time.
  let portrait=panel.clientHeight>panel.clientWidth,frame,sourceGeneration=0,pendingSeek=null
  function assignSource(){
   /* v1024: ユーザー作の新しいタイトルムービー（1280×720・約57秒、圧縮せずそのまま）。縦画面も同じ映像を縮めて流す */
   panel.dataset.orientation='landscape'
   clip.src='stage/opening.mp4?v=1024'
   sourceGeneration++
  }
  assignSource()
  const focus=()=>{
   if(!panel.isConnected||ended)return
   panel.classList.toggle('logoFrame',false)
   if(!clip.paused)frame=requestAnimationFrame(focus)
  }
  const resumeVideo=()=>{
   const gen=sourceGeneration
   clip.play().catch(()=>{
    if(ended||gen!==sourceGeneration)return
    clip.muted=true;icon();clip.play().catch(()=>{if(!ended&&gen===sourceGeneration)promptRetry(!!clip.error)})
   })
  }
  const orient=()=>{
   if(ended||!panel.isConnected)return
   return /* v1024: 縦横とも同じ映像なので切り替えない */
   pendingSeek=pendingSeek??clip.currentTime
   clip.pause();portrait=next;assignSource();clip.load()
  }
  clip.addEventListener('loadedmetadata',()=>{
   if(ended||pendingSeek===null)return
   const at=pendingSeek;pendingSeek=null
   clip.currentTime=Math.min(at,Math.max(0,clip.duration-.1))
   resumeVideo()
  })
  clip.addEventListener('playing',()=>{retry.hidden=true;mediaFailed=false;clearTimeout(deadline);deadline=setTimeout(stop,70000);cancelAnimationFrame(frame);focus()})
  clip.addEventListener('timeupdate',()=>panel.classList.toggle('logoFrame',false))
  window.addEventListener('resize',orient)
  const teardown=()=>{window.removeEventListener('resize',orient);cancelAnimationFrame(frame)}
  let ended=false
  const seen=()=>{if(!preview)try{sessionStorage.setItem(SEEN,Date.now())}catch{}}
  const stop=()=>{
   if(ended)return
   seen()
   ended=true;teardown();clearTimeout(deadline);clip.pause();clip.removeAttribute('src');clip.load()
   panel.remove();resolve()
  }
  let deadline=setTimeout(stop,70000)
  clip.onerror=()=>promptRetry(true)
 if(preview){
  const back=document.createElement('button')
  back.className='previewBack';back.textContent=Stage.t('戻る')
  back.onclick=ev=>{ev.stopPropagation();stop()}
  panel.append(back)
 }
 clip.onended=()=>{
  if(preview)return stop()
  if(ended)return
  seen()
  ended=true
  teardown();clearTimeout(deadline)
  speaker.remove();tip.remove();retry.remove()
  /* v1024: ムービーは白で終わるので、白の上に「メニー・フェイツ」のロゴをふわっと出し、
     そのロゴがタイトル画面のロゴの位置へ移りながら白が消えてタイトルにつながる（ユーザーの指示） */
  const white=document.createElement('div');white.className='endWhite'
  const lg=new Image();lg.className='endLogo';lg.alt='';lg.src='images/ui/title_logo.png?v=1001'
  panel.append(white,lg)
  const go=()=>{if(panel.dataset.landed)return;panel.dataset.landed='1';resolve();setTimeout(()=>panel.remove(),8000)}
  const show=()=>{lg.animate([{opacity:0,transform:'scale(.94)',filter:'blur(6px)'},{opacity:1,transform:'scale(1)',filter:'blur(0)'}],{duration:1300,easing:'cubic-bezier(.2,.7,.2,1)',fill:'forwards'});setTimeout(go,2100)}
  lg.decode().then(show,show)
  setTimeout(go,4500)
 }
  const icon=()=>speaker.textContent=clip.muted?'🔇':'🔊'
  icon()
  let userMuted=!!mute
  speaker.onclick=ev=>{ev.stopPropagation();clip.muted=!clip.muted;userMuted=clip.muted;icon();resumeVideo()}
  panel.onclick=()=>{
   stop();window.tapGuard?.() // 1回のタップで飛ばす（ユーザーの指示）。音は右上のボタンで出せる
  }
  resumeVideo()
 })
}
function landLogo(title,logo,panel){
 const art=logo.closest('.tlogoFrame')||logo
 const hide=art.style.visibility
 art.style.visibility='hidden'
 const release=()=>{panel.remove();art.style.visibility=hide}
 const end=panel.querySelector('.endLogo')
 if(end){
  /* v1025: 白の上のロゴがタイトルのロゴの位置へ動き、ぴったり重なってから白が消える（ユーザーの指示） */
  const fallback2=setTimeout(release,5000)
  const sway=art.style.animation;art.style.animation='none'
  requestAnimationFrame(()=>{
   if(!logo.isConnected||!panel.isConnected){art.style.animation=sway;return release()}
   const a=end.getBoundingClientRect(),box=logo.getBoundingClientRect()
   const ratio=end.naturalWidth/end.naturalHeight||3
   const dx=box.left+box.width/2-(a.left+a.width/2),dy=box.top+box.height/2-(a.top+a.height/2)
   const sc=a.width?Math.min(box.width,box.height*ratio)/a.width:1
   end.getAnimations().forEach(x=>x.cancel())
   end.style.opacity='1'
   const t=end.animate([{transform:'translate(0,0) scale(1)'},{transform:'translate('+dx+'px,'+dy+'px) scale('+sc+')'}],{delay:200,duration:1100,fill:'forwards',easing:'cubic-bezier(.4,0,.2,1)'})
   t.onfinish=()=>{
    if(!panel.isConnected)return
    art.style.visibility=hide
    panel.style.background='transparent'
    const v=panel.querySelector('video');if(v)v.style.visibility='hidden'
    panel.animate([{opacity:1},{opacity:0}],{delay:250,duration:900,easing:'ease-in-out',fill:'forwards'}).onfinish=()=>{clearTimeout(fallback2);art.style.animation=sway;release()}
   }
  })
  return
 }
 const fallback=setTimeout(release,2400)
 const clone=logo.cloneNode()
 clone.className='landingLogo'
 clone.alt=''
 clone.style.cssText='position:absolute;visibility:hidden'
 panel.appendChild(clone)
 Promise.all([clone.decode(),logo.decode()]).then(()=>requestAnimationFrame(()=>{
  if(!logo.isConnected||!panel.isConnected)return release()
  // Match the contained frame and exact final logo position of the selected master.
  const vertical=panel.dataset.orientation==='portrait'
  const k=Math.min(panel.clientWidth/(vertical?540:960),panel.clientHeight/(vertical?960:540))
  const ratio=clone.naturalWidth/clone.naturalHeight
  const h=(vertical?500/ratio:Math.min(345,854/ratio))*k
  const center=panel.clientHeight/2-(vertical?10:11)*k
  Object.assign(clone.style,{visibility:'visible',left:'50%',top:center+'px',width:h*ratio+'px',height:h+'px',maxWidth:'none',translate:'-50% -50%'})
  const box=logo.getBoundingClientRect()
  const dx=box.left+box.width/2-panel.clientWidth/2,dy=box.top+box.height/2-center
  const scale=Math.min(box.width/ratio,box.height)/h
  panel.style.background='transparent'
  panel.querySelector('video').animate([{opacity:1},{opacity:0}],{duration:260,fill:'forwards'})
  const menu=title.querySelector('.panel')
  menu?.animate([{opacity:0,translate:'0 24px'},{opacity:1,translate:'0 0'}],{duration:560,delay:420,fill:'backwards',easing:'ease-out'})
  const travel=clone.animate([{transform:'none'},{transform:'translate('+dx+'px,'+dy+'px) scale('+scale+')'}],{delay:200,duration:730,fill:'forwards',easing:'cubic-bezier(.24,.73,.21,1)'})
  travel.onfinish=()=>{clearTimeout(fallback);release()}
  const width=innerWidth,height=innerHeight
  const resized=()=>{if(innerWidth!==width||innerHeight!==height)release()}
  window.addEventListener('resize',resized)
  setTimeout(()=>window.removeEventListener('resize',resized),1100)
 })).catch(release)
}
window.titleGlow=function(){
 const panel=document.querySelector('#mfFilm[data-landed]')
 if(!window.Stage?.enabled()){panel?.remove();return}
 const title=document.querySelector('.ttl[data-bg=title]')
 if(!title||title.querySelector('.mfDust'))return
 const dust=document.createElement('div');dust.className='mfDust';dust.setAttribute('aria-hidden','true')
 for(let i=0;i<(Stage.lite?13:31);i++){
  const p=document.createElement('i')
  p.style.cssText='left:'+(i*37%100)+'%;animation-delay:-'+(i*7.57%16)+'s;animation-duration:'+(9+i%8)+'s;width:'+(2+i%4)+'px'
  dust.append(p)
 }
 title.prepend(dust)
 const logo=title.querySelector('.tlogo')
 if(logo){
  if(panel)landLogo(title,logo,panel)
  const shine=document.createElement('span');shine.className='mfShine';logo.after(shine)
  function align(){
   if(!logo.isConnected)return
   shine.style.cssText='width:'+logo.offsetWidth+'px;height:'+logo.offsetHeight+'px;left:'+logo.offsetLeft+'px;top:'+logo.offsetTop+'px'
  }
  const ro=new ResizeObserver(()=>{if(!logo.isConnected)return ro.disconnect();align()})
  ro.observe(logo);align()
 }
}
