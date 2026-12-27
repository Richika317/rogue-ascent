import json,sys
P=[['a2',5],['a3',4],['a1',2],['d1',2],['h1',5],['dn1',2]]
M=[['a4',6],['a5',5],['d1',2],['h1',5],['dn1',2]]
D={'war':P,'mage':M,'priest':M,'rogue':[['a10',12],['a11',3],['h1',5]],'gori':[['a2',6],['a3',4],['a1',2],['d1',8]],'val':[['a8',6],['a2',4],['d1',2],['h1',6],['dn1',2]],
'gra':[['a2',5],['a3',3],['d1',5],['d2',3],['h1',4]],'ast':[['a4',7],['a5',4],['d1',7],['dn1',2]],'far':P,'gard':P,'wulf':[['a2',5],['a3',4],['a7',2],['d1',2],['h1',5],['dn1',2]],'slime':P,'noct':[['a7',9],['a11',3],['a5',2],['d1',2],['h1',2],['dn1',2]]}
S={'war':'w1 w2 w3','mage':'m1 m2 m3','priest':'p1 p2 p3','rogue':'r1 r2 r3','gori':'g1 g2 g3','val':'v1 v2 v3','gra':'x1 x2 x3','ast':'a1 a2 a3','far':'f1 f2 f3','gard':'d1 d2 d3','wulf':'u1 u2 u3','noct':'y1 y2 y3'}
J=[];n=int(sys.argv[1]);seed=int(sys.argv[2])
for c in D:
    L=['sp_'+x for x in S[c].split()] if c in S else ['tf%d'%i for i in range(9)]
    for s in [None]+L:
        q={'zv':{'sp_r2':'v','sp_r3':'a'}.get(s,'f')} if c=='rogue' else {}
        J.append(dict(tag=s or 'なし',ch=c,deck=D[c],sp=s,plan='tank',aiq=q,gold=20000 if c=='gori' else 0,n=n,seed=seed,**{'from':50}))
json.dump(J[int(sys.argv[3])::2],sys.stdout)
