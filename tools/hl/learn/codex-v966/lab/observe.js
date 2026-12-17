// Observe without consuming RNG, accessing the network or altering player state.
window.obs=[]
;(()=>{
 const begin=fight
 fight=function(){
  const r=begin.apply(this,arguments)
  if(B?.e?.boss)obs.push([G.floor,G.lv,G.hp,G.mp,G.spe,G.acc.slice(),B.e.bn,AI.plan])
  return r
 }
})()
