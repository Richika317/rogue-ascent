// Reuse the live renderers without entering a run or applying a floor reward.
window.StagePreview=(()=>{
 const foes=[
  ['通常敵','g_boar.png','meadow'],['ユニーク','m_gryphon.webp','meadow_mini'],
  ['ボス','boss_golem.png','golem'],['ラスボス','boss_lord3.webp','boss_lord2']
 ]
 function menu(){
  return `<section class="previewMenu">
   <div class="previewList">
    <button class=pri onclick="CardFX.gallery()">カード・技エフェクト</button>
    <button onclick="StagePreview.opening()">オープニング</button>
    <button onclick="StagePreview.floor(false)">祈り</button>
    <button onclick="StagePreview.floor(true)">宿屋</button>
   </div>
   <h3>キャラ紹介ムービー</h3>
   <div class="previewList castList">${Object.keys(cast).map(k=>`<button data-hero="${k}" onclick="stageIntro('${k}',StagePreview.back)"><img src="images/chars/${CH[k].bu||CH[k].st}.png" alt="">${CH[k].n}</button>`).join('')}</div>
   <h3>撃破エフェクト</h3>
   <div class=previewList>${foes.map(([title],i)=>`<button onclick="StagePreview.defeat(${i})">${title}</button>`).join('')}</div>
   <p>試写では冒険の進行やセーブデータは変わりません。</p>
  </section>`
 }
 const back=()=>dbg('fx')
 async function opening(){
  if(document.getElementById('mfFilm'))return
  setMode('none')
  try{await playOpening(true)}finally{setMode('title')}
 }
 function screen(modeName){
  setMode(modeName)
  const panel=document.createElement('div')
  panel.className='scenePreview'
  panel.innerHTML='<button class="previewBack">戻る</button>'
  document.body.append(panel)
  panel.querySelector('button').onclick=ev=>{
   ev.stopPropagation()
   panel.remove()
   setMode('title')
  }
  return panel
 }
 function replay(host,fn){
  const b=document.createElement('button')
  b.textContent='もう一度'
  b.className='pri previewAgain'
  b.onclick=()=>{host.remove();fn()}
  host.append(b)
 }
 function floor(inn){
  const host=screen(inn?'inn':'pray')
  let stop,done=false
  function result(canvas){
   if(done||!host.isConnected)return
   done=true
   stop?.()
   host.onclick=null
   if(!inn){
    canvas?.remove()
    host.classList.add('previewTemple')
   }else host.classList.add('innDawn')
   const msg=document.createElement('strong')
   msg.textContent='HPとMPが全回復した！'
   host.append(msg)
   if(inn)host.append(Refuge.gains(32,80,10,30))
   replay(host,()=>floor(inn))
   SE.heal()
  }
  stop=Refuge.scene(host,inn,result)
  if(!stop)result()
  else if(!inn)host.onclick=()=>result(host.querySelector('canvas'))
 }
 async function defeat(i){
  const [,file,bg]=foes[i]
  const host=screen('none')
  host.style.backgroundImage='url(images/bg/'+bg+'.jpg)'
  const img=new Image()
  img.src='images/enemies/'+file
  host.append(img)
  DefeatFX.prepare(i)
  const again=()=>replay(host,()=>defeat(i))
  try{
   await img.decode()
   if(!host.isConnected)return
   await new Promise(resolve=>setTimeout(resolve,350))
   if(host.isConnected&&!DefeatFX.run(img,i,again,()=>host.isConnected))again()
  }catch{if(host.isConnected)again()}
 }
 return {menu,back,opening,floor,defeat}
})()
