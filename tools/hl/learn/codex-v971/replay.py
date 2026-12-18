"""Run the v971 comparison in a fresh directory. No change to a checkout or save."""
from pathlib import Path
import subprocess as sp,hashlib,os,sys,tempfile,shutil,csv,tarfile,io
ROOT=Path(__file__).resolve().parent
variant=sys.argv[3] if len(sys.argv)>3 else 'candidate'
assert variant in ('candidate','focus','minimal','gori','ast','unlock')
repo=Path(sys.argv[1]).resolve()
dest=Path(tempfile.mkdtemp(prefix="manyfates971_"))
print('results',dest,flush=True)
rev='129feab49abf7912ba753afec5dcf079b748b4b1'
blob=sp.check_output(['git','-C',str(repo),'archive',rev,'index.html','config.js','services.js','stage','tools/hl/dom.js','tools/hl/css.js','tools/hl/chrome_ref.json'])
with tarfile.open(fileobj=io.BytesIO(blob))as t:t.extractall(dest,filter='data')
for f in (dest/'tools/hl').iterdir():shutil.copy(f,dest)
for f in ['watch.js','measure.js','test.py']:shutil.copy(ROOT/f,dest)
os.chdir(dest)
original=Path('index.html')
buf=original.read_bytes()
sp.run(['git','apply',str(ROOT/('ai.patch' if variant=='candidate' else variant+'.patch'))],check=True)
assert hashlib.sha256(original.read_bytes()).hexdigest()==('9468f76ce205f92f44d22194d9ea9aa18e188a787b937ebb22d78a7dc6fab7ae' if variant=='unlock' else '7ea3dbc40bc07501669184829edc19b722a591a58338cf50e271026e82ddf447' if variant=='ast' else 'ec56212707a6da42d5d381abea481f51cbb261f2b5c0e930fc475485454aa980' if variant=='gori' else 'a2cb7238608b6798a4a80ad65637a76d0898d6b58db976018eab20f086e4eec2' if variant=='minimal' else 'ad103e80741569f09503db315f2286765f42b6798c0b290aff48011db7cd0d2a' if variant=='focus' else '92667dc0f971e0a7db9b551f512de29e3ebc901c33506c19c332ced37426c959')
original.rename('candidate.html')
original.write_bytes(buf)
sys.path.insert(0,str(dest))
from test import one
gated=variant=='unlock'
if gated:variant='minimal'
single=variant if variant in ('gori','ast')else None
if single:variant='minimal'
rows=list(csv.DictReader((ROOT/('pairs.csv' if variant=='candidate' else variant+'.csv')).open()))
if single:rows=[r for r in rows if r["hero"]==single]
target=sys.argv[2] if len(sys.argv)>2 else rows[0]['seed']
for r in rows:
 if target!='all' and r['seed']!=target:continue
 for a in ('base',variant):
  x=one(int(r['seq']),r['hero'],int(r['full']),a,src='index.html' if a=='base' else 'candidate.html')
  print(r['seed'],x['ch'],('unlock' if gated else single or a)if a!='base'else a,x['f'],x['ok'],flush=True)
  if gated and r['full']=='0':a='base'
  assert not x['stuck'] and [x['seed'],x['f'],x['ok']]==[int(r[k])for k in ('seed',a+'_floor',a+'_win')],r
if target!='all' and not any(r['seed']==target for r in rows):raise ValueError(target)
