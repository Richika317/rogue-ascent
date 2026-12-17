from train import *
import collections,statistics
def batch(full,n=None):
 d=Path('learn'+str(full));n=n or max(int(k.stem[1:])for k in d.glob('m*.json'))
 data=[]
 for i in range(n):
  a=json.load(open(d/f'a{i}.json'))
  assert a['unlock']==(50 if full else 20) and a['acc']==25 and not(a['errs']or a['hlErrs'])
  assert json.loads(a['mem'])['runs']==(i+1)*4
  for r in a['res']:
   assert int(r['h']['win'])==int(r['f']==100 and r['h']['hf']==100)
   data.append(dict(**r,seed=127011+i*173,full=full,ok=int(r['h']['win'])))
 return data
def score(a):
 return '%d/%d %.1f'%(sum(r['ok'] for r in a),len(a),statistics.mean(r['f']for r in a)) if a else '-'
def freq(a,k):return collections.Counter(r[k]for r in a).most_common(2)
if __name__=='__main__':
 groups=[batch(j) for j in [0,1]]
 print('clear / n / mean floor',*[score(a)for a in groups])
 for ch in chars:
  g=[[r for r in a if r['ch']==ch]for a in groups];a=sum(g,[])
  print(ch,*[score(d)for d in g],freq(a,'plan'),freq(a,'sp'))
