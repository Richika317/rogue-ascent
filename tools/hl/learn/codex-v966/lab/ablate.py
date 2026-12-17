from paired import *
D=Path('ablate');D.mkdir(exist_ok=True)
s=Path('candidate.html').read_text()
src=D/'noBook.html'
base=Path('noBook.html')
old="if(k==='book')return G.floor<55?6:G.floor<85?3.5:1"
assert s.count(old)==1
base.write_text(s.replace(old,"if(k==='book')return 1"))
for x,y in read()[0]:
 if x['seq']>=16 or x['ch'] not in ('rogue','gard'):continue
 name=D/str(x['seed'])
 if name.with_suffix('.json').exists():continue
 cmd=['node','eval.js',str(base),'--chars',x['ch'],'--n','1','--norp','--seed',str(x['seed']),'--out',str(name)+'.tmp']+(['--all-cards']if x['full']else [])
 with name.with_suffix('.log').open('w')as l:subprocess.run(cmd,stdout=l,stderr=l,check=True,timeout=300)
 data=json.load(open(str(name)+'.tmp'))
 assert not data['errs'] and not data['hlErrs']
 r=data['res'][0]
 assert not r['stuck']
 r.update(ok=int(r['h']['win']),seed=x['seed'],seq=x['seq'],full=x['full'],obs=data['obs'])
 name.with_suffix('.json').write_text(json.dumps(r,ensure_ascii=False))
 print(time.strftime('%T'),x['ch'],x['seq'],x['f'],y['f'],r['f'],flush=True)
