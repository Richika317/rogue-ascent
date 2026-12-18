const fs=require('fs');const C={};for(const x of fs.readdirSync('/tmp').filter(x=>process.argv.slice(2).some(t=>x.startsWith('b_'+t+'_'))))for(const y of JSON.parse(fs.readFileSync('/tmp/'+x)).res){const o=C[y.ch]=C[y.ch]||{n:0};o.n++;const k=y.h.win?'★':Math.ceil(y.f/10)*10;o[k]=(o[k]||0)+1}
for(const c in C)console.log(c.padEnd(7),JSON.stringify(C[c]))
