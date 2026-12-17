// In the isolated runner only, compare four strategies on the same starting RNG states.
const trainID = out && out.match(/learn[01]\/a(\d+)\.tmp$/)
if(trainID && +trainID[1]>=12 && +trainID[1]<84){
 const i=+trainID[1]-12
 W.experiment={block:Math.floor(i/12)+12*Number(process.env.ATTEMPT||0), slot:Math.floor(i%12/3)}
 run(`(()=>{
 const slot=experiment.slot,block=experiment.block
 const order=['syn','focus','tank','atk']
 const start=window.aiStart
 const keys=Object.keys(CH)
 window.aiStart=function(k){
  let s=102001+block*9121+keys.indexOf(k)*701
  Math.random=()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}
  const old=keys.indexOf(k)
  window.forcedPlan=order[(slot+old+block)%4]
  return start.apply(this,arguments)
 }
 })()`)
}
