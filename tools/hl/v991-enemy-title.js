'use strict';
const assert=require('node:assert/strict');
const path=require('node:path');
const {boot}=require('./run');
(async()=>{
 const env=boot(path.join(__dirname,'../../index.html'),{norp:true});
 try{
  for(let i=0;i<200&&!env.W.TTL;i++)await new Promise(r=>setTimeout(r,20));
  const r=env.run(`(()=>{
    const t=TTL.list().find(x=>x.id==='enemybook');
    const regular=LOCS.flatMap(l=>l.en.map(e=>e[0])),unique=MINI.filter(e=>LOCS.some(l=>l.n===e[3])).map(e=>e[0]),boss=BOSS.map(e=>e[0]);
    const all=[...new Set([...regular,...unique,...boss])],savedSeen=SV.seen,savedTitle=ST().ttl;
    try{
      SV.seen=[];const empty=t.ok(ST()),locked=!ttlSec().includes("ttlSet('enemybook')");
      const missing=all.every((_,i)=>{SV.seen=all.filter((_,j)=>j!==i);return !t.ok(ST())});
      SV.seen=all.slice(1).concat(all[1],'未登録の敵');const bogus=t.ok(ST());
      SV.seen=all.map((n,i)=>n+['','【ユニーク】','【中ボス】','【ボス】'][i%4]);const legacy=t.ok(ST());
      SV.seen=all.slice();const full=t.ok(ST()),unlocked=ttlSec().includes("ttlSet('enemybook')");
      ST().ttl='enemybook';const selected=TTL.cur(),tag=ttlTag(selected);
      SV.seen=all.slice(1);const removed=TTL.cur();
      return {version:GVER,normal:regular.length,unique:unique.length,boss:boss.length,total:all.length,title:t.n,rank:t.r,empty,locked,missing,bogus,legacy,full,unlocked,selected,removed,tag};
    }finally{SV.seen=savedSeen;ST().ttl=savedTitle}
  })()`);
  assert.equal(r.title,'万魔を識る者');assert.equal(r.rank,7);assert.equal(r.empty,false);assert.equal(r.locked,true);assert.equal(r.missing,true);assert.equal(r.bogus,false);assert.equal(r.legacy,true);assert.equal(r.full,true);assert.equal(r.unlocked,true);assert.equal(r.selected,'enemybook');assert.equal(r.removed,'');assert.ok(r.tag.includes('t-amethyst'));assert.equal(env.errs.length,0);
  console.log(JSON.stringify(r));console.log('PASS: enemy bestiary title (empty/missing/duplicates/legacy/complete, lock and selection)');
 }finally{env.dispose()}
})().catch(e=>{console.error(e);process.exitCode=1});
