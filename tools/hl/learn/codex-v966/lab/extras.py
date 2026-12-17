from paired import *
def evaluate(a):
 rows=[];summary=[]
 for ch in ('rogue','gard'):
  trip=[]
  for x,y in by(a,ch):
   f=Path(f'ablate/{x["seed"]}.json')
   if not f.exists():continue
   z=json.loads(f.read_text())
   assert all(t['plan']=='tank'for t in (x,y,z))
   trip.append([x,y,z])
   def gear(r):return '・'.join(k for o in r['obs'] if o[0]==50 for k in o[5] if k)
   rows.append([cn[ch],x['seed'],x['full'],*(t['ok']for t in (x,y,z)),*(gear(t)for t in (x,y,z))])
  if trip:
   summary.append([cn[ch]]+[str(sum(r[i]['ok']for r in trip))+'/'+str(len(trip)) for i in range(3)])
 return rows,summary
if __name__=='__main__':print(evaluate(read()[0])[1])
