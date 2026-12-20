'use strict';
const assert=require('node:assert/strict'),fs=require('fs'),path=require('path');const {boot}=require('./run');
(async()=>{const env=boot(path.join(__dirname,'../../index.html'),{norp:true});try{
 for(let i=0;i<200&&!env.W.TTL;i++)await new Promise(r=>setTimeout(r,20));
 const r=env.run(`(()=>{
 const assert=(ok,msg)=>{if(!ok)throw Error(msg)};
 assert(!!CH.noct,'noct character');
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
 return{version:GVER,price:SKN.noct_s.c,skinPaths,news,forms,shop:shop.match(/<div class="panel sskin[^>]*">(?:(?!<div class="panel sskin)[\\s\\S])*?skBuy\\('noct_s'\\)[\\s\\S]*?<\\/div>/)?.[0]||shop};
 })()`);
 assert.equal(r.version,'v997');assert.equal(env.errs.length,0,env.errs.join('\n'));for(const p of r.skinPaths)assert(fs.existsSync(path.join(__dirname,'../..',p)),p);
 if(process.argv.includes('--preview'))fs.writeFileSync(path.join(__dirname,'../../preview-data.json'),JSON.stringify(r));console.log(JSON.stringify({version:r.version,skinPaths:r.skinPaths.length,forms:r.forms.length,news:r.news.map(x=>x.k)}));console.log('PASS: price, shop, double purchase, 7 skin paths, four form previews, no combat or save mutation, 9 news entries');
 }finally{env.dispose()}})().catch(e=>{console.error(e);process.exitCode=1});



