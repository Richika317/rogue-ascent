// The guard strip shares the HP track and fills from the left.
window.GaugeFX=(()=>{
 const snapshots=new WeakMap()
 function scatter(track,side,kind,start,end,host=document.body){
  const r=track.getBoundingClientRect()
  if(!r.width||!r.height)return
  const guard=kind==='guard',height=r.height*(guard?.42:1)
  const width=Math.max(1,r.width*(end-start))
  const layer=document.createElement('div')
  layer.className='gaugeBreak '+kind
  layer.dataset.side=side
  layer.style.cssText='left:'+(r.left+r.width*start)+'px;top:'+(r.bottom-height)+'px;width:'+width+'px;height:'+height+'px'
  const count=Math.min(Stage.lite?21:38,Math.max(7,Math.ceil(width/3)))
  const step=width/count
  for(let i=0;i<count;i++){
   const shard=document.createElement('i')
   shard.style.cssText='left:'+i*step+'px;width:'+(step+.6)+'px'
   layer.append(shard)
   const dx=(i/count-.5)*64+Math.random()*50-25
   const dy=26+Math.random()*64,spin=Math.random()*440-220
   const down=side==='e'&&r.top<68
   shard.animate([
    {transform:'none',opacity:1},
    {transform:'translate('+dx+'px,'+(down?dy:-dy)+'px) rotate('+spin+'deg)',opacity:1,offset:.47},
    {transform:'translate('+dx*1.6+'px,'+(down?dy*2:62-dy)+'px) rotate('+spin*2+'deg) scale(.12)',opacity:0}
   ],{duration:Stage.span(360+Math.random()*165,260+Math.random()*100),delay:Math.random()*42,fill:'both'})
  }
  host.append(layer)
  layer.animate([{opacity:1},{opacity:1,offset:.7},{opacity:0}],Stage.span(570,400)).onfinish=()=>layer.remove()
 }
 // Keep the original clock across arena rebuilds, even during the slide.
 let hold=1000,slide=450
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
 // hit() resolves a whole combo before bt() paints the arena. Retain the
 // effective losses (after absorption and overkill), alongside popN's clock.
 function record(toEnemy,loss,delay,rose){
  const state=snapshots.get(B)
  if(!state||loss<=0||!Stage.enabled())return
  const side=toEnemy?'e':'p'
  state.hits[side].push({loss,at:Stage.now()+delay,rose})
 }
 function playHits(side,track,queue){
  const {battle,steps,max}=queue
  const fills=track.querySelectorAll('.ggf,.ggg')
  function paint(){
   clearTimeout(queue.timer)
   if(B!==battle||B.abort||!track.isConnected)return
   const time=Stage.now()
   // A slow frame must not merge several impacts into one burst.
   if(steps.length&&steps[0].at<=time){
    const {loss}=steps.shift()
    if(steps.length)steps[0].at=Math.max(steps[0].at,time+Stage.span(Math.min(70,2700/queue.count),Math.min(48,700/queue.count)))
    const from=queue.hp
    queue.hp=Math.max(queue.final,from-loss)
    if(queue.hp<from)scatter(track,side,'hp',queue.hp/max,from/max)
   }
   for(const fill of fills){
    fill.style.transition='none'
    fill.style.setProperty('--p',queue.hp/max*100+'%')
   }
   track.querySelector('.hpTrail')?.remove()
   if(steps.length){
    const bar=document.createElement('div')
    bar.className='hpTrail'
    bar.style.left=queue.hp/max*100+'%'
    bar.style.width=(queue.edge-queue.hp/max)*100+'%'
    track.append(bar)
    queue.timer=setTimeout(paint,Math.max(1,steps[0].at-Stage.now()))
   }else{
    const state=snapshots.get(battle)
    delete state.queues[side]
    state.trails[side]=trail(track,{edge:queue.edge,time},queue.final/max,queue.final/max,time)
   }
  }
  paint()
 }
 function combo(prev,next,side,track,now){
  const [hp,,max]=prev[side],current=next[side][0]
  const hits=prev.hits[side]
  let queue=prev.queues[side]
  if(queue)clearTimeout(queue.timer)
  if(current>hp||hp>max||max!==next[side][2])return false
  if(!queue&&hits.length<2)return false
  if(current<hp){
   const sum=hits.reduce((n,h)=>n+h.loss,0)
   if(sum!==hp-current)return false
   if(!queue){
    const old=prev.trails[side]
    const t=old?Math.min(1,Math.max(0,(now-old.time-hold)/slide)):1
    const edge=old?hp/max+(old.edge-hp/max)*(1-t)**2:hp/max
    queue={battle:B,steps:[],hp,edge,max,count:hits.length}
   }
   const roses=hits.filter(h=>h.rose!=null)
   for(const h of roses)h.at=now+210+h.rose*Math.min(90,2700/(B.rq||roses.length))
   queue.steps.push(...hits)
   queue.steps.sort((a,b)=>a.at-b.at)
   queue.final=current
  }
  if(!queue)return false
  next.queues[side]=queue
  playHits(side,track,queue)
  return true
 }
 function update(){
  if(!window.Stage?.enabled()||!B||!G)return
  const prev=snapshots.get(B)
  hold=Stage.span(1000,480)
  slide=Stage.span(450,260)
  const next={mp:G.mp,mpMax:maxMP(),p:[G.hp,B.pB||0,maxHP()],e:[B.e.hp,B.eB||0,B.e.max],form:B.e.fi,trails:{},queues:{},hits:{p:[],e:[]}}
  snapshots.set(B,next)
  if(!prev)return
  const now=Stage.now()
  const mp=document.querySelector('.apanel .gg-mp .ggb')
  if(mp&&next.mpMax>0&&next.mpMax===prev.mpMax&&next.mp<=prev.mp){
   const from=prev.mp/next.mpMax,to=next.mp/next.mpMax
   if(from>to)scatter(mp,'p','mp',to,from)
   next.mpTrail=trail(mp,prev.mpTrail,from,to,now)
  }
  for(const side of ['p','e']){
   if(side==='e'&&prev.form!==next.form)continue
   const [hp,shield,max]=prev[side]
   if(!(max>0))continue
   const total=hp>max?hp+shield:max
   if(!prev.queues[side]&&!prev.trails[side]&&hp===next[side][0]&&shield===next[side][1])continue
   const track=document.querySelector((side==='p'?'.apanel':'.atop')+' .gg-hp .ggb')
   if(!track)continue
   const [current,guard,limit]=next[side]
   const playing=combo(prev,next,side,track,now)
   if(!playing&&max===limit&&current<=hp&&(current<hp||prev.trails[side])){
    const to=Math.max(0,current)/(current>limit?current+guard:limit)
    next.trails[side]=trail(track,prev.trails[side],Math.max(0,hp)/total,to,now)
   }
   for(const [i,kind] of ['hp','guard'].entries()){
    if(playing&&kind==='hp')continue
    const value=Math.max(0,next[side][i])
    if(value>=prev[side][i])continue
    const end=Math.min(1,prev[side][i]/total)
    scatter(track,side,kind,Math.min(end,value/total),end)
   }
  }
 }
 /* マルチ用：1本のゲージを、当たった順（steps＝[{loss,at}]、at は Stage.now の時刻）に減らす。砕ける破片と白い残りは本編と同じ */
 const bars=new WeakMap()
 function drive(track,{hp,max,guard=0},{side='p',kind='hp',steps=[],host,paint}){
  let s=bars.get(track)
  const now=Stage.now(),set=(v,g)=>{s.v=v;s.g=g;paint(v,g)}
  if(!s||s.max!==max||!Stage.enabled()||document.hidden){
   if(s){clearTimeout(s.timer);track.querySelector('.hpTrail')?.remove()}
   bars.set(track,s={max,v:hp,g:guard,to:hp,tg:guard,q:[],old:null,timer:0});paint(hp,guard);return
  }
  if(hp===s.to&&guard===s.tg)return
  const lost=s.to-hp,gl=s.tg-guard
  s.to=hp;s.tg=guard
  if(lost<0){s.q=[];s.old=null;track.querySelector('.hpTrail')?.remove()}
  else if(lost>0){
   const sum=steps.reduce((n,x)=>n+x.loss,0)
   s.q.push(...(steps.length&&sum>=lost?steps:[{loss:lost,at:steps[0]?.at??now}]))
  }
  if(gl>0&&!s.q.length)s.q.push({loss:0,at:steps[0]?.at??now})
  function run(){
   clearTimeout(s.timer)
   if(!track.isConnected||bars.get(track)!==s)return
   const t=Stage.now()
   if(s.q.length&&s.q[0].at<=t){
    const {loss}=s.q.shift(),from=s.v,to=s.q.length?Math.max(s.to,from-loss):s.to,g=s.g
    if(s.q.length)s.q[0].at=Math.max(s.q[0].at,t+Stage.span(70,48))
    set(to,s.tg)
    const a=Math.max(0,Math.min(1,from/max)),b=Math.max(0,Math.min(1,to/max))
    if(a>b){
     scatter(track,side,kind,b,a,host)
     hold=Stage.span(1000,480);slide=Stage.span(450,260)
     track.querySelector('.hpTrail')?.remove()
     s.old=trail(track,s.old,a,b,t)
    }
    if(g>s.g)scatter(track,side,'guard',Math.min(1,s.g/max),Math.min(1,g/max),host)
   }
   if(s.q.length)s.timer=setTimeout(run,Math.max(1,s.q[0].at-Stage.now()))
   else set(s.to,s.tg)
  }
  run()
 }
 return {update,record,drive,pending:side=>!!snapshots.get(B)?.queues[side]}
})()
