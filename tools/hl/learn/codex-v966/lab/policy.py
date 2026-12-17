from inspect_runs import *
import hashlib
plans=['syn','atk','focus','tank']
def learn(n=84):
 groups=[batch(j,n)[48:] for j in [0,1]]
 # Give the same weight to initial and full card pools. A 100F clearance
 # earns 40 extra points. Pool 1/3 across conditions for stability.
 weights=[];rows=[]
 for j in [0,1]:
  table={}
  for k in chars:
   d={}
   for p in plans:
    sets=[[x for x in a if x['ch']==k and x['plan']==p] for a in groups]
    a=sets[j];assert len(a)==(n-12)//12
    val=lambda l: statistics.mean(x['f']+40*x['ok']for x in l)
    d[p]=(2*val(a)+val(sets[1-j]))/3
    rows.append([j,k,p,len(a),sum(x['ok']for x in a),round(statistics.mean(x['f']for x in a),2),round(d[p],2)])
   avg=statistics.mean(d.values())
   table[k]={p:round(min(14,max(-14,(v-avg)*.65)),1) for p,v in d.items()}
  weights.append(table)
 return weights,rows
def build(n=84):
 s=Path('stock.html').read_text()
 def sub(a,b):
  nonlocal s
  assert s.count(a)==1,a
  s=s.replace(a,b)
 w,r=learn(n)
 Path('weights.json').write_text(json.dumps(w))
 Path('plans.json').write_text(json.dumps(r))
 sub('function plChoose(ch){',"""// Prior from paired v966 runs. Personal experience gradually supersedes it.
const trialPriors="""+json.dumps(w,separators=(',',':'))+"""
function trialBonus(ch,p){
 const own=OWN().pl?.[ch]||{}
 const n=Object.values(own).reduce((s,o)=>s+(o.n||0),0)
 return (trialPriors[SV.cd.length>=50?1:0][ch]?.[p]||0)*24/(24+n)
}
function plChoose(ch){""")
 sub('+(p==nx?3:0);if(v>bv)','+(p==nx?3:0)+trialBonus(ch,p);if(v>bv)')
 sub('function spVal(k){try{','''function spVal(k){try{
 // The transform card has zero attack. Compare the replacement health and mana pools.
 if(G.ch==='slime'&&SPC[k]?.t==='sptf'){
  const i=SPC[k].tf
  return TFH[i]+TFM[i]/3
 }
 ''')
 sub('function battleAct(){',"""const cannotPayGold=c=>c.t==='spgmb'&&!(G.gold>0)
function battleAct(){""")
 sub('c.mp>mp||fLock(c)?','cannotPayGold(c)||c.mp>mp||fLock(c)?')
 sub('if(c.mp>G.mp){SC','if(cannotPayGold(c))return;if(c.mp>G.mp){SC')
 sub('const accC=k=>','''// Early experience, and enough effective HP to survive the next boss.
const accC=k=>{
 if(G){
  if(k==='book')return G.floor<55?6:G.floor<85?3.5:1
  if(k==='ring1')return G.floor<40||G.ch==='val'?3.4:2.4
  if(k==='gold'&&G.floor>80)return 1
  if(/^hp[2-5]?$/.test(k))return (ACC[k].c||1)+1.65
  if(/^mp[1-5]$/.test(k)){
   if(G.ch==='ast')return (ACC[k].c||1)+2
   if(['gori','far'].includes(G.ch))return .2
  }
 }
 return ''')
 sub("['aster','elf','mc1','mc2','mr1','mr2'].includes(k)?4:0);","['aster','elf','mc1','mc2','mr1','mr2'].includes(k)?4:0)\n}")
 Path('candidate.html').write_text(s)
if __name__=='__main__':build(int(sys.argv[1])if len(sys.argv)>1 else 84)
