import sys,subprocess
for v in ('now','smart'):
    d='/tmp/bt_'+v;p=d+'/index.html'
    if v=='smart':subprocess.check_call(['python3','/tmp/wt/tools/hl/learn/v1049-balance/counter-ai.py',p])
    s=open(p).read()
    add='''
{/* 測定用の記録（乱数は使わない） */
window.__L=[];let R=null;const cur=()=>window.__L[window.__L.length-1];
const _st=start;start=function(){window.__L.push({w:{},b:[]});return _st.apply(this,arguments)};
const _ch=choose;choose=function(i){try{const o=G.opts[i],c=cur();if(o&&!o.used&&!G.lock)c.w[o.k]=(c.w[o.k]||0)+1}catch(e){}return _ch.apply(this,arguments)};
const _f=fight;fight=function(){const r=_f.apply(this,arguments);try{R={f:G.floor,n:B.e.bn||B.e.n.replace(/（.*/,''),b:B.e.boss?1:B.e.mini?2:0,lv:G.lv,mx:maxHP(),h0:G.hp,g:G.gold,eh:B.e.max,t0:FSIM.vt,p:{},e:{},r:0};B.__R=R;cur().b.push(R)}catch(e){window.__Le=String(e)}return r};
const _a=act;act=function(c,P){const q=B&&B.__R;if(!q)return _a.apply(this,arguments);const h=G.hp,b=B.pB||0,eh=B.e.hp,eb=B.eB||0,pp=B.S.p.poison||0,ep=B.S.e.poison||0,x=_a.apply(this,arguments);try{const o=P?q.p:q.e,k=P?(c.id||c.n):c.n,z=o[k]=o[k]||[0,0,0,0,0];z[0]++;z[1]+=Math.max(0,P?eh-B.e.hp:h-G.hp);z[2]+=Math.max(0,P?eb-(B.eB||0):b-(B.pB||0));z[3]+=Math.max(0,P?(B.pB||0)-b:(B.eB||0)-eb);z[4]+=Math.max(0,P?G.hp-h:B.e.hp-eh);if(B.fz)q[P?'pz':'ez']=(q[P?'pz':'ez']||0)+1;if(!P)q.last=c.n}catch(e){window.__Le=String(e)}return x};
const fin=v=>{const q=B&&B.__R;if(q&&!q.r){q.r=v;q.h1=G.hp;q.t1=FSIM.vt;q.pp=B.S&&B.S.p.poison||0;q.fi=B.e.fi||0}};
const _w=win;win=function(){try{fin(1)}catch(e){}return _w.apply(this,arguments)};const _d=playerDown;playerDown=function(){try{fin(-1)}catch(e){}return _d.apply(this,arguments)};const _l=lose;lose=function(){try{fin(-1)}catch(e){}return _l.apply(this,arguments)};
}
'''
    i=s.index('</script>',s.index('<script>'))
    s=s[:i]+add+s[i:];open(p,'w').write(s)
    q=d+'/tools/hl/run.js';r=open(q).read();a="res:FSIM.res.map(x=>({ch:x.ch,";assert r.count(a)==1
    r=r.replace(a,"le:window.__Le,ln:window.__L.length,res:FSIM.res.map((x,i)=>({log:window.__L[i],ch:x.ch,");open(q,'w').write(r)
