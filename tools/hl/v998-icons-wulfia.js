'use strict';
const assert=require('node:assert/strict'),fs=require('fs'),path=require('path');const {boot}=require('./run');
(async()=>{const env=boot(path.join(__dirname,'../../index.html'),{norp:true});try{
 for(let i=0;i<200&&!env.W.TTL;i++)await new Promise(r=>setTimeout(r,20));
 const r=env.run(`(()=>{
 const assert=(ok,msg)=>{if(!ok)throw Error(msg)};
 assert(!!CH.noct,'noct character');
 assert(CHCAT.noct==='モンスター','noct monster category');
 const order=Object.keys(CH);
 assert(order[order.indexOf('wulf')+1]==='noct'&&order[order.indexOf('noct')+1]==='slime','base character ordering '+order);
 for(const L of [['slime','noct','wulf'],['noct','slime','wulf'],['slime','noct'],['wulf','slime','noct']]){
   const monsters=chGroups(L).find(([cat])=>cat==='モンスター');
   assert(monsters&&monsters[1].join(',')==='noct,slime','monster grouping '+L);
 }
 assert(Object.keys(SKN)[Object.keys(SKN).indexOf('wulf_s')+1]==='noct_s','skin order');
 assert(SKN.noct_s.c===10,'price');
 const skinPaths=['st','an','lg','dmg','bu','fc','fc2'].map(f=>'images/chars/noct_s_'+f+'.png');
 SV.ch=[...new Set([...SV.ch,'wulf','noct'])]; SV.sk=[];SV.skn={}; LB.skp={};
 for(const p of skinPaths){const f=p.match(/_([^_]+)\\.png$/)[1];assert(skImg('noct_s',f)===p,'skin asset '+p);assert(ASSET_H[p]&&ASSET_IMG.split('|').includes(p),'preload '+p);assert(skFix(p.replace('_s_','_'))===p.replace('_s_','_'),'unowned '+p)}
 SV.stones=23;const shop=skBody();assert(shop.includes("skBuy('noct_s')")&&shop.includes('ノクティリア（水着）'),'shop offer');
 const news=newItems();assert(news.length===9,'news count '+news.length);assert(news.some(x=>x.k==='noct_s'),'skin news');
 skBuy('noct_s');assert(SV.stones===13&&skOwn('noct_s'),'buy skin');skBuy('noct_s');assert(SV.stones===13,'double purchase');
 SV.skn={noct:'noct_s'};for(const p of skinPaths)assert(skFix(p.replace('_s_','_'))===p,'equip '+p);
 SV.skn={};const old=JSON.stringify(CH.wulf),forms=[];
 LB.ch='wulf';LB.tab='ch';LB.wulfForm=false;LB.skp={};
 lib(); const app=document.getElementById('app');
 function capture(expect){const p=libWulfArt();assert(p===expect,'path '+p);const e=app.querySelector('.selart');assert(e&&e.innerHTML.includes(expect)&&e.innerHTML.includes('libWulfForm()'),'render '+expect);forms.push(e.outerHTML);}
 const p='images/chars/wulfia';
 capture(p+'_st.png');const snap=JSON.stringify(SV);
 libWulfForm();capture(p+'w_st.png');assert(snap===JSON.stringify(SV),'toggle changed save');
 LB.skp={wulf:'wulf_s'};lib();capture(p+'w_s_st.png');libWulfForm();capture(p+'_s_st.png');assert(!skOwn('wulf_s'),'preview purchased skin');
 SV.sk.push('wulf_s');SV.skn.wulf='wulf_s';LB.skp={};lib();assert(libWulfArt()===p+'_s_st.png','owned normal skin');libWulfForm();assert(libWulfArt()===p+'w_s_st.png','owned transform skin');
 assert(JSON.stringify(CH.wulf)===old,'combat form mutated');
 LB.ch='noct';lib();assert(!app.querySelector('.libform'),'toggle leaks to other chars');
 const icons=[];
 function collect(ch,form){
  const o=CH[ch],original=['images/chars/'+o.fc+'.png','images/chars/'+(o.fch||FCH2[ch]||o.fc)+'.png'];
  SV.skn={};icons.push({ch,name:o.n,form,skin:'',paths:original});
  for(const [id,k] of Object.entries(SKN).filter(([id,k])=>k.ch===ch)){
    SV.sk=[...new Set([...SV.sk,id])];SV.skn={[ch]:id};
    const paths=['fc','fc2'].map(f=>skImg(id,f));
    for(let i=0;i<2;i++)assert(skFix(original[i])===paths[i],'skin portrait '+id+' '+form+' '+original[i]);
    icons.push({ch,name:o.n,form,skin:id,skinName:k.n,paths});
  }
 }
 SV.sk=[];SV.skn={};for(const ch of Object.keys(CH))collect(ch,'normal');
 try{wfImg(true);collect('wulf','wolf')}finally{wfImg(false)}
 assert(icons.length===29,'icon variants '+icons.length);
 return{icons,version:GVER,price:SKN.noct_s.c,skinPaths,news,forms,shop:shop.match(/<div class="panel sskin[^>]*">(?:(?!<div class="panel sskin)[\\s\\S])*?skBuy\\('noct_s'\\)[\\s\\S]*?<\\/div>/)?.[0]||shop};
 })()`);
 assert.equal(r.version,'v998');assert.equal(env.errs.length,0,env.errs.join('\n'));for(const p of [...r.skinPaths,...r.icons.flatMap(x=>x.paths)])assert(fs.existsSync(path.join(__dirname,'../..',p)),p);
 // Circular crops only: exactly the requested 16 states, with valid square view boxes.
 const html=fs.readFileSync(path.join(__dirname,'../../index.html'),'utf8');
 const crops=[...html.matchAll(/img:is\(\.ci,\.ci2\)\[src\*="\/([^"]+)"\]\{object-view-box:inset\(([^)]+)\)\}/g)];
 const expected=["iya_fc.png","iya_fc2.png","zev_fc.png","zev_fc2.png","elfin_fc.png","elfin_fc2.png","gra_fc.png","gra_fc2.png","gra_s_fc2.png","zev_s_fc.png","astral_fc.png","astral_fc2.png","astral_s_fc.png","astral_s_fc2.png","val_fc.png","val_fc2.png"];
 assert.deepEqual(crops.map(m=>m[1]).sort(),expected.sort());
 const allPaths=r.icons.flatMap(i=>i.paths);
 for(const [,name,insets] of crops){
   assert(allPaths.includes('images/chars/'+name),name);
   const v=insets.split(' ').map(parseFloat);
   assert(v.length===4&&v.every(x=>Number.isFinite(x)&&x>=0&&x<50),name);
   assert(Math.abs(v[0]+v[2]-v[1]-v[3])<.003,'non-square crop '+name);
 }
 console.log('PASS: all 16 circular crop targets are valid, including both .ci and .ci2');
 if(process.argv.includes('--preview'))fs.writeFileSync(path.join(__dirname,'../../preview-data.json'),JSON.stringify(r));console.log(JSON.stringify({version:r.version,skinPaths:r.skinPaths.length,iconVariants:r.icons.length,forms:r.forms.length,news:r.news.map(x=>x.k)}));console.log('PASS: price, shop, double purchase, 7 skin paths, four form previews, no combat or save mutation, 9 news entries, 29 portrait variants / 58 normal-damage states');
 }finally{env.dispose()}})().catch(e=>{console.error(e);process.exitCode=1});



