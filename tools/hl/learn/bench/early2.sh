# early2.sh tag html n aiqA [aiqB..]: 1〜30階の突破率
t=$1;h=$2;n=$3;shift 3; node -e "
const fs=require('fs');const [,t,n,...A]=process.argv;const Q=[[],[]];let i=0;for(const ch of 'war mage priest rogue val gra ast slime gori far gard wulf'.split(' ')){for(const a of A){Q[i%2].push({tag:a.slice(0,16),ch,stop:30,plan:'atk',aiq:JSON.parse(a),n:+n,seed:4242})}i++}
Q.forEach((q,k)=>fs.writeFileSync('/tmp/e_'+t+k+'.json',JSON.stringify(q)))" $t $n "$@"
for k in 0 1; do timeout 580 node /tmp/gaunt.js $h /tmp/eo_$t$k.json < /tmp/e_$t$k.json >/tmp/eo_$t$k.log 2>&1 & done; wait
node -e "
const fs=require('fs');const t=process.argv[1];const T={},C={};for(const k of [0,1])for(const r of JSON.parse(fs.readFileSync('/tmp/eo_'+t+k+'.json'))){const w=r.r.filter(x=>x.w).length;(C[r.ch]=C[r.ch]||{})[r.tag]=w+'/'+r.r.length;const o=T[r.tag]=T[r.tag]||[0,0];o[0]+=w;o[1]+=r.r.length}
for(const k in T)console.log(k.padEnd(18),(100*T[k][0]/T[k][1]).toFixed(1)+'%',T[k].join('/'),Object.keys(C).map(c=>c+' '+C[c][k]).join('  '))" $t
