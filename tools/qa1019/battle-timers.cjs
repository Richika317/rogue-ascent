const vm=require('node:vm'),assert=require('node:assert/strict')
const src=require('node:fs').readFileSync('index.html','utf8')
const functions=['saySet','resumeFight'].map(n=>src.split('\n').find(l=>l.startsWith('function '+n+'('))).join('\n')
for(const change of ['stay','title','next','over','replay']){
 const noop=()=>{},timers=[];let intervals=0,removed=0
 const c={B:{e:{}},G:{},window:{},IV:1,clearTimeout:noop,setTimeout:f=>timers.push(f),clearInterval:noop,setInterval:()=>++intervals,preload:noop,fxBlack:noop,bt:noop,setMode:noop,dark:noop,needB:noop,bossPre:noop,smp:noop,spdC:()=>1,tick:noop,document:{querySelector:()=>({remove:()=>removed++})}}
 vm.runInNewContext(functions+';resumeFight();saySet("first")',c)
 if(change==='title')c.G=null
 if(change==='next'){c.B={e:{},lock:1,say:'second'}}
 if(change==='over')c.B.over=1
 if(change==='replay')c.window.RPV=1
 timers.forEach(f=>f())
 console.log(change,intervals,removed,c.B.say)
 assert.equal(intervals,change==='stay'?1:0)
 assert.equal(removed,change==='stay'?1:0)
 if(change==='next')assert.equal(c.B.say,'second')
}
