import json,glob,sys,collections,math
sys.argv=sys.argv
N={'war':'アストラル','gard':'ガルド','rogue':'ゼヴ','val':'ヴァルキュリア','priest':'イーヤ','gra':'グラジエル','mage':'エルフィン','far':'ファリシオ','gori':'ゴライナウォ','ast':'アステラ','slime':'スライム','wulf':'ウルフィア','noct':'ノクティリア'}
for a in sys.argv[1:]:
    R=[];e=0
    for f in sorted(glob.glob(a)):
        d=json.load(open(f));e+=len(d['errs'])+len(d['hlErrs'])+sum(1 for r in d['res'] if r.get('stuck'));R+=[(r['ch'],min(100,r['f']),bool(r['h'] and r['h']['win']),sum(1 for x in (r['acc'] or []) if x)) for r in d['res']]
    if not R:print(a,'なし');continue
    n=len(R);w=sum(r[2] for r in R);h=[r for r in R if r[1]>=100];p=w/n
    b=[100*(1-sum(r[1]==x and not r[2] for r in R)/max(1,sum(r[1]>=x for r in R))) for x in range(10,101,10)]
    print(a.split('/')[-1],f'踏破{w}/{n} {100*p:.0f}%±{196*math.sqrt(p*(1-p)/n):.0f} 100F着{100*len(h)/n:.0f}% err{e} 装備{sum(r[3] for r in h)/max(1,len(h)):.1f} ボス',' '.join(f'{x:.0f}' for x in b))
    c=collections.Counter(r[0] for r in R if r[2]);m=collections.Counter(r[0] for r in R)
    print('   ',' '.join(f'{N[x]}{c[x]}/{m[x]}' for x in sorted(m,key=lambda x:-c[x])))
