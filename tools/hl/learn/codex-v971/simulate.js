;(()=>{
start=function(){
 const row=inputs[FSIM.res.length]
 G=JSON.parse(row.snapshot);setMode('field')
 let seed=row.seed
 Math.random=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
 AI.plan=row.plan;AI.core=null;AI.spMain=G.spe;window.variant=row.v
 fight(true)
}
win=function(){obs[obs.length-1].won=true;AI.done=1;clearInterval(IV)}
lose=function(){AI.done=1;clearInterval(IV)}
})()
