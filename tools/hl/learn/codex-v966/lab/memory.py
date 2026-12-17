from paired import *
import csv
def run(x):
 name='hold-'+str(x['seed'])+'-'+str(x['arm'])
 env=os.environ.copy();env['MEM']='learn'+str(x['full'])+'/m90.json'
 cmd=['node','eval.js',['stock.html','candidate.html'][x['arm']],'--n','1','--chars',x['ch'],'--seed',str(x['seed']),'--out',name+'.json','--norp']+(['--all-cards']if x['full']else [])
 with open(name+'.log','w')as l:subprocess.run(cmd,check=True,stdout=l,stderr=l,env=env,timeout=100)
 d=json.load(open(name+'.json'))
 assert not d['errs']and not d['hlErrs']
 r=d['res'][0]
 assert not r['stuck']
 return [r['plan'],r['f'],r['h']['win']]
a,_=read()
with open('memtest.csv','w',encoding='utf-8-sig',newline='')as fp,concurrent.futures.ThreadPoolExecutor(2)as ex:
 w=csv.writer(fp);w.writerow(['キャラ','seed','全開放','v966作戦','v966階','v966勝','試作作戦','試作階','試作勝'])
 for t in sorted([r for r in a if r[0]['seq']<3 and r[0]['ch'] in ('wulf','gori')],key=lambda r:(r[0]['seq'],r[0]['full'],r[0]['ch'])):
  if time.strftime('%H%M%S')>'065850':break
  q=list(ex.map(run,t))
  x=t[0];w.writerow([x['ch'],x['seed'],x['full'],*q[0],*q[1]]);fp.flush()
