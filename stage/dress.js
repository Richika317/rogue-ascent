/* v1024：画面ごとの見た目（金の枠・宝石の飾り）。位置や大きさは変えず、見た目だけを整える。 */
(function(){
const GOLD='#caa367';
const CORNER=`linear-gradient(135deg,#fff1bc 0 2px,transparent 2px) left 4px top 4px/8px 8px no-repeat,linear-gradient(225deg,#fff1bc 0 2px,transparent 2px) right 4px top 4px/8px 8px no-repeat,linear-gradient(45deg,#b98749 0 2px,transparent 2px) left 4px bottom 4px/8px 8px no-repeat,linear-gradient(315deg,#b98749 0 2px,transparent 2px) right 4px bottom 4px/8px 8px no-repeat`;
const NAVY=`linear-gradient(180deg,#ffffff12 0%,transparent 49%,#00000019 50%,#00000026 100%),linear-gradient(100deg,#101b2a,#1b344c 50%,#101b2a)`;

/* ボタンをタイトルと同じ金の枠の作りに（キャラ選択の戻る・キャラ紹介へと同じ .sbtn） */
const dress=window.mfDress=(b,kind,mark)=>{if(!b||b.classList.contains('sbtn'))return b;const raw=b.textContent.trim(),txt=raw.replace(/^[^\p{L}\p{N}]+/u,'')||raw;
 b.parentElement&&b.parentElement.classList.add('mfx');b.classList.add('sbtn');b.dataset.sb=kind||'back';if(mark)b.style.setProperty('--sb-mark',JSON.stringify(mark));
 b.innerHTML='<span class=sb-icon></span><span class=sb-label></span>';b.querySelector('.sb-label').textContent=txt;return b};
const wrap=(name,after)=>{const f=window[name];if(typeof f!=='function'||f.__mfd)return false;const g=function(){const r=f.apply(this,arguments);try{after.apply(this,arguments)}catch(e){}return r};g.__mfd=1;window[name]=g;try{eval(name+'=g')}catch(e){}return true};
const ready=fn=>document.readyState==='loading'?document.addEventListener('DOMContentLoaded',fn):fn();
ready(()=>{
 /* 奇跡の石ショップ */
 wrap('stoneShop',()=>{const sc=document.getElementById('ssc');if(!sc)return;const app=sc.parentElement,head=app.querySelector(':scope>div:first-child');
  app.classList.add('ssApp');if(head){head.classList.add('ssHead');dress(head.querySelector('button'),'back')}
  app.querySelector('.sstabs')?.classList.add('mfTabs');
  sc.dataset.tab=(typeof STAB!=='undefined'&&STAB)||'ch';
  sc.querySelectorAll('button:has(img.gem)').forEach(b=>b.classList.add('mfPrice'))});
});

const css=document.createElement('style');
css.textContent=`
/* タイトルの左上・右上のボタンとチュートリアル */
html body .ttl .svbtn,html body .ttl>button[onclick^="tutStart"]{
 border:1px solid ${GOLD}!important;border-radius:7px!important;color:#fff0cb!important;opacity:1!important;
 background:${CORNER},${NAVY}!important;
 box-shadow:0 3px 8px #000a,inset 0 0 0 2px #10121cc9,inset 0 1px 3px #fff2c8aa,inset 0 -3px 7px #0009!important;
 text-shadow:0 1px 3px #000c;font-family:"Noto Serif JP","Hiragino Mincho ProN","Yu Mincho",serif;letter-spacing:.04em;font-weight:700}
html body .ttl .svbtn:hover,html body .ttl>button[onclick^="tutStart"]:hover{filter:brightness(1.18)}
html body .ttl .svbtn:active,html body .ttl>button[onclick^="tutStart"]:active{filter:brightness(.92)}
html body .ttl .svbtn[onclick^="saveIO"]{background:${CORNER},linear-gradient(180deg,#ffffff12 0%,transparent 49%,#00000019 50%,#00000026 100%),linear-gradient(100deg,#13281f,#21473a 50%,#13281f)!important}
html body .ttl>button[onclick^="tutStart"] small{color:#ffd98a!important}
html body .ttl .stonebtn{border:2px solid ${GOLD}!important;box-shadow:0 0 0 2px #10121cc9,0 0 0 3px #cba66b77,0 4px 14px #000b,0 0 16px #6cc8ff40,inset 0 1px 4px #fff2c8aa!important}

/* 奇跡の石ショップ */
.ssApp .ssHead h2{font-family:"Noto Serif JP","Hiragino Mincho ProN","Yu Mincho",serif;color:#ffe2a5!important;letter-spacing:.08em;text-shadow:0 2px 8px #000}
.ssApp .ssHead button.sbtn{min-width:8.5em}
.mfTabs>button{border:1px solid #9c7c4e!important;border-radius:7px 7px 3px 3px!important;color:#e9dcc0!important;font-family:"Noto Serif JP","Hiragino Mincho ProN","Yu Mincho",serif;font-weight:700;letter-spacing:.04em;
 background:${NAVY}!important;box-shadow:0 2px 5px #0008,inset 0 1px 2px #fff2c855!important}
.mfTabs>button.on{border-color:#f0cf86!important;color:#fff4d6!important;background:linear-gradient(180deg,#ffffff14 0%,transparent 49%,#00000019 50%,#00000026 100%),linear-gradient(100deg,#391c26,#813b36 50%,#391c26)!important;box-shadow:0 0 10px #e9bf7566,inset 0 1px 3px #ffe9b9!important}
html body #app #ssc .panel{border:1px solid #9c7c4e!important;border-image:none!important;border-radius:9px!important;
 background:${CORNER},linear-gradient(160deg,rgba(18,30,48,.92),rgba(9,14,26,.92))!important;box-shadow:0 3px 8px #0009,inset 0 0 0 1px #10121cc9,inset 0 1px 2px #fff2c844!important}
html body #app #ssc .panel.ssown{border-color:#5f8a6a!important}
#ssc .ssgh{border-left:0!important;padding:4px 12px!important;font-family:"Noto Serif JP","Hiragino Mincho ProN","Yu Mincho",serif;color:#ffe2a5;letter-spacing:.06em;
 background:linear-gradient(90deg,#caa36740,#caa36712 60%,transparent)!important;border-bottom:1px solid #caa36788;border-radius:4px 4px 0 0}
#ssc .ssgh::before{content:"";width:7px;height:7px;transform:rotate(45deg);border:1px solid #f6d79d;background:linear-gradient(135deg,#fdf4ce,#df7f55 53%,#533a29);align-self:center;flex:none}
#ssc button.mfPrice{border:1px solid ${GOLD}!important;border-radius:999px!important;color:#fff0cb!important;font-weight:800;padding:5px 12px!important;white-space:nowrap;
 background:linear-gradient(180deg,#ffffff18,transparent 50%,#00000022),linear-gradient(100deg,#2a2210,#5a4618 50%,#2a2210)!important;box-shadow:0 2px 5px #000a,inset 0 1px 2px #fff2c8aa!important}
#ssc button.mfPrice:disabled{filter:grayscale(.7) brightness(.7)}
#ssc button.mfPrice:not(:disabled):hover{filter:brightness(1.2)}
#ssc .sst>b{word-break:keep-all;overflow-wrap:anywhere}
html:not(.vport) #ssc[data-tab=ac]{grid-template-columns:repeat(auto-fill,minmax(330px,1fr))!important}
html.vport #ssc[data-tab=ac]{grid-template-columns:1fr!important}
#ssc[data-tab=ac] .panel{align-items:center!important}
`;
document.head.append(css);
})();
