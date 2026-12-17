import time,json,os,subprocess,sys,pathlib,concurrent.futures
from pathlib import Path
chars='war mage priest rogue val gra ast gard wulf slime gori far'.split()
def play(tag,html,team,seed,full,mem=None,n=1):
 path=Path(tag+'.json')
 if path.exists():return json.loads(path.read_text())
 cmd=['node','--max-old-space-size=2650','trial.js',html,'--chars',','.join(team),'--n',str(n),'--seed',str(seed),'--norp','--out',tag+'.tmp']+(['--all-cards'] if full else [])
 env=os.environ.copy()
 if mem:env['MEM']=mem
 with open(tag+'.log','w')as l:subprocess.run(cmd,check=True,timeout=400,env=env,stdout=l,stderr=l)
 r=json.load(open(tag+'.tmp'))
 assert not(r['errs']or r['hlErrs']) and len(r['res'])==len(team)*n and all(x['h']and not x['stuck']for x in r['res']),tag
 os.replace(tag+'.tmp',path)
 return r
def train(full,count):
 d=Path('learn'+str(full));d.mkdir(exist_ok=True)
 for i in range(count):
  if Path('pause').exists():return
  mem=str(d/f'm{i}.json') if i else None
  team=chars[i%3*4:i%3*4+4]
  r=play(str(d/f'a{i}'),'stock.html',team,127011+i*173,full,mem)
  m=json.loads(r['mem'])
  print(time.strftime('%T'),full,i,m['runs'],r['unlock'],r['acc'],[x['f']for x in r['res']],flush=True)
  (d/f'm{i+1}.json').write_text(r['mem'])
if __name__=='__main__':
 with concurrent.futures.ThreadPoolExecutor(2) as ex:
  list(ex.map(lambda j:train(j,int(sys.argv[1])),[0,1]))
