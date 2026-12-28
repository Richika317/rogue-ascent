import json,glob,sys,collections
o=sys.argv[1];R=collections.defaultdict(lambda:collections.defaultdict(list));E=0
for f in glob.glob(o+'/*.json'):
    n,s,a=f.split('/')[-1][:-5].split('_');d=json.load(open(f));E+=len(d['e'])
    for i,x in enumerate(d['r']):R[(int(n),d['tag'])][(int(s),int(a)+i)]=x
base=R[min(R)]
for k in sorted(R):
    r=R[k];n=len(r);w=sum(x[2] for x in r.values());c=[q for q in r if q in base];df=[r[q][2]-base[q][2] for q in c];m=sum(df)/len(df);se=(sum((x-m)**2 for x in df)/len(df)/len(df))**.5
    ne=[x for x in r.values() if x[0]!='mage']
    print(f'{k[1]:26} {w}/{n} {100*w/n:.0f}%  差{100*m:+.0f}±{196*se:.0f}  エルフィン以外{100*sum(x[2] for x in ne)/len(ne):.0f}%  1戦{sum(x[3] for x in r.values())/n:.0f}秒')
print('err',E)
