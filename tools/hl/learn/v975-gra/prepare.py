# 記録つきの測定用コピーを作る: python3 prepare.py 出力フォルダ
# 出力: L0（今の動き） La（回復6枚） Lb（回復を早める） Lc（攻撃ダウン3枚）。例外が出たら置き換え先の文が変わっている
import os,sys
here=os.path.dirname(os.path.abspath(__file__));root=os.path.abspath(os.path.join(here,'../../../..'));out=sys.argv[1]
s=open(os.path.join(root,'index.html'),encoding='utf8').read()
rec=open(os.path.join(here,'recorder.js'),encoding='utf8').read()
head='/* SE音量の均一化 3回目'
assert s.count(head)==1
i=s.index('\n',s.index(head))+1
s=s[:i]+rec+s[i:]
q='if(P.wall){q.def=10;q.atkdown=1;q.heal=4;q.buff=0}';h='G.hp<maxHP()*.6&&G.mp>maxMP()*.6)return v+AI.P.hlr'
assert s.count(q)==1 and s.count(h)==1
V={'L0':(q,h),'La':(q.replace('heal=4','heal=6'),h),'Lb':(q,h.replace('maxHP()*.6','maxHP()*.75').replace('maxMP()*.6','maxMP()*.4')),'Lc':(q.replace('atkdown=1','atkdown=3'),h)}
os.makedirs(out,exist_ok=True)
for k,(a,b) in V.items():open(os.path.join(out,k+'.html'),'w',encoding='utf8').write(s.replace(q,a).replace(h,b))
for n in os.listdir(root):
    if n not in('index.html','.git') and not os.path.lexists(os.path.join(out,n)):os.symlink(os.path.join(root,n),os.path.join(out,n))
