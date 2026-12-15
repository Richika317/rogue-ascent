// The guard strip shares the HP track and fills from the left.
window.GaugeFX=(()=>{
 const snapshots=new WeakMap()
 function scatter(track,side,kind,start,end){
  const r=track.getBoundingClientRect()
  if(!r.width||!r.height)return
  const guard=kind==='guard',height=r.height*(guard?.42:1)
  const width=Math.max(1,r.width*(end-start))
  const layer=document.createElement('div')
  layer.className='gaugeBreak '+kind
  layer.dataset.side=side
  layer.style.cssText='left:'+(r.left+r.width*start)+'px;top:'+(r.bottom-height)+'px;width:'+width+'px;height:'+height+'px'
  const count=Math.min(Stage.lite?14:26,Math.max(3,Math.ceil(width/5)))
  const step=width/count
  for(let i=0;i<count;i++){
   const shard=document.createElement('i')
   shard.style.cssText='left:'+i*step+'px;width:'+(step+.6)+'px'
   layer.append(shard)
   const dx=(i/count-.5)*28+Math.random()*30-15
   const dy=18+Math.random()*36,spin=Math.random()*440-220
   const down=side==='e'&&r.top<68
   shard.animate([
    {transform:'none',opacity:1},
    {transform:'translate('+dx+'px,'+(down?dy:-dy)+'px) rotate('+spin+'deg)',opacity:1,offset:.47},
    {transform:'translate('+dx*1.6+'px,'+(down?dy*2:62-dy)+'px) rotate('+spin*2+'deg) scale(.12)',opacity:0}
   ],{duration:360+Math.random()*165,delay:Math.random()*42,fill:'both'})
  }
  document.body.append(layer)
  layer.animate([{opacity:1},{opacity:1,offset:.7},{opacity:0}],570).onfinish=()=>layer.remove()
 }
 // Keep the original clock across arena rebuilds, even during the slide.
 const hold=1000,slide=450
 function trail(track,old,from,to,now){
  if(to>from)return
  if(to<from){
   // Continue a combo from the visible edge, without rewinding a moving trail.
   const t=old?Math.max(0,Math.min(1,(now-old.time-hold)/slide)):1
   const edge=old?from+(old.edge-from)*(1-t)**2:from
   old={edge,time:now}
  }
  if(!old||now-old.time>=hold+slide||old.edge<=to)return
  const bar=document.createElement('div')
  bar.className='hpTrail'
  bar.style.left=to*100+'%'
  bar.style.width=(old.edge-to)*100+'%'
  track.append(bar)
  bar.animate([{transform:'scaleX(1)'},{transform:'scaleX(0)'}],{
   delay:hold-(now-old.time),duration:slide,fill:'both',
   easing:'cubic-bezier(.333333,.666667,.666667,1)'
  }).onfinish=()=>bar.remove()
  return old
 }
 function update(){
  if(!window.Stage?.enabled()||!B||!G)return
  const prev=snapshots.get(B)
  const next={p:[G.hp,B.pB||0,maxHP()],e:[B.e.hp,B.eB||0,B.e.max],form:B.e.fi,trails:{}}
  snapshots.set(B,next)
  if(!prev)return
  const now=performance.now()
  for(const side of ['p','e']){
   if(side==='e'&&prev.form!==next.form)continue
   const [hp,shield,max]=prev[side]
   if(!(max>0))continue
   const total=hp>max?hp+shield:max
   if(!prev.trails[side]&&hp===next[side][0]&&shield===next[side][1])continue
   const track=document.querySelector((side==='p'?'.apanel':'.atop')+' .gg-hp .ggb')
   if(!track)continue
   const [current,guard,limit]=next[side]
   if(max===limit&&current<=hp&&(current<hp||prev.trails[side])){
    const to=Math.max(0,current)/(current>limit?current+guard:limit)
    next.trails[side]=trail(track,prev.trails[side],Math.max(0,hp)/total,to,now)
   }
   for(const [i,kind] of ['hp','guard'].entries()){
    const value=Math.max(0,next[side][i])
    if(value>=prev[side][i])continue
    const end=Math.min(1,prev[side][i]/total)
    scatter(track,side,kind,Math.min(end,value/total),end)
   }
  }
 }
 return {update}
})()
