import json,collections,statistics as st,sys
d=json.load(open(sys.argv[1]));R=d['res']
N={'war':'アストラル','gard':'ガルド','rogue':'ゼヴ','val':'ヴァルキュリア','priest':'イーヤ','gra':'グラジエル','mage':'エルフィン','far':'ファリシオ','gori':'ゴライナウォ','ast':'アステラ','slime':'スライム'}
by=collections.defaultdict(list)
for r in R:by[r['ch']].append(r)
print(len(R),'errs',len(d['errs']))
for c,rs in sorted(by.items(),key=lambda x:-st.mean(r['f'] for r in x[1])):
    fs=[r['f'] for r in rs];w=sum(1 for r in rs if r['f']>=100 or r['win'])
    sp=collections.defaultdict(list)
    for r in rs:sp[r['sp']].append(r['f'])
    print(N[c],len(rs),'avg',round(st.mean(fs)),'clear',w,f'{w*100//len(rs)}%','sp',{k:(len(v),round(st.mean(v))) for k,v in sp.items()})
    print('   killers',collections.Counter(r['kn'] for r in rs if r['f']<100).most_common(4))
print('ALL',collections.Counter(r['kn'] for r in R if r['f']<100).most_common(12))
