const m=require('/tmp/mkjobs.js'),fs=require('fs');const L={war:'w',mage:'m',priest:'p',rogue:'r',val:'v',gra:'x',ast:'a',gori:'g',far:'f',gard:'d',wulf:'u'};const Q=[[],[]];let i=0;
for(const ch in L){const b=ch=='gori'?{dn:0,b:0,h:0,d:8}:ch=='ast'?{dn:3,b:1,h:0,d:4}:{dn:3,b:1,h:6,d:2};for(const k of [1,2,3])Q[i%2].push({tag:'sp'+k,ch,sp:'sp_'+L[ch]+k,deck:m.deck(ch,b),n:20,seed:900,plan:'tank'});i++}
Q.forEach((q,i)=>fs.writeFileSync('/tmp/s'+i+'.json',JSON.stringify(q)))
