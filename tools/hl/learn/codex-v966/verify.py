"""Check training scores and held-out pair totals using only the files in this ZIP."""
import csv,json,statistics
from pathlib import Path
base=Path(__file__).resolve().parent
def read(file):
 with open(base/file,encoding='utf-8-sig',newline='')as f:return list(csv.DictReader(f))
data=read('training.csv')
weights=json.loads((base/'weights.json').read_text())
assert len(data)==720 and len(weights)==2
for i,card in enumerate(['初期','全開放']):
 for ch,w in weights[i].items():
  vals={}
  for plan,jp in dict(tank='耐久',syn='パッシブ特化',focus='一点強化',atk='速攻').items():
   l=[x for x in data if x['ID']==ch and x['作戦']==jp and x['作戦の重み計算に使用']=='1']
   def score(match):
    group=[int(r['到達階'])+40*int(r['踏破'])for r in l if (r['カード']==card)==match]
    assert len(group)==6
    return statistics.mean(group)
   vals[plan]=(2*score(True)+score(False))/3
  avg=statistics.mean(vals.values())
  assert w=={k:round(min(14,max(-14,(v-avg)*.65)),1)for k,v in vals.items()}
for f in ('hs_ai-initial.json','hs_ai-all.json'):
 assert json.loads((base/f).read_text())['runs']==360
rows=read('paired.csv')
pairs={}
for x in rows:
 if x['集計対象']!='1':continue
 key=(x['ID'],x['seed'],x['カード'])
 d=pairs.setdefault(key,{})
 assert x['AI']not in d and x['停止']=='0'
 d[x['AI']]=int(x['踏破'])
assert all(len(v)==2 for v in pairs.values())
print('Training verified. Matched pairs:',len(pairs))
for k in ('v966','試作'):print(k,sum(v[k]for v in pairs.values()))
