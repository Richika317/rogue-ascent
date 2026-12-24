/* v1025: 模擬戦闘の「戦うボスを選ぶ」。左に階の一覧、うしろにそのボスの舞台と大きな絵、右に特徴・カード・決定ボタン。
   選ぶだけでは画面を作り直さず、中身だけ入れ替える（一覧の位置が動かない）。戦い方・記録は変えない（simGo のまま）。 */
(()=>{
const T=()=>({en:{t:'Choose a boss',f:'F',tr:'Trait',c:'Cards',go:'Fight this boss',un:'Not met yet'},zh:{t:'选择首领',f:'层',tr:'特性',c:'使用的卡牌',go:'挑战这个首领',un:'尚未遇到'},ko:{t:'보스 선택',f:'층',tr:'특징',c:'사용하는 카드',go:'이 보스와 싸우기',un:'아직 만나지 않음'}})[document.documentElement.lang]||{t:'戦うボスを選ぶ',f:'階',tr:'特徴',c:'使うカード',go:'このボスと戦う',un:'まだ会っていない相手'};
const BG=['golem','orc','boss_dragon','boss_skel2','boss_dk2','boss_ice2','boss_thunder2','boss_fallen2','boss_shadow2','boss_lord2'];
/* 一覧の丸い顔：絵の中の顔の位置（横%・縦%・拡大） */
const FC=[[46,26,250],[62,24,280],[50,26,330],[50,16,330],[50,14,360],[50,15,360],[50,34,290],[50,17,400],[50,16,330],[50,15,420]];
const src=b=>`images/enemies/${b[1].slice(4)}${b[1].includes('.')?'':'.png'}`;
let last=0;
const seen=k=>{try{return seenE(BOSS[k][0])||(SV.hist||[]).some(x=>historyFloor(x)>=(k+1)*10)}catch(e){return true}};
const cards=k=>{try{const b=BOSS[k],fl=(k+1)*10,st=eSt(0,fl,0,1,b[0]),r=1+((1+(fl+1)*.045)*1.3-1)*.5*1.3;
 return{hp:st.hp,mp:st.mp,h:[k,...(royalIDs[b[0]]||[])].map(i=>{const c=bspCard(i,r);return cardH(c,c.v,zc(c,c.v))}).join('')+st.cards.map(c=>cardH(c,c.v,zc(c,c.v))).join('')}}catch(e){return{h:''}}};
function pick(i,k,first){const root=document.querySelector('.sbx');if(!root)return;last=k;const t=T(),b=BOSS[k],sn=seen(k),nm=sn?b[0]:'？？？';
 root.querySelectorAll('.sbR').forEach((e,j)=>{e.classList.toggle('on',j===k);e.setAttribute('aria-pressed',j===k)});
 document.body.dataset.bg='sbx';document.body.style.setProperty('--sbbg',`url(images/bg/${BG[k]}.jpg)`);try{AR_BG()}catch(e){}
 const art=root.querySelector('.sbA');art.classList.toggle('unk',!sn);art.innerHTML=`<img src="${src(b)}" alt="" draggable=false>`;
 const d=sn?cards(k):{h:''};
 root.querySelector('.sbP').innerHTML=`<div class=sbN><small>${(k+1)*10}${t.f}</small><b>${nm}</b></div>${sn?`<div class=sbS><span class=hp>HP <b>${d.hp??''}</b></span><span class=mp>MP <b>${d.mp??''}</b></span></div><div class=sbT><small>${t.tr}</small><span>${bossTrait[k]||''}</span></div><div class=sbC><small>${t.c}</small><div class="grid sbG">${d.h}</div></div>`:`<div class=sbT><span>${t.un}</span></div>`}<button class=pri onclick="simGo('${i}',${k+1})">${t.go}</button>`;
 const go=root.querySelector('.sbP>button');window.mfDress&&mfDress(go,'go','⚔');
 try{Stage.translate(root.querySelector('.sbP'));Stage.translate(root.querySelector('.sbL'))}catch(e){}
 const on=root.querySelectorAll('.sbR')[k],L=root.querySelector('.sbL');
 if(first&&on){L.scrollTop=Math.max(0,on.offsetTop-L.clientHeight/2+on.offsetHeight/2);L.scrollLeft=Math.max(0,on.offsetLeft-L.clientWidth/2+on.offsetWidth/2)}
}
window.mfBoss=pick;
if(typeof simBoss==='function'){simBoss=function(i){const x=hx(i);if(!x)return;SIM={i};setMode('title');const t=T();
 ui(`<div class="mfHstHead sbH"><h2 class=k style="margin:0">⚔ ${t.t}</h2><small>${CH[x.ch].n} Lv${x.lv}</small><span style="flex:1"></span><button onclick=simScr()>戻る</button></div>
 <div class=sbx><div class=sbL>${BOSS.map((b,k)=>{const s=seen(k),f=FC[k];return`<button type=button class="sbR${s?'':' unk'}" onclick="mfBoss('${i}',${k})"><i style="${s?`background-image:url(${src(b)});background-size:${f[2]}% auto;background-position:${f[0]}% ${f[1]}%`:''}"></i><span><small>${(k+1)*10}${t.f}</small><b>${s?b[0]:'？？？'}</b></span></button>`}).join('')}</div><div class=sbA></div><div class=sbP></div></div>`);
 window.mfDress&&mfDress(document.querySelector('.sbH button'),'back');
 pick(i,Math.min(last,BOSS.length-1),1)};window.simBoss=simBoss}
const css=document.createElement('style');css.textContent=`
body[data-bg=sbx]{background:linear-gradient(rgba(5,8,16,.12),rgba(5,8,16,.45)),var(--sbbg,none) center/cover no-repeat fixed,#0a0f1a!important}
#app:has(>.sbx){height:calc(100*var(--vh))!important;min-height:0!important;box-sizing:border-box!important;max-width:none!important;display:flex!important;flex-direction:column;position:relative;overflow:hidden!important}
.sbH{display:flex;gap:10px;align-items:center;position:relative;z-index:3;flex:none}
html body #app>.sbx{flex:1 1 0!important;min-height:0!important;height:0;max-height:none!important}
.sbx{position:relative;display:grid;grid-template-rows:minmax(0,1fr);grid-template-columns:clamp(170px,calc(20*var(--vw)),236px) minmax(0,1fr) minmax(0,min(34%,400px));gap:12px;margin-top:8px}
.sbL{position:relative;z-index:2;overflow-y:auto;overscroll-behavior:contain;display:flex;flex-direction:column;gap:6px;padding:4px 8px 4px 2px}
html body #app .sbR{position:relative;flex:0 0 auto;display:flex!important;align-items:center;gap:10px;text-align:left;width:100%;min-height:0!important;margin:0!important;padding:5px 10px 5px 6px!important;border:1px solid #8b7147!important;border-radius:8px!important;color:#e9dfc8!important;
 background:linear-gradient(100deg,rgba(12,20,34,.88),rgba(18,32,50,.72))!important;box-shadow:0 2px 6px #0008!important;transition:translate .15s,filter .15s}
html body #app .sbR>i{flex:none;width:46px;height:46px;border-radius:50%;border:2px solid #caa367;background:#0a0f1a no-repeat;box-shadow:0 0 0 1px #10121c,0 1px 5px #000b}
.sbR>span{display:flex;flex-direction:column;min-width:0;line-height:1.2}.sbR small{font-size:11px;color:#d9b676}.sbR b{font-size:15px;white-space:nowrap}
@media(hover:hover){html body #app .sbR:hover{filter:brightness(1.2);translate:3px 0}}
html body #app .sbR.on{border:2px solid #f0cf86!important;color:#fff4d6!important;background:linear-gradient(100deg,rgba(92,26,28,.95),rgba(150,52,42,.82) 60%,rgba(60,22,28,.7))!important;box-shadow:0 0 14px #e9bf7566!important}
.sbR.unk>i{background:#000!important;border-color:#4a3f2a!important}
.sbA{position:absolute;z-index:1;inset:0;left:clamp(120px,calc(14*var(--vw)),190px);right:min(26%,310px);display:flex;align-items:center;justify-content:center;pointer-events:none}
.sbA img{max-width:112%;height:100%;object-fit:contain;filter:drop-shadow(0 12px 22px #000c);animation:sbIn .45s cubic-bezier(.2,.75,.25,1) both}
.sbA.unk img{filter:brightness(0)}
@keyframes sbIn{from{opacity:0;scale:.94;translate:26px 0}to{opacity:1;scale:1;translate:0 0}}
@media(prefers-reduced-motion:reduce){html:not(.stageFX) .sbA img{animation:none}}
.sbP{position:relative;z-index:2;grid-column:3;align-self:end;max-height:100%;display:flex;flex-direction:column;overflow:hidden;box-sizing:border-box;padding:14px 16px;border:1px solid #caa367;border-radius:12px;color:#f3ead6;
 background:radial-gradient(ellipse 80% 40% at 50% 0%,#caa36726,transparent 70%),linear-gradient(170deg,rgba(14,24,40,.9),rgba(7,11,20,.93));box-shadow:0 8px 28px #000b,inset 0 0 0 2px #10121cc9,inset 0 0 0 3px #cba66b55}
.sbN{display:flex;align-items:baseline;gap:12px;border-bottom:1px solid #caa36788;padding-bottom:6px}.sbN small{color:#d9b676;font-size:15px}.sbN b{font-size:clamp(20px,calc(4.2*var(--vh)),30px);color:#ffe6a6;letter-spacing:.06em;white-space:nowrap;text-shadow:0 2px 6px #000}
.sbS{display:flex;gap:18px;margin:8px 0 4px;font-size:14px}.sbS .hp{color:#ff9a8c}.sbS .mp{color:#8ec4ff}.sbS b{color:#fff;font-size:17px}
.sbT{margin:6px 0;line-height:1.5;word-break:auto-phrase}.sbT small,.sbC small{display:block;color:#d9b676;font-size:12px}
.sbC{flex:0 1 auto;min-height:0;display:flex;flex-direction:column}.sbC .sbG{overflow-y:auto;min-height:0;max-height:none!important;display:grid!important;grid-template-columns:repeat(5,minmax(0,1fr))!important;gap:6px!important;margin-top:4px}
.sbP>button.sbtn{display:grid!important;width:100%!important;margin:12px 0 0!important;min-height:46px;flex:none}.sbN,.sbS,.sbT{flex:none}
html.vport .sbx{grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1fr) auto auto;gap:8px}
html.vport .sbA{position:relative;inset:auto;left:auto;right:auto;grid-row:1;min-height:0;overflow:visible}
html.vport .sbA img{position:absolute;height:auto;width:auto;max-width:118%;max-height:100%;inset:0;margin:auto}
html.vport .sbL{grid-row:2;flex-direction:row;overflow-x:auto;overflow-y:hidden;padding:2px 2px 6px;gap:6px}
html.vport body #app .sbR{width:auto!important;flex-direction:column;gap:2px;padding:5px 6px!important;text-align:center;min-width:calc(19*var(--vw))}
html.vport .sbR b{font-size:11px}html.vport .sbR>span{align-items:center}@media(hover:hover){html.vport body #app .sbR:hover{translate:none}}
html.vport .sbP{grid-column:1;grid-row:3;max-height:calc(44*var(--vh))}
html.vport .sbC .sbG{grid-template-columns:repeat(6,minmax(0,1fr))!important}
`;document.head.append(css);
})();
