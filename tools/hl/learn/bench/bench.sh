# bench.sh tag html reps seed [flags]  (env AIQ/AIV)  12人×5回×reps
t=$1;h=$2;r=$3;s=$4;shift 4
for k in $(seq 1 $r); do for c in war mage priest rogue val gra ast slime gori far gard wulf; do echo "$c $k"; done; done | xargs -P2 -L1 bash -c 'timeout 900 node /tmp/runx.js /tmp/v/'$h'.html --chars $0 --n 5 --seed $(('$s'+$1*77)) --norp '"$*"' --out /tmp/b_'$t'_$0_$1.json >/dev/null 2>&1 || echo fail '$t' $0 $1'
node /tmp/bsum.js $t
