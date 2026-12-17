import sys
# 使い方: inst.py 出力名 [変更前 変更後]...
s=open('/home/claude/rogue-ascent/index.html',encoding='utf8',newline='').read()
a=sys.argv[2:]
for i in range(0,len(a),2):
    assert s.count(a[i])==1,(a[i][:60],s.count(a[i])); s=s.replace(a[i],a[i+1])
snip=r"""
window.__fl=[];{let cur=null,cb=null;const _a=act;act=function(c,P){
 if(!B||!B.e||!B.e.boss)return _a.apply(this,arguments)
 if(cb!==B){cb=B;cur={ch:G.ch,bn:B.e.bn,f:G.floor,lv:G.lv,hp0:G.hp/maxHP(),mh:maxHP(),mp0:G.mp/Math.max(1,maxMP()),dmg:{},hit:{},use:{},zz:0,acts:0,eacts:0,out:0};__fl.push(cur)}
 const e=B.e,sl=!!(B.S.p&&B.S.p.slp),h=G.hp,m=G.mp,eh=e.hp,fi=e.fi||0,bt0=B.bt||0;const r=_a.apply(this,arguments);
 try{if(P){cur.acts++;if(/は寝ている/.test(r))cur.zz++;if(e.hp<eh)cur.out+=eh-e.hp}
 else{cur.eacts++;const n=c.n;cur.use[n]=(cur.use[n]||0)+1;const d=h-G.hp+(G.ch=='ast'?m-G.mp:0);if(d>0){cur.dmg[n]=(cur.dmg[n]||0)+d;cur.hit[n]=Math.max(cur.hit[n]||0,d/maxHP())}}
 if(!P&&G.hp<=0&&h>0)cur.ko={n:c.n,from:h/maxHP(),d:(h-G.hp)/maxHP(),sl,fi:e.fi||0,r:String(r).slice(0,90)};cur.fi=e.fi||0;cur.ehp=e.hp/e.max;cur.t=Math.max(cur.t||0,B.bt||0);cur.hp=G.hp}catch(x){}
 return r}}
"""
i=s.index('\n<script>');j=s.index('</script>',i)
s=s[:j]+snip+s[j:]
open('/tmp/v/'+sys.argv[1]+'.html','w',encoding='utf8',newline='').write(s)
