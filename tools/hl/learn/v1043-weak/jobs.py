import json,sys
# 土台：初期から使える普通のカード。末尾4枚を調べるカードに替える
base={'war':[['a2',5],['a3',2],['a1',1],['d1',2],['h1',5],['dn1',1]],
 'mage':[['a4',5],['a5',3],['d1',2],['h1',4],['dn1',2]],
 'val':[['a8',3],['a4',2],['a2',2],['d1',2],['h1',5],['dn1',2]]}
cards='a1 a2 a3 a4 a5 a6 a7 a8 a9 a10 a11 a12 a13 a14 a15 a16 a17 a24 a25 sb1 c1 d1 d2 d3 w1 h1 h2 h3 ap1 mu1 mb1 du1 du2 dn1 po1 po2 pa1 sl1 fz1'.split()
J=[]
n=int(sys.argv[1]);seed=int(sys.argv[2])
for ch in base:
    for c in cards:
        J.append(dict(tag=c,ch=ch,deck=base[ch]+[[c,4]],plan='tank',n=n,seed=seed,all=1,**{'from':50}))
k=int(sys.argv[3]);json.dump(J[k::2],sys.stdout)
