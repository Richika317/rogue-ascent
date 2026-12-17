from policy import *
from datetime import datetime
import random
D=Path('check');D.mkdir(exist_ok=True)
def one(job):
 j,k,i,arm=job
 stem=D/f'{i:03}-{j}-{k}-{arm}'
 f=stem.with_suffix('.json')
 if f.exists():return
 seed=1900342+19417*i+201*chars.index(k)+j*43
 src='stock.html' if arm==0 else 'candidate.html'
 cmd=['node','--max-old-space-size=1650','eval.js',src,'--chars',k,'--n','1','--norp','--out',str(stem)+'.tmp','--seed',str(seed)]+(['--all-cards']if j else [])
 with open(str(stem)+'.log','w')as log:
  subprocess.run(cmd,timeout=225,check=True,stdout=log,stderr=log)
 a=json.load(open(str(stem)+'.tmp'))
 assert len(a['res'])==1 and a['unlock']==[20,50][j] and a['acc']==25
 assert not a['hlErrs'] and not a['errs'] and a['res'][0]['h']
 x=a['res'][0]
 if x['stuck']:print('stall',stem,flush=True)
 x.update(full=j,arm=arm,seed=seed,seq=i,obs=a['obs'],ok=int(x['h']['win']),simMs=a['simMs'])
 tmp=stem.with_suffix('.save')
 tmp.write_text(json.dumps(x,ensure_ascii=False));tmp.replace(f)
def main(limit,deadline=None):
 if not Path('weights-final').exists():
  build(84)
  Path('weights-final').write_text(hashlib.sha256(Path('candidate.html').read_bytes()).hexdigest())
 assert hashlib.sha256(Path('candidate.html').read_bytes()).hexdigest()==Path('weights-final').read_text()
 with concurrent.futures.ThreadPoolExecutor(2)as pool:
  for i in range(limit):
   jobs=[(j,k,i)for j in range(2)for k in chars]
   random.Random(320+i).shuffle(jobs)
   for job in jobs:
    if deadline and time.time()>=deadline:return
    list(pool.map(one,[(*job,0),(*job,1)]))
   print(datetime.now().isoformat(),i+1,flush=True)
if __name__=='__main__':
 if len(sys.argv)>2:
  deadline=datetime.fromisoformat(sys.argv[2]).timestamp()
  while not all(Path('learn'+str(j)+'/m90.json').exists()for j in (0,1)):
   if time.time()>deadline:sys.exit('time')
   time.sleep(15)
 else:deadline=None
 main(int(sys.argv[1]),deadline)
