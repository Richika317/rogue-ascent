# pick.sh tag html reps seed "chars" [flags]
t=$1;h=$2;r=$3;s=$4;cs=$5;shift 5
for k in $(seq 1 $r); do for c in $cs; do echo "$c $k"; done; done | xargs -P2 -L1 bash -c 'timeout 900 node /tmp/runx.js /tmp/v/'$h'.html --chars $0 --n 5 --seed $(('$s'+$1*77)) --norp '"$*"' --out /tmp/b_'$t'_$0_$1.json >/dev/null 2>&1 || echo fail '$t' $0 $1'
node /tmp/bsum.js $t
