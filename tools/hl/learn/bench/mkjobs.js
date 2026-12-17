const PH=['war','far','gard','wulf','slime','gra','gori','rogue'],SP={war:'sp_w2',mage:'sp_m1',priest:'sp_p1',rogue:'sp_r1',val:'sp_v1',gra:'sp_x3',ast:'sp_a1',slime:null,gori:'sp_g2',far:'sp_f3',gard:'sp_d3',wulf:'sp_u2'};
const atk=(ch,n)=>{const p=ch=='rogue'?['a10','a3','a10','a2','a10','a11']:PH.includes(ch)?['a3','a2']:['a5','a4','a11'];const o={};for(let i=0;i<n;i++){const k=p[i%p.length];o[k]=(o[k]||0)+1}return Object.entries(o)};
const mg=ch=>!PH.includes(ch);
exports.SP=SP;exports.deck=(ch,v)=>{const o={dn1:v.dn|0,d1:v.d|0,h1:v.h|0,du1:v.du|0,fz1:v.fz|0,po1:v.po|0};o[mg(ch)?'mu1':'ap1']=v.b|0;const s=Object.values(o).reduce((a,b)=>a+b,0);return [...atk(ch,20-s),...Object.entries(o).filter(x=>x[1]>0)]};
if(require.main===module){const fs=require('fs');const base={dn:2,b:2,h:4,d:2};const V={base:{},dn0:{dn:0},dn1:{dn:1},dn4:{dn:4},b0:{b:0},b1:{b:1},b4:{b:4},h2:{h:2},h6:{h:6},d0:{d:0},d5:{d:5},du2:{du:2},fz2:{fz:2},po2:{po:2}};
const Q=[[],[]];let i=0;for(const ch of Object.keys(SP)){const b=ch=='gori'?{dn:0,b:0,h:0,d:8}:ch=='ast'?{...base,h:0,d:4}:ch=='gra'?{...base,d:6,h:2}:base;const J=[];for(const t in V)J.push({tag:t,ch,sp:SP[ch],deck:exports.deck(ch,{...b,...V[t]}),n:12,seed:101});Q[i++%2].push(...J)}
fs.writeFileSync('/tmp/q0.json',JSON.stringify(Q[0]));fs.writeFileSync('/tmp/q1.json',JSON.stringify(Q[1]))}
