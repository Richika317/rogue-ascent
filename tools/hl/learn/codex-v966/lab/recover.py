from train import *
def resume(full):
 d=Path('learn'+str(full))
 for i in range(90):
  if (d/f'm{i+1}.json').exists():continue
  team=chars[i%3*4:i%3*4+4]
  for retry in range(1 if (full,i)==(1,17) else 0,4):
   env=str(d/f'm{i}.json')
   os.environ['ATTEMPT']=str(retry)
   try:
    r=play(str(d/f'a{i}'),'stock.html',team,127011+i*173+retry*170137,full,env)
    break
   except Exception as e:
    print('alert',full,i,retry,e,flush=True)
    f=d/f'a{i}.tmp'
    if f.exists():f.rename(f'issues/{full}-{i}-{retry}.json')
  else:raise RuntimeError(i)
  m=json.loads(r['mem'])
  print(time.strftime('%T'),full,i,m['runs'],r['unlock'],r['acc'],[x['f']for x in r['res']],retry,flush=True)
  (d/f'm{i+1}.json').write_text(r['mem'])
if __name__=='__main__':resume(int(sys.argv[1]))
