window.obs=[]
;(()=>{
 const begin=fight,oldAct=act,oldPlay=play,oldWin=win,oldTF=tfStart
 let b,o,streak,used
 fight=function(){
  const snap=arguments[0]?JSON.stringify(G):null; const r=begin.apply(this,arguments)
  b=B;streak=0;used=0
  o=B?.e?.boss?{f:G.floor,n:B.e.bn,lv:G.lv,hp:G.hp,mp:G.mp,s:G.spe,eq:G.acc.slice(),plan:AI.plan,won:false,skip:0,maxSkip:0,sleep:0,para:0,ice:0,empty:0,tf:[],plays:0,enemy:0,c:{},e:{},burst:0,one:0}:null
  if(o){o.snapshot=snap;o.deck=G.deck.slice();o.cx=G.spl?{...G.spl}:{};obs.push(o)}
  return r
 }
 tfStart=function(i){const r=oldTF.apply(this,arguments);if(o&&b===B&&G.tf)o.tf.push(i);return r}
 win=function(){if(o&&b===B)o.won=true;return oldWin.apply(this,arguments)}
 act=function(c,P){
  if(!o||b!==B)return oldAct.apply(this,arguments)
  const a=used,sleep=B.S.p.slp
  const r=oldAct.apply(this,arguments)
  if(P&&o&&a===used){o.skip++;o[sleep?'sleep':'para']++;o.maxSkip=Math.max(o.maxSkip,++streak)}
  return r
 }
 play=function(c,P){
  if(!o||b!==B)return oldPlay.apply(this,arguments)
  const entry=o,pre=G.hp,max=maxHP(),e=B.e,old=e.hp,ice=B.S.p.frz
  if(P){used++;streak=0;entry.plays++}else entry.enemy++
  const row=(P?entry.c:entry.e)[c.n]??=[0,0];row[0]++
  const r=oldPlay.apply(this,arguments)
  if(P){row[1]+=Math.max(0,old-e.hp);if(G.mp===0)entry.empty++}
  else{const damage=Math.max(0,pre-G.hp);row[1]+=damage;entry.burst=Math.max(entry.burst,damage/max)
    if(pre>=max&&G.hp<=0)entry.one++
    if(B.S.p.frz>ice)entry.ice++
    if(G.hp<=0)entry.last=c.n
  }
  return r
 }
})()
