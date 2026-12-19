/* 称号：プレイ記録の条件を満たすと開放。プレイ記録の画面で選ぶと、みんなの履歴で名前の右に出る。
   開放は記録（ST()）からその場で判定するので、開放済みの一覧は保存しない。選んだ称号は ST().ttl（共有するプレイ記録に入る）。 */
(function(){
 const N=v=>+v||0,sum=o=>Object.values(o||{}).reduce((a,b)=>a+N(b),0)
 const st=()=>{try{hstInit()}catch(e){}return ST()}
 const H=3600
 const FIX=[
  ['clr1','はじめての踏破','100階を1回踏破する',t=>sum(t.cw)>=1],
  ['clr10','踏破の常連','100階を10回踏破する',t=>sum(t.cw)>=10],
  ['clr30','迷宮の覇者','100階を30回踏破する',t=>sum(t.cw)>=30],
  ['allch','万の運命を越えし者','12人全員で100階を踏破する',t=>Object.keys(CH).every(k=>N((t.cw||{})[k])>0)],
  ['spd60','疾風の踏破者','1時間以内に踏破する',t=>N(t.best)>0&&N(t.best)<=H],
  ['spd40','迅雷の踏破者','40分以内に踏破する',t=>N(t.best)>0&&N(t.best)<=40*60],
  ['dmg1k','一撃必殺','1回の攻撃で1000ダメージを与える',t=>N(t.md)>=1000],
  ['dmg5k','破壊の化身','1回の攻撃で5000ダメージを与える',t=>N(t.md)>=5000],
  ['boss50','ボスハンター','ボスを合計50回倒す',t=>sum(t.bk)>=50],
  ['uniq10','ユニーク狩り','ユニークを合計10回倒す',t=>N(t.mk)>=10],
  ['run100','不屈の冒険者','冒険を100回終える',t=>sum(t.cr)>=100],
  ['pt10','冒険好き','合計10時間遊ぶ',t=>N(t.pt)>=10*H],
  ['pt50','迷宮の住人','合計50時間遊ぶ',t=>N(t.pt)>=50*H],
  ['inn50','宿の常連','宿に50回泊まる',t=>N((t.fc||{}).i)>=50],
  ['pray50','祈りの人','50回祈る',t=>N((t.fc||{}).p)>=50],
  ['chest50','宝箱ハンター','宝箱を50回開ける',t=>N((t.fc||{}).c)>=50]
 ]
 const list=()=>FIX.map(([id,n,d,ok])=>({id,n,d,ok})).concat(Object.keys(CH).filter(k=>CH[k]&&CH[k].n).map(k=>({id:'ch_'+k,n:CH[k].n+'の使い手',d:CH[k].n+'で100階を踏破する',ok:t=>N((t.cw||{})[k])>0})))
 const byId=id=>list().find(x=>x.id==id)
 const name=id=>{const x=id&&byId(String(id));return x?x.n:''}
 const cur=()=>{const t=st(),x=byId(t.ttl);if(!x)return'';try{return x.ok(t)?x.id:''}catch(e){return''}}
 window.TTL={list,name,cur}
 window.ttlTag=id=>{const n=name(id);return n?` <small class=ttlTag translate=no>〔${eh(n)}〕</small>`:''}
 window.ttlSet=id=>{const t=st();t.ttl=id||'';try{save()}catch(e){}try{onPlayer()}catch(e){}const o=document.getElementById('stv');if(o)statView()}
 window.ttlSec=()=>{const t=st(),L=list(),c=cur(),open=L.filter(x=>{try{return x.ok(t)}catch(e){return 0}})
  // 言葉の途中で折り返さない：区切りの位置だけで折り返す
  const wb=s=>eh(s).replace(/(の|で|を|に|以内に)(?=[^<])/g,'$1<wbr>')
  const btn=x=>{const ok=open.includes(x),on=x.id==c
   return `<button class="ttlB${on?' on':''}${ok?'':' lock'}" ${ok?`onclick="ttlSet('${x.id}')"`:'disabled'} title="${eh(x.d)}"><b>${ok?'':'🔒 '}${wb(x.n)}</b><small>${wb(x.d)}</small></button>`}
  return `<div class="panel ttlP" style="text-align:left;margin:6px 0"><h3 class=k style="margin:0 0 4px">🏅 称号 <small>（${open.length}/${L.length} 開放）</small></h3><div style="margin-bottom:6px">いまの称号：<b style="color:#ffd84a">${c?eh(name(c)):'なし'}</b>${c?` <button onclick="ttlSet('')">外す</button>`:''}<br><small style="color:var(--mu)">選んだ称号は、みんなの履歴で名前の右に表示されます</small></div><div class=ttlG>${L.map(btn).join('')}</div></div>`}
 // みんなの履歴：名前の右に称号（その人のプレイ記録に入っている称号。自分の分は今の称号）
 const _on=onlName
 onlName=function(r){let id=''
  try{id=(ON.suid&&r.uid==ON.suid)?cur():((ON.pstat||{})[r.uid]||{}).ttl}catch(e){}
  const h=_on.apply(this,arguments)
  if(!id)return h
  const i=h.indexOf('</span>')
  return i<0?h+ttlTag(id):h.slice(0,i+7)+ttlTag(id)+h.slice(i+7)}
 // プレイ記録：画面の横幅いっぱいに、欄を並べて表示。自分の記録では称号の欄を先頭に
 const _sv=statView
 statView=function(src,nm){_sv.apply(this,arguments)
  const o=document.getElementById('stv'),p=o&&o.querySelector('.panel.win');if(!p)return
  p.classList.add('stvWide')
  const secs=[...p.children].filter(e=>e.classList&&e.classList.contains('panel'))
  if(secs.length){const g=document.createElement('div');g.className='stvGrid';secs[0].before(g);secs.forEach(e=>g.appendChild(e))
   if(!src){const w=document.createElement('div');w.innerHTML=ttlSec();p.insertBefore(w.firstChild,g)}}}
 const css=document.createElement('style')
 css.textContent=`#stv{padding:6px!important}
#stv .panel.win.stvWide{max-width:none!important;width:100%;height:100%;box-sizing:border-box}
#stv .stvGrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:0 8px;align-items:start}
#stv .stvGrid>.panel{margin:4px 0!important}
.ttlG{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:6px}
.ttlB{word-break:keep-all;overflow-wrap:normal;display:flex;flex-direction:column;align-items:flex-start;text-align:left;gap:2px;padding:6px 8px;min-height:0;line-height:1.25}
.ttlB small{color:var(--mu);font-size:11px;font-weight:400}
.ttlB.on{outline:2px solid #ffd84a;background:rgba(255,216,74,.16)}
.ttlB.lock{opacity:.5}
.ttlTag{color:#ffd84a;font-weight:700;white-space:nowrap}`
 document.head.appendChild(css)
})();
