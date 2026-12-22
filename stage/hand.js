// Combat rebuilds the arena on status changes. Resume the same hand by its array identity.
window.HandFX=(()=>{
 const starts=new WeakMap(),chosen=new WeakSet(),sounded=new WeakMap()
 let active=null,preload=null
 const enabled=()=>window.Stage?.enabled()&&!window.__fsim
 function clearBacks(){
  active?.remove()
  active=null
 }
 function backArt(){
  if(G.ch==='slime'&&G.tf)return 'images/enemies/'+BI['tf'+G.tf.i]
  const hero=CH[G.ch]
  return 'images/chars/'+(hero.bu||hero.st)+'.png'
 }
 function deal(){
  clearBacks()
  if(!enabled()||!B||B.over||!G)return
  const source=backArt()
  const hand=document.querySelector('.arena .hand')
  if(!hand)return
  if(!B.hand){
   if(preload?.getAttribute("src")===source)return
   preload=new Image()
   preload.src=source
   return
  }
  const cards=[...hand.querySelectorAll('.card2')]
  if(!cards.length)return
  const now=Stage.now()
  if(!starts.has(B.hand))starts.set(B.hand,now)
  const elapsed=now-starts.get(B.hand)
  const travel=250,stagger=57,half=78
  if(elapsed>=travel+(cards.length-1)*stagger+2*half)return
  const actor=document.querySelector('.arena .aface img.cst')?.getBoundingClientRect()||rectOfPlayer()
  const originX=actor.left+actor.width*.5,originY=actor.top+actor.height*.42
  const layer=document.createElement('div')
  active=layer
  layer.className='handFlight'
  layer.inert=true
  const boxes=cards.map(e=>e.getBoundingClientRect())
  cards.forEach((card,i)=>{
   const r=boxes[i],start=travel+i*stagger,turn=start+half
   if(elapsed>=turn+half||!r.width)return
   const front=card.animate([
    {transform:'perspective(850px) rotateY(-90deg)',opacity:0},
    {opacity:1,offset:.08},
    {transform:'perspective(850px) rotateY(0deg)',opacity:1}
   ],{delay:turn-elapsed,duration:half,easing:'ease-out',fill:'backwards'})
   front.id='handFront'
   if(elapsed>=turn)return
   /* v1024: めくるたびに紙の音（ユーザーの指示）。描き直しで同じカードを2回鳴らさない */
   {const hand=B.hand;if(!sounded.has(hand))sounded.set(hand,new Set());const done=sounded.get(hand)
    if(!done.has(i)){done.add(i);setTimeout(()=>{if(B&&B.hand===hand)(typeof SE!=="undefined"&&SE.flip&&SE.flip(i))},turn-elapsed)}}
   const back=document.createElement('div')
   back.className='portraitBack'
   back.style.cssText='left:'+r.left+'px;top:'+r.top+'px;width:'+r.width+'px;height:'+r.height+'px'
   const pic=document.createElement('img'),name=document.createElement('span')
   pic.src=source;pic.alt=''
   name.textContent=Stage.t(G.ch==='slime'&&G.tf?BOSS[G.tf.i][0]:CH[G.ch].n)
   back.append(pic,name)
   layer.appendChild(back)
   const dx=originX-r.left-r.width/2,dy=originY-r.top-r.height/2
   const skew=(i-(cards.length-1)/2)*5
   back.animate([
    {transform:'translate('+dx+'px,'+dy+'px) scale(.18) rotate('+skew+'deg)',offset:0,easing:'cubic-bezier(.14,.65,.28,1)'},
    {transform:'translate(0,0) scale(1) rotate(0deg)',offset:travel/turn},
    {transform:'perspective(850px) rotateY(0deg)',offset:start/turn,easing:'ease-in'},
    {transform:'perspective(850px) rotateY(90deg)',opacity:0.8}
   ],{duration:turn,delay:-elapsed,fill:'both'}).onfinish=()=>{
    back.remove()
    if(!layer.childElementCount)layer.remove()
   }
  })
  if(layer.childElementCount)document.body.appendChild(layer)
 }
 function discard(index,c,enemy=null){
  if(!enabled())return
  const cards=enemy?[enemy]:[...document.querySelectorAll('.arena .hand .card2')]
  if(!cards.length)return
  if(!enemy)clearBacks()
  if(c)chosen.add(c)
  for(const card of cards)for(const a of card.getAnimations())if(a.id==='handFront')a.cancel()
  const boxes=cards.map(card=>card.getBoundingClientRect())
  const layer=document.createElement('div')
  layer.className='handFlight'
  layer.inert=true
  cards.forEach((card,i)=>{
   const r=boxes[i],pick=i===index
   const copy=card.cloneNode(true)
   copy.dataset.exit=pick?"up":"down"
   copy.removeAttribute('onclick')
   copy.style.cssText+=';position:absolute;left:'+r.left+'px;top:'+r.top+'px;width:'+r.width+'px;height:'+r.height+'px;z-index:'+(pick?2:1)
   layer.appendChild(copy)
   const end=pick?'-110%':'115%'
   copy.animate([
    {translate:'0 0',opacity:1,scale:1},
    {translate:pick?'0 -24%':'0 26%',opacity:pick?1:.72,scale:pick?1.09:.97,offset:.34},
    {translate:'0 '+end,opacity:0,scale:pick?1.03:.84}
   ],{duration:pick?255:195,easing:'cubic-bezier(.24,.66,.4,1)',fill:'both'}).onfinish=()=>{
    copy.remove()
    if(!layer.childElementCount)layer.remove()
   }
  })
  document.body.appendChild(layer)
 }
 return {deal,discard,used:c=>chosen.delete(c)}
})()
