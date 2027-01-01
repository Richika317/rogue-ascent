import json,glob,collections as C,statistics as st,math,sys
N={'war':'アストラル','gard':'ガルド','rogue':'ゼヴ','val':'ヴァルキュリア','priest':'イーヤ','gra':'グラジエル','mage':'エルフィン','far':'ファリシオ','gori':'ゴライナウォ','ast':'アステラ','slime':'スライム','wulf':'ウルフィア','noct':'ノクティリア'}
K={'now_pre':'解放前・ふつうAI','smart_pre':'解放前・上手いAI','now_post':'解放後・ふつうAI','smart_post':'解放後・上手いAI'}
D={k:[] for k in K};E=0
for k in K:
    for f in glob.glob(f'/tmp/bal27/{k}_*.json'):
        d=json.load(open(f));E+=len(d['errs'])+len(d['hlErrs'])
        for r in d['res']:r['ok']=bool(r['h'] and r['h']['win']);r['f']=min(100,r['f']);E+=bool(r.get('stuck'));D[k].append(r)
def ci(w,n):
    if not n:return '-'
    p=w/n;z=1.96;d=1+z*z/n;c=(p+z*z/2/n)/d;h=z*math.sqrt(p*(1-p)/n+z*z/4/n/n)/d;return f'{100*(c-h):.0f}-{100*(c+h):.0f}'
print('エラー・止まり',E)
for k,R in D.items():
    n=len(R);w=sum(r['ok'] for r in R);print(f"\n{K[k]} {n}回 踏破{w} {100*w/max(1,n):.0f}% [{ci(w,n)}] 平均{st.mean(r['f'] for r in R):.0f}階 100F着{100*sum(r['f']>=100 for r in R)/n:.0f}%")
    print('  ボス勝率',' '.join(f"{b}F:{100*(1-sum(r['f']==b and not r['ok'] for r in R)/max(1,sum(r['f']>=b for r in R))):.0f}" for b in range(10,101,10)),' ザコ・ユニークで負け',sum(1 for r in R if r['f']%10 and not r['ok']))
print('\nキャラ別 踏破/回数(平均階)  '+' | '.join(K.values()))
T=C.defaultdict(lambda:[0,0])
for c in N:
    o=[]
    for k,R in D.items():
        x=[r for r in R if r['ch']==c];w=sum(r['ok'] for r in x);o.append(f"{w}/{len(x)}({st.mean(r['f'] for r in x):.0f})" if x else '-');T[c][0]+=w;T[c][1]+=len(x)
    print(f'{N[c]:9}',' | '.join(o),'  計',f'{100*T[c][0]/max(1,T[c][1]):.0f}%')
if len(sys.argv)>1:
    A=[r for R in D.values() for r in R]
    B=[(r,b) for r in A for b in r['log']['b'] if b['r']]
    def q(b):return 100*(b['h0']-b['h1'])/b['mx']
    print('\n戦闘の中身（全条件）　階帯: ふつう/ユニーク/ボス  平均HP減り%・秒・手数・負け率')
    for lo in range(1,100,10):
        o=[]
        for t in (0,2,1):
            x=[b for r,b in B if lo<=b['f']<=lo+9 and b['b']==t]
            if not x:o.append('-');continue
            o.append(f"{len(x)}戦 減り{st.mean(max(0,min(100,q(b))) for b in x):.0f}% {st.median((b['t1']-b['t0'])/1000 for b in x):.0f}秒 {st.median(sum(v[0] for v in b['p'].values()) for b in x):.0f}手 負{100*sum(b['r']<0 for b in x)/len(x):.1f}%")
        print(f'{lo}-{lo+9}階',' ｜ '.join(o))
