const m=require('/tmp/mkjobs.js'),fs=require('fs');const PH=['war','gard'],CH=['war','mage','gard','val','priest','wulf'];const SPB={war:'sp_w2',mage:'sp_m3',gard:'sp_d1',val:'sp_v3',priest:'sp_p1',wulf:'sp_u1'};
const add=(d,x,n)=>{const o=d.map(y=>[...y]);let r=n;const at=o.filter(y=>/^a\d/.test(y[0]));while(r>0){at.sort((p,q)=>q[1]-p[1]);at[0][1]--;r--}o.push([x,n]);return o.filter(y=>y[1]>0)};
const sub=(d,a,b)=>d.map(([k,n])=>[a==k?b:k,n]);
const V={base:d=>d};for(const k of 'a24 a14 a15 a16 a17 a9 w1 a18 a19 a20 a21 gl1 gl2 gd1 a22 a23 h4 h5 du2 mb1 po2 pa1 ctr1 grv1'.split(' '))V[k]=d=>add(d,k,2);V.H2=d=>sub(d,'h1','h2');V.D3=d=>sub(d,'d1','d3');V.D2=d=>sub(d,'d1','d2');
const keys=JSON.parse(fs.readFileSync('/tmp/lst.json')).all.map(x=>x[0]);for(const k in V)if(!keys.includes(k)&&!/^(base|H2|D\d)$/.test(k))delete V[k];
const Q=[[],[]];let i=0;for(const ch of CH){const d=m.deck(ch,{dn:3,b:1,h:6,d:2});for(const t in V)Q[i++%2].push({tag:t,ch,sp:SPB[ch],deck:V[t](d),n:8,seed:940+i,plan:'tank',mk:1.6})}
Q.forEach((q,i)=>fs.writeFileSync('/tmp/y'+i+'.json',JSON.stringify(q)));console.log(Q.map(q=>q.length),Object.keys(V).length)
