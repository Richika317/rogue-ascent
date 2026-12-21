const assert=require('node:assert/strict'), fs=require('node:fs'), vm=require('node:vm')
const src=fs.readFileSync('index.html','utf8')
const block=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)))
const code=block('async function gdFind()', '/* ドライブの方')+block('async function cloudPush(', 'function cloudPull()')
async function test(mode,fail,drive=true){
 const calls=[], data={hyakusou:'{"stones":42}'},j=JSON.stringify({data})
 let status=fail, retry=0, time=1
 const c={document:{addEventListener(){}},window:{},mode,GD:{fid:'qa'},CLD:{},ON:{uid:'qa'},CLD_MAX:10000,gdOn:()=>drive,gdOk:()=>true,trSyncAllowed:()=>true,trPending:()=>false,trKeepLocal:()=>false,cldDirty:()=>true,cloudAsk(){c.CLD.ask=true},sioBuild:()=>j,cldMark(){},cloudPull:async()=>{},cloudSched(ms){retry=ms},setTimeout:()=>{},localStorage:{getItem:()=>time,setItem(k,v){time=+v}},
 gdF:async(method,url,body)=>{calls.push(method);if(status===method)throw Error('offline');if(method==='PATCH')assert.equal(JSON.parse(body).j,j);return {json:async()=>status==='invalid'?{t:1,j:'{}'}:{t:status==='new'?3:1,j}}},
 onInit:async()=>({doc:()=>({set:async v=>{assert.equal(v.j,j);calls.push('server')}})})}
 vm.runInNewContext(code,c)
 await c.cloudPush()
 if(!drive)return assert.deepEqual(calls,['server'])
 if(status==='new'){assert.equal(c.CLD.ask,true);return assert.deepEqual(calls,['GET'])}
 if(status){assert.deepEqual(calls,status==='PATCH'?['GET','PATCH']:['GET']);assert.equal(time,1);assert.equal(retry,30000);status=null;calls.length=0;await c.cloudPush()}
 assert.deepEqual(calls,['GET','PATCH','server']);assert(time>1)
}
;(async()=>{for(const mode of ['title','field','battle']){for(const fail of [null,'GET','PATCH','invalid','new'])await test(mode,fail);await test(mode,null,false)}console.log('18 save checks passed')})()
