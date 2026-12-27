import json,re,collections,os
s=open('/home/claude/rogue-ascent/index.html',encoding='utf8').read()
N={k:n for k,n in re.findall(r"\b(\w+):\{n:'([^']+)'",s+open('/home/claude/rogue-ascent/stage/noctilia.js',encoding='utf8').read())}
R=[];S=[]
for f in ('oc0','oc1'):R+=json.load(open(f'/tmp/gc/{f}.json'))
for f in ('os0','os1'):
    if os.path.exists(f'/tmp/gc/{f}.json'):S+=json.load(open(f'/tmp/gc/{f}.json'))
sc=lambda x:sum(110 if y['w'] else y['f'] for y in x['r'])/len(x['r'])
W=lambda x:sum(y['w'] for y in x['r'])
t=collections.defaultdict(dict)
for x in R:t[x['tag']][x['ch']]=x
print('通常カード',len(R),'err',sum(x['e'] for x in R));L=[]
for c,d in t.items():
    v=[sc(d[k]) if k in d else None for k in('war','mage','val')];z=[a for a in v if a]
    L.append((sum(z)/len(z),max(z),c,v,sum(W(x) for x in d.values())))
for a,m,c,v,w in sorted(L):print(f"{a:5.1f} 最高{m:5.1f} {c:4} {N.get(c,c)}",[round(q,1) if q else None for q in v],'踏破',w)
print('スペシャル',len(S),'err',sum(x['e'] for x in S))
g=collections.defaultdict(list)
for x in S:g[x['ch']].append(x)
for ch,l in g.items():print(ch,'｜'.join(f"{N.get(x['tag'],x['tag'])} {sc(x):.0f}({W(x)}/{len(x['r'])})" for x in l))
