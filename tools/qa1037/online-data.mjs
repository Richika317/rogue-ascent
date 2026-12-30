// みんなの履歴：ほかの人の記録に、変な名前・知らないキャラやカード・欠けたデータ・HTML が入っていても、壊れず・HTMLとして動かないか。サーバーはまね
const {chromium}=await import(process.env.PW||'playwright').then(m=>m.default||m);const base=process.env.BASE||'http://127.0.0.1:8078/',OUT=process.env.OUT||'/tmp/mf-qa/';let ng=0;
const b=await chromium.launch({args:['--no-proxy-server','--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1','--mute-audio']});
for(const [w,h] of [[1280,720],[375,667]]){const c=await b.newContext({viewport:{width:w,height:h},serviceWorkers:'block',locale:'ja-JP',acceptDownloads:true});await c.route('**/*',r=>/^(http:\/\/127|blob:|data:)/.test(r.request().url())?r.continue():r.abort());const p=await c.newPage(),er=[];p.on('pageerror',e=>er.push((e.stack||e.message).split('\n').slice(0,3).join(' | ')));
 await p.goto(base+'?lite&nointro');await p.waitForFunction(()=>typeof showTitle=='function'&&document.querySelector('.ttl'),null,{timeout:60000});await p.waitForTimeout(1200);
 const R=await p.evaluate(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));document.querySelectorAll('#nmd').forEach(x=>x.remove());window.XSS=[];
  const X=k=>`<img src=x onerror="window.XSS.push('${k}')">'"\`&amp;`;SV.name='A';SV.tutDone=1;SV.share=true;G=null;S.ch='war';start();G.lv=30;G.floor=40;const base=mkHistObj(0,1);G=null;
  const T=[['ふつう',{}],['HTMLの名前',{name:X('name'),cm:X('cm'),kn:X('kn'),kc:X('kc'),ke:X('ke')}],['HTMLの中身',{ch:'war',spe:X('spe'),deck:[X('deck'),'a1'],acc:[X('acc'),null,null,null],inv:[X('inv')],rp:[{f:X('rpf'),n:X('rpn')}],rpOk:1,kcd:{id:X('kcd'),n:X('kcdn'),t:'atk',v:X('v'),ct:X('ct'),e:X('e')}}],['HTMLの数字',{lv:X('lv'),gold:X('gold'),f:X('f'),hp:X('hp'),mp:X('mp'),st:X('st'),kd:X('kd'),ct:X('ctm')}],['知らないキャラ',{ch:'future',spe:'sp_zz',spl:{sp_zz:3},deck:['zz9+3','a1'],acc:['newring']}],['欠けた',{deck:null,acc:null,spl:null,inv:null,name:null,rp:null,ch:null}],['数字が文字',{lv:'30',f:'39',ct:'x',deck:'a1,a2'}],['idがHTML',{id:X('id'),uid:X('uid')}]];
  const out=[];
  const runs=T.map(([n,o],i)=>({...JSON.parse(JSON.stringify(base)),id:'r'+i,uid:'u'+i,name:'P'+i,t:Date.now()-i*1e5,...o}));ON.uid=ON.suid='me';ON.canW=true;ON.players={u1:X('players')};ON.pstat={u0:{ttl:X('ttl')},u1:{ttl:'clr1',cw:{war:X('cw')},pt:X('pt')},u2:{ttl:'clr1'}};
  const db={doc:q=>({set:async()=>{},get:async()=>({exists:false,data:()=>null})}),collection:n=>{const o={orderBy:()=>o,limit:()=>o,where:()=>o,get:async()=>({docs:(n=='runs'?runs:[]).map(r=>({id:r.id,data:()=>r}))}),onSnapshot:f=>{f({docs:(n=='runs'?runs:[]).map(r=>({id:r.id,data:()=>r}))});return()=>{}}};return o}};onInit=async()=>(ON.db=db);
  try{await onlScr()}catch(e){out.push('一覧 '+e.message)}await W(900);const got=ON.runs.slice();out.push('受け取り '+got.length);
  for(const fn of ['onlRender','onlDraw','onlList'])if(typeof window[fn]=='function')try{window[fn]()}catch(e){out.push(fn+' '+e.message)}
  await W(300);out.push('一覧の行 '+document.querySelectorAll('#app [onclick^="onlOpen"]').length);const list=document.querySelector('#app').innerText.length;
  for(const [i,[n]] of T.entries()){if(!got[i]||!CH[got[i].ch])continue;ON.runs=got.slice();try{onlOpen(got[i].id);await W(250);document.querySelector('button[onclick^="rpPick"]')?.click();await W(100);if(/undefined|NaN|\[object/.test(document.querySelector('#app').innerText))out.push('文字 '+n+' '+document.querySelector('#app').innerText.match(/.{0,20}(undefined|NaN|\[object).{0,20}/)[0])}catch(e){out.push(n+' '+e.message)}
   try{const f=document.querySelector('button[onclick^="onlSave"]');f&&f.click();await W(150)}catch(e){out.push('保存 '+n+' '+e.message)}
   try{if(document.querySelector('.rshare')){await resShare(1);await W(200)}}catch(e){out.push('画像 '+n+' '+e.message)}}
  try{histScr();await W(400)}catch(e){out.push('自分の履歴 '+e.message)}
  await W(500);return{out,xss:[...new Set(XSS)],list}});
 await p.screenshot({path:`${OUT}od_${w}.jpg`,type:'jpeg',quality:60});const bad=R.xss.length||er.length||R.out.some(x=>!/^(一覧の行 6|受け取り 8)$/.test(x));if(bad)ng++;console.log(bad?'NG':'ok',w+'x'+h,JSON.stringify(R),[...new Set(er)].slice(0,6).join('\n   '));await c.close()}
console.log(ng?'NG '+ng:'all ok');await b.close();
