import json,glob,collections
R=collections.defaultdict(dict);E=0
for f in glob.glob('/tmp/tg/duel/*.json'):
    v,s,a=f.split('/')[-1][:-5].split('_');d=json.load(open(f));E+=len(d['e'])
    for i,x in enumerate(d['r']):R[v][(s,int(a)+i)]=x
b=R['A']
for v in ('A','F85','F70','F55'):
    r=R[v];n=len(r)
    if not n:continue
    p=lambda r,t:sum(min(100,x[1])>=t or x[2]==1 for x in r.values())
    q=[k for k in r if k in b];df=[(r[k][1]>80)-(b[k][1]>80) for k in q];m=sum(df)/len(df);se=(sum((x-m)**2 for x in df))**.5/len(df)
    by=collections.defaultdict(list)
    for x in r.values():by[x[0]].append(x[1]>80)
    print(v,n,f'80突破{100*p(r,81)/n:.0f}% 差{100*m:+.0f}±{196*se:.0f} 100F着{100*p(r,100)/n:.0f}% 主の勝率{100*sum(x[2] for x in r.values())/p(r,100):.0f}%',{k:f'{sum(z)}/{len(z)}' for k,z in by.items()})
print('err',E)
