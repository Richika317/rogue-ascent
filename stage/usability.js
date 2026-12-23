// Screen-space controls and feedback that remain independent of the combat clock.
window.MFUI=(()=>{
 const pickText=(ja,en,zh,ko)=>({en,zh,ko}[document.documentElement.lang]||ja)
 const find=s=>document.querySelector(s)
 const wall=(fn,ms)=>(window.__RST||setTimeout)(fn,ms)
 let shopView
 function resize(left,top,width,height){
  const o=find('#st')
  // 引き伸ばしOFFで余白があるときも、ゲームの画面の内側に合わせる（外側は切れて見えない）
  if(o)Object.assign(o.style,{width:STG.w*STG.sx+'px',height:STG.h*STG.sy+'px',left:'0px',top:'0px',transformOrigin:'0 0',transform:'scale('+1/STG.sx+','+1/STG.sy+')'})
  const store=find('#app .shopwrap')
  if(store&&shopView&&G?.shop===shopView[0]&&store.classList.contains('v2')!==document.documentElement.classList.contains('vport')){
   renderStore(...shopView)
  }
 }
 function buzz(){
  try{if(localStorage.getItem('mf-haptics')==='on'&&!window.__fsim)navigator.vibrate?.(16)}catch{}
 }
 function settings(o){
  const get=s=>o.querySelector(s)
  const title=get('h2'),close=o.firstElementChild,end=get('.stcl'),nav=document.createElement('nav')
  const groups=[
   pickText('戦闘','Battle','战斗','전투'),pickText('操作','Input','操作','조작'),
   pickText('画面','Display','显示','화면'),pickText('音声','Audio','声音','소리'),pickText('その他','More','其他','기타')
  ].map(name=>{
   const group=document.createElement('section'),head=document.createElement('h3'),link=document.createElement('button')
   head.textContent=link.textContent=name
   link.onclick=()=>o.scrollTo({top:group.offsetTop-nav.offsetHeight-8})
   group.append(head);nav.append(link)
   return group
  })
  const [battle,input,screen,audio,more]=groups
  const prefs=key=>get('[data-pref="'+key+'"]').closest('.mfMenu')
  const language=get('[aria-label="Language"]').closest('.mfMenu')
  const visuals=get('.mfMenu details').closest('.mfMenu')
  const extras=[...get('.stbt').children].filter(n=>!n.matches('.mfMenu'))
  const fit=get('#fitb'),share=get('#shb'),se=get('#ss').parentElement
  const vibrate=document.createElement('label'),toggle=document.createElement('input')
  toggle.type='checkbox';toggle.id='vibration';toggle.disabled=typeof navigator.vibrate!=='function'
  try{toggle.checked=!toggle.disabled&&localStorage.getItem('mf-haptics')==='on'}catch{}
  toggle.onchange=()=>{Stage.save('haptics',toggle.checked?'on':'off');buzz()}
  vibrate.append(toggle,pickText('購入・強化時に振動','Vibrate on purchase or upgrade','购买或强化时振动','구매 및 강화 시 진동'))
  if(toggle.disabled)vibrate.append(pickText('（非対応）',' (unavailable)','（不支持）',' (미지원)'))
  const recover=document.createElement('button')
  recover.textContent='↺ '+Stage.t('自動に戻す')
  recover.onclick=()=>AR_SET('auto')
  screen.append(get('#arsel').parentElement,recover,get('#readSetting'),get('#fsbtn'),get('#fsmsg'),fit,fit.nextElementSibling,get('#shkb'),get('#shlb'))
  audio.append(get('#mt'),get('#sb').parentElement,se,se.nextElementSibling,extras.shift(),...['#cdsb','#hvsb'].map(q=>o.querySelector(q)).filter(Boolean))
  battle.append(get('#spdb'),get('#cutb'),prefs('quickDefeat'))
  input.append(prefs('confirmSwap'),vibrate,...['#tgb','#tgmsg'].map(q=>o.querySelector(q)).filter(Boolean))
  more.append(language,get('#nmv').parentElement,share,share.nextElementSibling,visuals,...extras)
  const opening=get('#openingPref')?.closest('.mfMenu')
  if(opening){screen.insertBefore(opening,screen.children[1]||null)}
  // Title and close share one row inside the centered column, so the close button never sits under a PC scrollbar
  const top=document.createElement('div');top.className='stTop';top.append(title)
  // 冒険中だけ、閉じるの左に「セーブしてタイトルへ」（ユーザーの指示）
  if(G&&!G.sim&&!window.TUT&&!window.RPV&&!window.AI?.on&&hasRun()){
   const save=document.createElement('button');save.className='stSave';save.textContent=pickText('💾 セーブしてタイトルへ','💾 Save & Title','💾 保存并返回标题','💾 저장하고 타이틀로')
   save.onclick=()=>{try{persist()}catch{}find('#st')?.remove();find('#mn')?.remove();clearInterval(IV);showTitle()}
   top.append(save)
  }
  top.append(close)
  o.replaceChildren(top,nav,...groups,end)
  AR_APPLY()
 }
 function stock(s,hdis){
  const root=find('#app .shopwrap')
  if(!root)return
  function mark(el,cost){
   if(!el||cost<=G.gold)return
   const gap=document.createElement('span')
   gap.className='shortGold'
   gap.textContent=pickText('あと','Need ','差','부족 ')+(cost-G.gold)+'G'
   el.append(gap)
  }
  s.cards.forEach((c,i)=>{if(!c.sold)mark(root.querySelector('.s'+i+' .shc'),c.p)})
  root.querySelectorAll('button[onclick^="ask(\'a\'"]').forEach((el,i)=>{if(!el.disabled)mark(el,s.accs[i].p)})
  if(!hdis)mark(root.querySelector('.shheal'),s.heal.p)
  if((s.upd||0)<UPD_MAX)mark(root.querySelector('.shupd'),updCost(s))
 }
 let noticeTimer
 function notice(t){
  let el=find('.inputNotice')
  if(!el){el=document.createElement('div');el.className='toast tp inputNotice';el.role='status';document.body.append(el)}
  el.textContent=Stage.t(t)
  clearTimeout(noticeTimer);noticeTimer=wall(()=>el.remove(),1200)
 }
 function upgrade(i,from,to){
  buzz()
  const slot=find('#engr .enc[data-i="'+i+'"]')
  if(!slot)return
  const tag=document.createElement('strong')
  tag.className='upgradeGain'
  tag.textContent=from!==to?from+' → '+to:'★ +1'
  slot.append(tag);wall(()=>tag.remove(),760)
 }
 let observer
 function hints(){
  observer?.disconnect()
  const list=find('[data-bg=guild] .chlist'),panel=find('.selart + .panel')
  if(!list||!panel)return
  observer=new ResizeObserver(entries=>entries.forEach(entry=>paint(entry.target)))
  function paint(el){
   const side=el.scrollWidth>el.clientWidth+6&&el===list
   const more=side?el.scrollWidth-el.clientWidth-el.scrollLeft>5:el.scrollHeight-el.clientHeight-el.scrollTop>5
   const chars=[...el.querySelectorAll('.chbtn')]
   const num=chars.length?(chars.indexOf(el.querySelector('.chbtn.on'))+1)+' / '+chars.length:''
   el.dataset.hint=num+(more?(side?'  →':'  ↓'):'')
  }
  for(const el of [list,panel]){
   el.classList.add('scrollHint');el.addEventListener('scroll',()=>paint(el),{passive:true})
   observer.observe(el);paint(el)
  }
 }
 // Preserve both axes when closing a detail overlay, after a touch preview.
 function remember(el){
  const positions=[]
  for(let n=el.parentElement;n&&n!==document.body;n=n.parentElement){
   if(n.scrollHeight>n.clientHeight||n.scrollWidth>n.clientWidth)positions.push([n,n.scrollLeft,n.scrollTop])
  }
  return ()=>positions.forEach(([n,x,y])=>{if(n.isConnected)n.scrollTo(x,y)})
 }
 return {settings,resize,buzz,notice,stock,upgrade,hints,remember,store:(...args)=>{shopView=args}}
})()
