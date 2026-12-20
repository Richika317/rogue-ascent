'use strict';
const assert=require('node:assert/strict');
const path=require('node:path');
const {boot}=require('./run');
const chars={mage:'elfin',priest:'iya',rogue:'zev',val:'val',gra:'gra',ast:'astn',wulf:'wulfia'};
const suffixes=['st','an','lg','dmg','bu','fc','fc2'];
(async()=>{
 const env=boot(path.join(__dirname,'../../index.html'),{norp:true});
 try {
  for(let i=0;i<200&&!env.W.TTL;i++)await new Promise(r=>setTimeout(r,20));
  const r=env.run(`(()=>{
    const chars=${JSON.stringify(chars)},suffs=${JSON.stringify(suffixes)};
    const savedSk=SV.sk,savedSkn=SV.skn;
    try{
      const checks=[];
      for(const [ch,pre] of Object.entries(chars)){
        const k=ch+'_s',skin=SKN[k];if(!skin||skin.c!==10||skin.ch!==ch||skin.p!=='s')throw Error('Skin setting '+ch);
        SV.sk=[];SV.skn={[ch]:k};
        for(const f of suffs){
          const p='images/chars/'+pre+'_'+f+'.png',q='images/chars/'+pre+'_s_'+f+'.png';
          if(skImg(k,f)!==q||skFix(p)!==p)throw Error('Unowned '+q);
          SV.sk=[k];if(skFix(p)!==q||skFix(q)!==q)throw Error('Equipped '+q);
          if(!ASSET_H[q]||!ASSET_IMG.split('|').includes(q))throw Error('Asset '+q);
          SV.sk=[];
          checks.push(q);
        }
        SV.sk=[k];SV.skn={};if(skFix('images/chars/'+pre+'_st.png')!=='images/chars/'+pre+'_st.png')throw Error('Default '+ch);
      }
      return {version:GVER,checked:checks.length,enemyTitle:TTL.list().some(t=>t.id==='enemybook'),noctiliaRegistered:Object.values(SKN).some(s=>s.n.includes('ノクティリア'))};
    }finally{SV.sk=savedSk;SV.skn=savedSkn}
  })()`);
  assert.equal(r.version,'v993');assert.equal(r.checked,49);assert.equal(r.enemyTitle,true);assert.equal(r.noctiliaRegistered,false);assert.equal(env.errs.length,0);
  console.log(JSON.stringify(r));console.log('PASS: 7 skin IDs, 49 paths, cache/preload, default and equipped/unowned variants, preserved title');
 }finally{env.dispose()}
})().catch(e=>{console.error(e);process.exitCode=1});
