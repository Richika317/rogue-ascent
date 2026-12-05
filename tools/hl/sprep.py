import json,collections,statistics as st,sys
N={'war':'アストラル','gard':'ガルド','rogue':'ゼヴ','val':'ヴァルキュリア','priest':'イーヤ','gra':'グラジエル','mage':'エルフィン','far':'ファリシオ','gori':'ゴライナウォ','ast':'アステラ','slime':'スライム'}
d=json.load(open(sys.argv[1]));R=d['res']
by=collections.defaultdict(list)
for r in R:by[(r['ch'],r.get('fsp') or '-')].append(r)
rows=[]
for (c,sp),rs in by.items():
    fs=[r['f'] for r in rs];w=sum(1 for r in rs if r['f']>=100 or r['win']);got=sum(1 for r in rs if r['sp']==sp) if sp!='-' else len(rs)
    rows.append((c,sp,len(rs),round(st.mean(fs)),w,round(w*100/len(rs)),got,sum(r['stuck'] for r in rs)))
for c in N:
    for x in sorted([r for r in rows if r[0]==c],key=lambda r:r[1]):print(N[c],x[1],'n',x[2],'avg',x[3],'clear',x[4],f'{x[5]}%','gotSP',x[6],'stuck',x[7])
print('stuck total',sum(r['stuck'] for r in R),'errs',len(d['errs']))
k=collections.Counter(r['kn'] for r in R if r['f']<100);print(k.most_common(10))
