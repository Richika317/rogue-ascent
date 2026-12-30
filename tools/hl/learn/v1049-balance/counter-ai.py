import sys
p=sys.argv[1];s=open(p).read()
k='// 70〜100階のボス戦を自動で探索して見つけた'
assert s.count(k)==1
add='''{const _cc=scoreCard;scoreCard=function(c,ctx){let s=_cc(c,ctx);try{
 const rv=B.S.e.rv;if(rv&&ISATK(c)){const raw=Math.max(0,dmgOf(c,1)),eh=B.e.hp+(B.eB||0),add=Math.min(raw,eh)*(c.mg?.5:1);
  if(raw<eh){window.__ca=(window.__ca||0)+1;s-=add*rv.m*ctx.wH;if((rv.d+add)*rv.m>=(G.hp+(B.pB||0))*.8)s-=1e6}}
 const q=B.S.p.poison;if(c.t==='heal'&&q>0)s+=.3*q*(ctx.long?10:3)*ctx.wH;
}catch(e){window.__cerr=String(e)}return s}}
'''
open(p,'w').write(s.replace(k,add+k))
