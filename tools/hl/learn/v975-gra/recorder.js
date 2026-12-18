// 測定用の記録。index.html の写しに挿し込んで使う（公開版には入れない）
window.__fl=[];{let cur=null,cb=null;const _a=act;act=function(c,P){
 if(!B||!B.e)return _a.apply(this,arguments)
 if(cb!==B){cb=B;cur={ch:G.ch,bn:B.e.bn,f:G.floor,lv:G.lv,hp0:G.hp/maxHP(),mh:maxHP(),mp0:G.mp/Math.max(1,maxMP()),dmg:{},hit:{},use:{},zz:0,acts:0,eacts:0,out:0};__fl.push(cur)}
 const e=B.e,sl=!!(B.S.p&&B.S.p.slp),h=G.hp,m=G.mp,eh=e.hp,fi=e.fi||0,bt0=B.bt||0,bsh=B.pB||0;const r=_a.apply(this,arguments);
 try{if(P){cur.acts++;const q=cur.pu=cur.pu||{};q[c.t]=(q[c.t]||0)+1;if(c.t=='sbk'){(cur.sb=cur.sb||[]).push([bsh,B.pB,e.hp<=0?1:0,h/maxHP(),cur.eacts])}if(bsh>B.pB&&c.t!='sbk')cur.psl=(cur.psl||0)+bsh-B.pB;if(/は寝ている/.test(r))cur.zz++;if(e.hp<eh)cur.out+=eh-e.hp}
 else{cur.eacts++;cur.abs=(cur.abs||0)+Math.max(0,bsh-(B.pB||0));const n=c.n;cur.use[n]=(cur.use[n]||0)+1;const d=h-G.hp+(G.ch=='ast'?m-G.mp:0);if(d>0){cur.dmg[n]=(cur.dmg[n]||0)+d;cur.hit[n]=Math.max(cur.hit[n]||0,d/maxHP())}}
 if(!P&&G.hp<=0&&h>0)cur.ko={n:c.n,from:h/maxHP(),d:(h-G.hp)/maxHP(),sl,fi:e.fi||0,r:String(r).slice(0,90)};cur.fi=e.fi||0;cur.ehp=e.hp/e.max;cur.t=Math.max(cur.t||0,B.bt||0);cur.hp=G.hp}catch(x){}
 return r}}
