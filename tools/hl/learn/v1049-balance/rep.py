import json,glob,collections,statistics as st,math,re,sys
N={'war':'アストラル','gard':'ガルド','rogue':'ゼヴ','val':'ヴァルキュリア','priest':'イーヤ','gra':'グラジエル','mage':'エルフィン','far':'ファリシオ','gori':'ゴライナウォ','ast':'アステラ','slime':'スライム','wulf':'ウルフィア','noct':'ノクティリア'}
def ld(p):
    R=[];e=0;stk=0
    for f in sorted(glob.glob(p)):
        d=json.load(open(f));[r.update(win=bool(r['h'] and r['h']['win']),f=r['f']) for r in d['res']];R+=d['res'];e+=len(d['errs'])+len(d['hlErrs'])
    print(p,len(R),'err',e,'stuck',sum(1 for r in R if r.get('stuck')));return R
def ci(w,n):
    z=1.96;p=w/n;d=1+z*z/n;c=(p+z*z/2/n)/d;h=z*math.sqrt(p*(1-p)/n+z*z/4/n/n)/d;return f'{100*(c-h):.0f}-{100*(c+h):.0f}'
S={'初期':['/tmp/bal50/big_100_*.json','/tmp/bal50/n_100_*.json'],'全カード':['/tmp/bal50/big_200_*.json','/tmp/bal50/n_200_*.json']}
al={}
for k,ps in S.items():
    a=[ld(p) for p in ps]
    for x,l in zip(a,['前回','今回']):
        if x:print(' ',k,l,sum(r['win'] or 0 for r in x),'/',len(x),'平均',round(st.mean(r['f'] for r in x),1),'100F',sum(r['f']>=100 for r in x))
    al[k]=sum(a,[])
def ok(r):return bool(r['win'])
def fl(r):return min(100,r['f'])
for k,R in al.items():
    w=sum(map(ok,R));print('\n==',k,w,'/',len(R),f'{100*w/len(R):.0f}% [{ci(w,len(R))}] 平均{st.mean(map(fl,R)):.1f}')
print('\nキャラ 初期/全 踏破 率CI 平均階 100F着 ラスボス勝率')
tot=al['初期']+al['全カード']
rows=[]
for c in N:
    o=[]
    for k in al:
        x=[r for r in al[k] if r['ch']==c];o.append((sum(map(ok,x)),len(x),st.mean(map(fl,x))))
    x=[r for r in tot if r['ch']==c];w=sum(map(ok,x));h=sum(r['f']>=100 for r in x)
    rows.append((w,c,o,len(x),st.mean(map(fl,x)),h,collections.Counter(r['f'] for r in x if not ok(r)).most_common(5),collections.Counter((r['sp'],ok(r)) for r in x)))
for w,c,o,n,m,h,k,sp in sorted(rows,key=lambda r:(-r[0],-r[4])):
    print(f"{N[c]:8} {w}/{n} [{ci(w,n)}%] 平均{m:.0f} 初期{o[0][0]}/{o[0][1]}({o[0][2]:.0f}) 全{o[1][0]}/{o[1][1]}({o[1][2]:.0f}) 100F着{h} 負け階{k} SP{ {s:(sum(v for (q,z),v in sp.items() if q==s and z),sum(v for (q,z),v in sp.items() if q==s)) for s,_ in sp} }")
print('\nボス勝率')
for k,R in list(al.items())+[('計',tot)]:
    print(k,[f"{100*(1-sum(r['f']==b and not ok(r) for r in R)/max(1,sum(r['f']>=b for r in R))):.0f}" for b in range(10,101,10)])
print(collections.Counter(re.sub('（.*','',r['kn'] or '?') for r in tot if not ok(r)).most_common(12))
print('踏破の時間(分)',{k:round(st.mean(r['vsec'] for r in R if ok(r))/60,1) for k,R in al.items()},'100Fの負け形態',collections.Counter(r['kn'] for r in tot if not ok(r) and r['f']>=100))
print('途中の階(ボス以外)の負け',sum(1 for r in tot if not ok(r) and r['f']%10))
print('\n条件つきボス勝率（着いた中で勝った%）と、着いたときのLv・HPの平均')
for w,c,o,n,m,h,k,sp in sorted(rows,key=lambda r:(-r[0],-r[4])):
    x=[r for r in tot if r['ch']==c]
    q=[]
    for b in range(10,101,10):
        a=[r for r in x if r['f']>=b];l=[r for r in a if r['f']==b and not ok(r)]
        q.append(f"{100*(1-len(l)/len(a)):.0f}/{len(a)}" if a else '-')
    e=[r for r in x if r['f']>=100]
    print(N[c],q,'100F Lv%.0f HP%.0f'%(st.mean(r['lv'] for r in e),st.mean(r['hp'] for r in e)))
