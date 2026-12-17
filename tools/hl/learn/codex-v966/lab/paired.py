from inspect_runs import *
import math
from statistics import mean,median
cn=dict(zip(chars,'アストラル エルフィン イーヤ ゼヴ ヴァルキュリア グラジエル アステラ ガルド ウルフィア スライム ゴライナウォ ファリシオ'.split()))
pn=dict(atk='速攻',syn='パッシブ特化',tank='耐久',focus='一点強化')
def read():
 a=[];skipped=[]
 for p in sorted(Path('check').glob('*-0.json')):
  q=p.with_name(p.name[:-6]+'1.json')
  if not q.exists():continue
  x=json.loads(p.read_text());y=json.loads(q.read_text())
  assert all(x[k]==y[k] for k in ('seed','ch','seq','full'))
  (skipped if x['stuck']or y['stuck']else a).append((x,y))
 return a,skipped
def stats(a):
 d=[[x[i]for x in a]for i in range(2)]
 w=[sum(x['ok'] for x in l)for l in d]
 f=[mean(x['f'] for x in l)for l in d]
 up=sum(y['ok']>x['ok']for x,y in a);down=sum(y['ok']<x['ok'] for x,y in a)
 return dict(n=len(a),w=w,f=f,up=up,down=down)
def report(a):
 r=stats(a)
 return str(r['n'])+'組 '+str(r['w'])+' 平均'+str([round(f,1)for f in r['f']])+' +'+str(r['up'])+' −'+str(r['down'])
def by(a,ch):return [t for t in a if t[0]['ch']==ch]
if __name__=='__main__':
 a,skip=read()
 print('excluded',len(skip))
 if a:
  print(report(a))
  for k in chars:
   if by(a,k):print(cn[k],report(by(a,k)))
