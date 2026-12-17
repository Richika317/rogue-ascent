const fs=require('fs');const R=process.argv.slice(2).flatMap(f=>{try{return JSON.parse(fs.readFileSync(f))}catch(e){return[]}});const T={},C={};const sc=x=>x.reduce((a,y)=>a+(y.w?110:y.f),0)/x.length;
for(const r of R){(C[r.ch]=C[r.ch]||{})[r.tag]=r}const tags=[...new Set(R.map(r=>r.tag))];console.log('       '+tags.map(t=>t.padStart(6)).join(''));
for(const c in C)console.log(c.padEnd(7)+tags.map(t=>C[c][t]?(sc(C[c][t].r).toFixed(0)+'/'+C[c][t].r.filter(x=>x.w).length).padStart(6):'     -').join(''));
const av=t=>{const a=Object.values(C).filter(c=>tags.every(q=>c[q])).map(c=>sc(c[t].r));return a.reduce((x,y)=>x+y,0)/a.length},w=t=>Object.values(C).reduce((s,c)=>s+(c[t]?c[t].r.filter(x=>x.w).length:0),0);
console.log('平均   '+tags.map(t=>av(t).toFixed(1).padStart(6)).join(''));console.log('勝     '+tags.map(t=>String(w(t)).padStart(6)).join(''));
