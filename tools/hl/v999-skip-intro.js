'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),{boot}=require('./run');
(async()=>{
 const env=boot(path.join(__dirname,'../../index.html'),{norp:true});
 try{
  for(let i=0;i<200&&!env.W.TTL;i++)await new Promise(r=>setTimeout(r,20));
  const result=env.run(`(()=>{
    const check=(ok,msg)=>{if(!ok)throw Error(msg)};
    check(GVER==='v999','version');
    check(CHARACTER_INTRO_ENABLED===false,'intro bypass');
    check(typeof charIntro==='function'&&typeof stageIntro==='function','preserved intro functions');
    const before=JSON.stringify([CI,CAMS,CSE]),saved=JSON.stringify(SV);
    const origFade=fadeTo,origStart=start,origIntro=window.stageIntro,origS={...S},origTUT=window.TUT,origFS=window.__fsim;
    const starts=[];let intros=0;
    try{
     window.TUT=false;window.__fsim=false;
     fadeTo=cb=>cb();start=()=>starts.push([S.ch,S.d]);
     window.stageIntro=()=>{intros++;throw Error('unexpected intro')};
     for(const k of Object.keys(CH)){S.ch=k;S.step=2;S.d=9;selR()}
     check(starts.length===Object.keys(CH).length&&starts.every(([k,d])=>CH[k]&&d===0),'all characters route to start');
     check(intros===0,'intro played');
     check(JSON.stringify(SV)===saved,'save data changed by routing');
     check(JSON.stringify([CI,CAMS,CSE])===before,'intro data altered');
     start=origStart;S.ch='war';S.step=2;selR();
     check(G&&G.ch==='war'&&G.floor===1&&G.opts&&G.opts.length===3&&mode==='field','floor selection did not open');
     check(!document.getElementById('ci'),'intro view present');
     check(document.getElementById('app').innerHTML.includes('choose('),'route buttons missing');
     check(JSON.stringify([CI,CAMS,CSE])===before,'intro data changed after start');
     return {version:GVER,characters:starts.length,introCalls:intros,floor:G.floor,choices:G.opts.length,mode};
    }finally{fadeTo=origFade;start=origStart;window.stageIntro=origIntro;Object.assign(S,origS);window.TUT=origTUT;window.__fsim=origFS}
  })()`);
  assert.equal(env.errs.length,0,env.errs.join('\n'));
  console.log(JSON.stringify(result));console.log('PASS: all characters skip intro, floor 1 selection renders 3 choices, intro data and saved account unchanged by route');
 }finally{env.dispose()}
})().then(()=>process.exit(0),e=>{console.error(e);process.exit(1)});
