import subprocess,sys,json,os
from concurrent.futures import ThreadPoolExecutor
L='/home/claude/rogue-ascent/tools/hl/learn/v1045-lord/lord.js'
env={k:v for k,v in os.environ.items() if 'proxy' not in k.lower()}
V=json.load(open(sys.argv[1]));seeds=json.loads(sys.argv[2]);out=sys.argv[3];snap=sys.argv[4] if len(sys.argv)>4 else '/tmp/lsall.json'
N=len(json.load(open(snap)));os.makedirs(out,exist_ok=True);J=[]
for n,(t,d) in enumerate(V.items()):
    for s in seeds:
        for a in range(0,N,78):J.append((n,t,d,s,a))
def go(j):
    n,t,d,s,a=j;f=f'{out}/{n}_{s}_{a}.json'
    if not os.path.exists(f):subprocess.run(['node',L,'duel',snap,f,t,d,str(a),str(a+78),str(s)],env=env,stdout=subprocess.DEVNULL,timeout=400)
with ThreadPoolExecutor(2) as p:list(p.map(go,J))
open(out+'.done','w').write('1')
