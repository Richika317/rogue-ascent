import csv,collections as C
B='/home/claude/codex966/'
rd=lambda f:list(csv.DictReader(open(B+f,encoding='utf-8-sig',newline='')))
P={(r['seed'],r['キャラ'],r['カード'],r['AI']):r for r in rd('paired.csv')}
S=rd('boss-start.csv')
def tab(title,floor,key):
    T=C.defaultdict(lambda:[0,0])
    for r in S:
        if r['階']!=floor:continue
        p=P.get((r['seed'],r['キャラ'],r['カード'],r['AI']));
        if not p:continue
        for k in key(r): T[(r['キャラ'],k)][0]+=1;T[(r['キャラ'],k)][1]+=int(p['踏破'])
    print('##',title)
    by=C.defaultdict(list)
    for (c,k),(n,w) in T.items():
        if n>=8:by[c].append((w/n,n,k))
    for c in by:print(c,' '.join(f'{k}:{100*q:.0f}%({n})' for q,n,k in sorted(by[c],reverse=True)))
tab('50階スペシャル','50',lambda r:[r['スペシャル'] or 'なし'])
tab('50階 装備','50',lambda r:r['装備ID'].split(',')[:2])
# by role counts in final deck
T=C.defaultdict(lambda:[0,0])
for r in P.values():
    d=[x.split('+')[0] for x in r['終了時デッキ'].split(',')]
    if int(r['到達階'])<60:continue
    for nm,ids in dict(攻ダウン=['dn1','dn2'],回復=['h1','h2','h3'],防御=['d1','d2','d3'],メテオ=['a17']).items():
        n=min(6,sum(x in ids for x in d));T[(nm,n)][0]+=1;T[(nm,n)][1]+=int(r['踏破'])
for k in sorted(T):print(k,T[k][0],f'{100*T[k][1]/T[k][0]:.0f}%')
