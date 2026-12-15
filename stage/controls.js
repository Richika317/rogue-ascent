if(!location.search.includes('export')){
 const nav=document.querySelector('nav'),foot=document.querySelector('footer')
 const player=document.createElement('video')
 player.playsInline=true
 player.volume=localStorage.getItem('hs_mute')==='1'?0:.55
 let active='',frame,hero=0
 const duration={opening:30,intro:10,promo:7}
 function menu(){
 nav.innerHTML=[L('オープニング','Opening','开场','오프닝'),L('アストラル紹介','Meet Astral','角色介绍','아스트랄 소개'),L('予告編','Trailer','预告','예고편')].map((s,i)=>'<button data-mode="'+Object.keys(duration)[i]+'">▶ '+s+'</button>').join('')+
 '<select aria-label="Language">'+['日本語','English','简体中文','한국어'].map((a,i)=>'<option '+(lang===i?'selected':'')+'>'+a+'</option>').join('')+'</select>'
 foot.innerHTML=names().map((n,i)=>'<button data-id="'+i+'">'+n+'</button>').join('')+'<label>♫ <input type=range min=0 max=1 step=.01 value="'+player.volume+'" aria-label="Volume"></label><a href="../?nointro">'+L('タイトルへ','Title','标题','타이틀')+'</a>'
 foot.querySelector('input').oninput=e=>player.volume=+e.target.value
 nav.querySelector('select').onchange=e=>{lang=e.target.selectedIndex;localStorage.setItem('mf-locale',languages[lang]);menu();if(!active)draw('hero',1,hero)}
 }
 function select(){
  updateHint()
  document.querySelectorAll('button').forEach(b=>b.classList.toggle('active',active?b.dataset.mode===active:Number(b.dataset.id)===hero))
 }
 function showHero(i){
  cancelAnimationFrame(frame);player.pause();player.removeAttribute("src");player.load();active='';hero=i;select()
  const start=performance.now()
  function tick(now){const t=(now-start)/1000;draw('hero',t,i);if(t<1.2)frame=requestAnimationFrame(tick)}
  frame=requestAnimationFrame(tick)
 }
 player.onended=()=>showHero(0)
 const hint=document.createElement('small')
 canvas.after(hint)
 function updateHint(){hint.textContent=active?L('3回タップでスキップ','Tap 3 times to skip','连点3次跳过','세 번 탭하여 건너뛰기'):''}
 const taps=[]
 canvas.style.touchAction='manipulation'
 canvas.onclick=()=>{
  if(!active)return
  const now=performance.now();taps.push(now)
  if(taps.length>=3&&now-taps[taps.length-3]<1000)showHero(0)
 }
 nav.onclick=e=>{
  const mode=e.target.dataset.mode
  if(!mode)return
  cancelAnimationFrame(frame);active=mode;taps.length=0;select()
  player.src=mode+'.mp4?v=929'

  player.play().catch(()=>{if(active===mode&&player.error)showHero(0)})
  let last=-1
  function tick(now){
    const t=player.currentTime
    if(t>=duration[mode])return showHero(0)
    if(t-last>=.04){if(player.readyState>=2)ctx.drawImage(player,0,0,960,540);last=t}
    frame=requestAnimationFrame(tick)
  }
  frame=requestAnimationFrame(tick)
 }
 foot.onclick=e=>{if(e.target.hasAttribute('data-id'))showHero(+e.target.dataset.id)}
 ready.then(()=>{menu();select()})
}
