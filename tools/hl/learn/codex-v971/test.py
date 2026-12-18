import time,subprocess,json,random,os,sys,concurrent.futures
from pathlib import Path
from datetime import datetime
chars='war mage priest rogue val gra ast gard wulf slime gori far'.split()
def seed(i,k,j):return 7149000+19417*i+201*chars.index(k)+j*43
def initial(j):return Path('hs_ai-'+('all'if j else'initial')+'.json')
def read(p):return json.loads(p.read_text())
def one(i,k,j,arm,mem=None,src='index.html',folder='runs'):
 d=Path(folder);d.mkdir(exist_ok=True)
 f=d/f'{i:03}-{j}-{k}-{arm}.json'
 if f.exists():return read(f)
 s=seed(i,k,j)
 env=os.environ.copy();env.pop('MEM',None)
 if mem:env['MEM']=str(mem)
 cmd=['node','--max-old-space-size=2010','measure.js',src,'--chars',k,'--n','1','--norp','--out',str(f.with_suffix('.tmp')),'--seed',str(s)]+(['--all-cards']if j else [])
 with f.with_suffix('.log').open('w')as l:subprocess.run(cmd,env=env,stdout=l,stderr=l,timeout=300,check=True)
 a=read(f.with_suffix('.tmp'))
 assert len(a['res'])==1 and a['unlock']==[20,50][j] and a['acc']==25 and not a['errs']and not a['hlErrs'],f
 x=a['res'][0]
 assert x['h'] and x['ch']==k and x['h']['win']==int(x['h']['hf']==100),f
 x.update(seed=s,seq=i,full=j,arm=arm,obs=a['obs'],ok=int(x['h']['win']),mem=json.loads(a['mem']),ms=a['simMs'])
 if x['stuck']:print('stall',f,flush=True)
 else:assert x['mem']['runs']==(read(mem)['runs']if mem else 0)+1,f
 tmp=f.with_suffix('.save');tmp.write_text(json.dumps(x,ensure_ascii=False));tmp.replace(f)
 return x
def stream(arm,count,end):
 copies=[initial(j)for j in (0,1)]
 for i in range(count):
  order=[(k,j)for k in chars for j in (0,1)]
  random.Random(i+1917).shuffle(order)
  for k,j in order:
   if time.time()>=end or Path('stop'+str(arm)).exists():return
   x=one(i,k,j,arm,copies[j]if arm else None)
   if arm and not x['stuck']:
    f=Path(f'history/{i:03}-{j}-{k}.json');f.parent.mkdir(exist_ok=True)
    f.write_text(json.dumps(x['mem'],ensure_ascii=False));copies[j]=f
   print(time.strftime('%T'),i,j,k,x['f'],x['ok'],x['mem']['runs'],flush=True)
if __name__=='__main__':stream(int(sys.argv[1]),int(sys.argv[2]),datetime.fromisoformat('2026-12-18T12:57:30+09:00').timestamp())
