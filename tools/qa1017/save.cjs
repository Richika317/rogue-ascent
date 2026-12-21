const assert=require('node:assert/strict'), fs=require('node:fs'), vm=require('node:vm')
const src=fs.readFileSync('index.html','utf8')
const block=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)))
const code=block('async function gdF(', '/* ドライブの方')+block('function saveDeadline(', 'function cloudPull()')
async function test(mode,fail,drive=true){
 const calls=[], data={hyakusou:'{"stones":42}'},j=JSON.stringify({data})
 let status=fail, retry=0, time=1
 let saved=null;const storage=new Map([['hyakusou',data.hyakusou]]);const c={AbortController,clearTimeout,document:{addEventListener(){}},window:{},mode,GD:{fid:'qa'},CLD:{},ON:{uid:'qa'},CLD_MAX:10000,gdOn:()=>drive,gdOk:()=>true,trSyncAllowed:()=>true,trPending:()=>false,trKeepLocal:()=>false,cldDirty:()=>true,cloudAsk(){c.CLD.ask=true},sioBuild:()=>j,cldMark(){},cloudPull:async()=>{},cloudSched(ms){retry=ms},setTimeout:()=>{},localStorage:{getItem:k=>k==='hy_ct'?time:storage.get(k)||null,setItem(k,v){if(k==='hy_ct')time=+v;else storage.set(k,v)},removeItem:k=>storage.delete(k)},
 gdF:async(method,url,body)=>{calls.push(method);if(status===method)throw Error('offline');if(method==='PATCH')assert.equal(JSON.parse(body).j,j);return {json:async()=>status==='invalid'?{t:1,j:'{}'}:{t:status==='new'?3:1,j}}},
 onInit:async()=>({doc:()=>({get:async()=>saved,set:async v=>{assert.equal(v.j,j);calls.push('server');saved=v}})})}
 const fake=c.gdF;vm.runInNewContext(code,c);c.gdF=fake
 await c.cloudPush()
 if(!drive)return assert.deepEqual(calls,['server'])
 if(status==='new'){assert.equal(c.CLD.ask,true);return assert.deepEqual(calls,['GET'])}
 if(status){assert.deepEqual(calls,status==='PATCH'?['GET','PATCH']:['GET']);assert.equal(time,1);assert.equal(retry,30000);status=null;calls.length=0;await c.cloudPush()}
 assert.deepEqual(calls,['GET','PATCH','server']);assert(time>1)
}
;(async()=>{for(const mode of ['title','field','battle']){for(const fail of [null,'GET','PATCH','invalid','new'])await test(mode,fail);await test(mode,null,false)}console.log('18 save checks passed')})()

async function recovery(kind){
 const data={hyakusou:'{"stones":42}'},j=JSON.stringify({data}),storage=new Map([['hyakusou',data.hyakusou],['hy_ct','1']])
 let remote=null,down=true,writes=0,delay=0,ask=0,timer,aborted=false
 function boot(){
  const c={AbortController,clearTimeout(){},document:{addEventListener(){}},window:{},mode:'field',GD:{fid:'id',tok:'mock'},CLD:{},ON:{uid:'qa'},CLD_MAX:10000,gdOn:()=>kind==='drive',gdOk:()=>true,trSyncAllowed:()=>true,trPending:()=>false,trKeepLocal:()=>false,cloudAsk(){ask++;c.CLD.ask=true},sioBuild:()=>j,cldMark(){},cloudSched(ms){delay=ms},setTimeout(fn,ms){if(ms===15000)timer=fn},localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},
 fetch:async(u,o)=>{if(down){o.signal.addEventListener('abort',()=>aborted=true);return new Promise(()=>{})}return {ok:true,status:200,json:async()=>({t:1,j})}},
 onInit:async()=>({doc:()=>({get:async()=>remote,set:async v=>{writes++;if(down&&kind==='error')throw Error('offline');if(down&&kind==='timeout')return new Promise(()=>{});if(!down)remote=v}})})}
 vm.runInNewContext(code,c);return c
 }
 let c=boot(),p=c.cloudPush()
 if(kind==='timeout'||kind==='drive'){await new Promise(r=>setImmediate(r));timer()}
 await p
 if(kind==='drive')assert(aborted)
 assert.equal(delay,30000);assert(c.savePending());assert(!c.CLD.saving)
 down=false;c=boot();await c.retryPendingSave();assert.equal(delay,0)
 if(kind==='conflict')remote={t:Date.now(),j:JSON.stringify({data:{hyakusou:'{"stones":84}'}})}
 const old=writes;await c.cloudPush()
 if(kind==='conflict'){assert.equal(ask,1);assert.equal(writes,old);assert(c.savePending())}
 else{assert.equal(remote.j,j);assert(!c.savePending())}
 console.log(kind,'passed')
}
;(async()=>{for(const k of ['error','timeout','unconfirmed','drive','conflict'])await recovery(k)})()
