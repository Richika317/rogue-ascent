#!/bin/bash
# Chrome と headless を同じ乱数・同じキャラの組で比べる  使い方: cmp.sh SEED GROUP...
SEED=$1; shift
TOT=0
for C in "$@"; do
  (cd /tmp && timeout 900 python3 /tmp/det.py simrun.html $C $SEED 2>&1 | grep -v agent-proxy | tail -1) >/dev/null
  cp /tmp/det_simrun_$SEED.json /tmp/c_${SEED}_$C.json
  (cd /home/claude/hl && timeout 900 node run.js /home/claude/work/test2/simrun.html --chars $C --n 1 --seed $SEED --out /tmp/h_${SEED}_$C.json >/dev/null 2>&1)
  python3 - "$SEED" "$C" <<'PY'
import json,sys
s,c=sys.argv[1],sys.argv[2]
a=json.load(open(f'/tmp/c_{s}_{c}.json'));b=json.load(open(f'/tmp/h_{s}_{c}.json'))['res']
d=0
if len(a)!=len(b):print('LEN',len(a),len(b));d+=1
for x,y in zip(a,b):
  for k in x:
    if x[k]!=y.get(k):d+=1;print('  DIFF',s,x['ch'],k,str(x[k])[:80],'|',str(y.get(k))[:80])
print('seed',s,c,'diffs',d,[(x['ch'],x['f']) for x in a])
PY
done
