'use strict';const {boot}=require('./run'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{const e=boot(path.join(__dirname,'../../index.html'),{norp:true});
try{for(let i=0;i<200;i++){await new Promise(r=>setTimeout(r,20));if(e.run("mode==='title' && !!document.querySelector('.ttl')")&&e.W.TTL)break}await new Promise(r=>setTimeout(r,700));
const before=e.run(`(()=>{Math.random=()=>.99;S.ch='war';start();G.loc=LOCS[0];fight(0,0);clearInterval(IV);B.over=0;B.lock=0;B.anim=0;B.e.hp=1;B.eB=0;B.S.p.rv={n:1,d:30,m:1};B.hand=null;B.pd=0;B.pt=1;B.ed=999;B.et=0;B.noShuf=0;const gold=G.gold;tick();return {gold,enemy:B.e.hp,over:B.over,log:B.log,n:B.n,mode}})()`);
console.log('counter',JSON.stringify(before));assert.equal(before.enemy,0);assert.equal(before.over,1);assert.match(before.log,/カウンター/);
let out;for(let i=0;i<80;i++){await new Promise(r=>setTimeout(r,100));out=e.run(`({mode,over:B.over,dead:B.dead,gold:G.gold,reward:!!RWL||!!document.getElementById('rw'),log:B.log})`);if(out.gold>before.gold&&out.reward)break}
console.log('result',JSON.stringify(out));console.log('errors',e.errs);assert.ok(out.gold>before.gold&&out.reward,'actual reward not shown');assert.equal(e.errs.length,0);
}finally{e.dispose()}})().then(()=>process.exit(0),err=>{console.error(err);process.exit(1)});
