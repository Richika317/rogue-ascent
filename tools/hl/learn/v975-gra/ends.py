# python3 ends.py 回数 名前… : 踏破・平均階と、ワールドエンドを受けて倒れた回数
import json,sys,glob
n=int(sys.argv[1])
for t in sys.argv[2:]:
    R=[];hit=ko=0;g=gk=0
    for i in range(1,n+1):
        d=json.load(open(f'/tmp/b_{t}_gra_{i}.json'));R+=d['res']
        for x in d['fl']:
            for k,v in x['use'].items():
                w=k=='ワールドエンド';kk=x['hp']<=0 and (x.get('ko')or{}).get('n')==k
                if w: hit+=v;ko+=kk
                elif k.startswith('グラビティ'): g+=v;gk+=kk
    f=[r['f'] for r in R];print(t,len(f),'回 踏破',sum(bool((r['h']or{}).get('win')) for r in R),'平均%.1f階'%(sum(f)/len(f)),'10回の範囲',f[:10],f'ワールドエンド{hit}回中{ko}回倒れた グラビティ{g}回中{gk}回')
