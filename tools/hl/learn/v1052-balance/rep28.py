import json,glob,collections as C,statistics as st,re
s=open('/tmp/wt/index.html').read()
N={'war':'アストラル','gard':'ガルド','rogue':'ゼヴ','val':'ヴァルキュリア','priest':'イーヤ','gra':'グラジエル','mage':'エルフィン','far':'ファリシオ','gori':'ゴライナウォ','ast':'アステラ','slime':'スライム','wulf':'ウルフィア','noct':'ノクティリア'}
nm=json.load(open('/tmp/bug50/names.json'))
R=[]
for f in glob.glob('/tmp/bal27/*.json'):
    k=f.split('/')[-1].split('_');c=k[0]+'_'+k[1]
    for r in json.load(open(f))['res']:r['c']=c;r['ok']=bool(r['h'] and r['h']['win']);r['f']=min(100,r['f']);R.append(r)
print(len(R))
E=[r for r in R if r['f']>=100]
print('\n100階に着いた時のデッキ：1枚以上入れた回の踏破率（着いた人全体',f"{100*sum(r['ok'] for r in E)/len(E):.0f}%",len(E),'回）')
d=C.defaultdict(lambda:[0,0,0]);
for r in E:
    c=C.Counter(x.split('+')[0] for x in r['deck'].split(','))
    for k,v in c.items():d[k][0]+=1;d[k][1]+=r['ok'];d[k][2]+=v
for k,v in sorted(d.items(),key=lambda x:-x[1][0])[:32]:print(f"{nm['c'].get(k,k)} 採用{100*v[0]/len(E):.0f}% 平均{v[2]/v[0]:.1f}枚 踏破{100*v[1]/v[0]:.0f}%",end=' ｜ ')
print('\n採用なし:',[nm['c'].get(k,k) for k in nm['pool'] if k not in d])
print('\nアクセ（100階着、8回以上）');a=C.defaultdict(lambda:[0,0])
for r in E:
    for k in set(x for x in r['acc'] if x):a[k][0]+=1;a[k][1]+=r['ok']
for k,v in sorted(a.items(),key=lambda x:-x[1][0]):
    if v[0]>=8:print(f"{nm['a'].get(k,k)} {v[0]}回 踏破{100*v[1]/v[0]:.0f}%",end=' ｜ ')
print('\n\n必殺（使った回数・踏破率・平均階）')
p=C.defaultdict(list)
for r in R:p[(r['ch'],r['sp'])].append(r)
for (c,k),x in sorted(p.items(),key=lambda q:(q[0][0],-len(q[1]))):print(f"{N[c]} {nm['c'].get(k,k)} {len(x)}回 踏破{100*sum(r['ok'] for r in x)/len(x):.0f}% 平均{st.mean(r['f'] for r in x):.0f}階")
print('\n踏破した回の長さ(分)',round(st.mean(r['vsec'] for r in R if r['ok'])/60),' お金の残り',round(st.median(r['gold'] for r in E)))
w=C.Counter();
for r in R:
    for k,v in r['log']['w'].items():w[k]+=v
t=sum(r['f'] for r in R);print('1冒険(100階あたり)に通る数',{k:round(100*v/t,1) for k,v in w.items()})
print('ユニークに会う回数/冒険',round(sum(b['b']==2 for r in R for b in r['log']['b'])/len(R),2),' 会った冒険',f"{100*sum(any(b['b']==2 for b in r['log']['b']) for r in R)/len(R):.0f}%")
