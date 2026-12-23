/* v1031: 操作を軽くする（ユーザーの指示「もっさり感をなくしたい、操作・認識をストレスフリーに」）
   1. 先行入力：敵が動いている間などに押したカード・シャッフルを覚えておき、動けるようになった瞬間に使う
   2. 押し漏れの救済：押している間に画面が描き直されて消えた押下を、同じボタンが同じ場所にあれば押したことにする */
(()=>{
const auto=()=>window.__fsim||window.AI?.on||window.RPV||window.TUT;
let Q=null;
const waiting=()=>typeof B!=='undefined'&&B&&B.hand&&!B.over&&(B.lock||B.anim);
const mark=()=>{const c=[...document.querySelectorAll('.arena .hand .card2')];c.forEach((e,i)=>e.classList.toggle('mfNext',!!Q&&Q.i===i))};
const hold=(i,run)=>{if(auto()||!waiting())return false;if(i!=null){const c=mk(B.hand[i]);if(c.mp>G.mp||fLock(c))return false}Q={b:B,h:B.hand,i,run,t:performance.now()};mark();return true};
const ready=()=>{
 {const f=tap;tap=function(i){if(hold(i,()=>f(i)))return;Q=null;return f.apply(this,arguments)}}
 {const f=doShuf;doShuf=function(){if(!(B&&B.noShuf)&&hold(null,()=>f()))return;Q=null;return f.apply(this,arguments)}}
};
document.readyState==='complete'?ready():window.addEventListener('load',ready);
setInterval(()=>{if(!Q)return;
 if(typeof B==='undefined'||B!==Q.b||B.hand!==Q.h||B.over||performance.now()-Q.t>4000){Q=null;mark();return}
 if(waiting()){mark();return}
 const run=Q.run;Q=null;run();
},16);

let D=null;
const btn=e=>e&&e.closest&&e.closest('[onclick]');
const same=()=>typeof B!=='undefined'&&B?B.hand:null;
window.addEventListener('pointerdown',e=>{D=null;if(!e.isTrusted||e.button)return;const el=btn(e.target);if(el&&!el.disabled)D={el,oc:el.getAttribute('onclick'),t:e.timeStamp,x:e.clientX,y:e.clientY,id:e.pointerId,h:same(),m:mode,ok:0}},true);
window.addEventListener('click',e=>{if(D&&e.isTrusted&&btn(e.target)?.getAttribute('onclick')===D.oc)D.ok=1},true);
window.addEventListener('pointerup',e=>{const d=D;if(!d||!e.isTrusted||e.pointerId!==d.id||d.el.isConnected||e.timeStamp-d.t>380||Math.hypot(e.clientX-d.x,e.clientY-d.y)>24)return;
 const el=btn(document.elementFromPoint(e.clientX,e.clientY));
 if(!el||el.disabled||el.getAttribute('onclick')!==d.oc||d.h!==same()||d.m!==mode)return;
 setTimeout(()=>{if(!d.ok&&el.isConnected)el.click()},30);
},true);
})();
