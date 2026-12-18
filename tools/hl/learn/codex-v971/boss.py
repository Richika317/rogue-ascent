"""Example: python3 boss.py /path/to/rogue-ascent far 80 3"""
from pathlib import Path
import sys,os,json,subprocess as sp,tempfile,shutil,tarfile,io
root=Path(__file__).resolve().parent
repo=Path(sys.argv[1]).resolve()
ch,f,n=sys.argv[2],int(sys.argv[3]),int(sys.argv[4])
rows=[x for x in json.loads((root/'states.json').read_text()) if x['ch']==ch and x['f']==f]
assert rows and n>=1,'no states selected'
tmp=Path(tempfile.mkdtemp(prefix='boss971_'))
blob=sp.check_output(['git','-C',str(repo),'archive','129feab','index.html','config.js','services.js','stage','tools/hl/dom.js','tools/hl/css.js','tools/hl/chrome_ref.json'])
with tarfile.open(fileobj=io.BytesIO(blob)) as t:t.extractall(tmp,filter='data')
for x in (tmp/'tools/hl').iterdir():shutil.copy(x,tmp)
for x in ('watch.js','arena.js','simulate.js'):shutil.copy(root/x,tmp)
os.chdir(tmp)
print(ch,f,'starts',len(rows),'output',tmp,flush=True)
src=Path('index.html');base=src.read_bytes()
for a in ('base','ai','focus'):
 src.write_bytes(base)
 if a!='base':sp.run(['git','apply',str(root/(a+'.patch'))],check=True)
 data=[]
 for full in (0,1):
  qs=[dict(x,seed=x['seed']+j*7000003)for x in rows if x['full']==full for j in range(n)]
  for i in range(0,len(qs),40):
   inputs=qs[i:i+40]
   Path('job.json').write_text(json.dumps(inputs))
   sp.run(['node','--max-old-space-size=2000','arena.js','index.html','--chars',ch,'--n',str(len(inputs)),'--norp','--out','out.json']+(['--all-cards'] if full else []),env=dict(os.environ,SET='job.json'),check=True,timeout=240,stdout=sp.DEVNULL)
   x=json.loads(Path('out.json').read_text())
   assert not x['errs'] and not x['hlErrs'] and len(inputs)==len(x['obs']) and not any(z['stuck']for z in x['res'])
   for q,o in zip(inputs,x['obs']):
    assert q['snapshot']==o.pop('snapshot')
    data.append(dict(o,origin=q['origin'],seed=q['seed'],full=full))
 Path(a+'.json').write_text(json.dumps(data,ensure_ascii=False))
 print(a,sum(o['won']for o in data),'/',len(data),flush=True)
