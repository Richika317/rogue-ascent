"""Re-run one matched pair. Requires Python >=3.10, Node.js 24 and a v966 checkout."""
import argparse,hashlib,json,os,shutil,subprocess,tempfile
from pathlib import Path
root=Path(__file__).resolve().parent
parser=argparse.ArgumentParser()
parser.add_argument('repo',type=Path)
parser.add_argument('hero',choices='war mage priest rogue val gra ast gard wulf slime gori far'.split())
parser.add_argument('seed',type=int)
parser.add_argument('--all-cards',action='store_true')
parser.add_argument('--memory',type=Path,help='Optional local hs_ai snapshot. Different from our fresh comparison.')
a=parser.parse_args()
repo=a.repo.resolve()
def verify(f,target):
 if hashlib.sha256(f.read_bytes()).hexdigest()!=target:raise SystemExit('Unexpected file. Use a separate clean checkout of 3e30e9e.')
verify(repo/'index.html','492d98ca461a240a3772316dea25c922bc56f4f34fd877bf00523d1c74d53a19')
with tempfile.TemporaryDirectory() as td:
 d=Path(td)
 for f in ['index.html','config.js','services.js','tools/hl/dom.js','tools/hl/css.js','tools/hl/chrome_ref.json']:shutil.copy2(repo/f,d)
 shutil.copytree(repo/'stage',d/'stage')
 shutil.copy2(root/'lab/eval.js',d)
 shutil.copy2(root/'lab/observe.js',d)
 env=os.environ.copy();env.pop('MEM',None)
 if a.memory:env['MEM']=str(a.memory.resolve())
 for arm in ['stock','candidate']:
  if arm=='candidate':
   subprocess.run(['git','apply',str(root/'v966-ai.patch')],cwd=d,check=True)
   verify(d/'index.html','785b451b5a12a879e89a069b7edcd54ca0eed25a74ed94a2624cb8386ea682cc')
  subprocess.run(['node','eval.js','index.html','--chars',a.hero,'--seed',str(a.seed),'--n','1','--norp','--out','result.json']+(['--all-cards']if a.all_cards else []),cwd=d,env=env,check=True,timeout=300)
  data=json.loads((d/'result.json').read_text())
  r=data['res'][0]
  print(arm, 'plan',r['plan'],'floor',r['f'],'clear',r['h']['win'],'stuck',r['stuck'],'killer',r['kn'])
  if data['errs'] or data['hlErrs']:raise SystemExit('Simulation errors')
