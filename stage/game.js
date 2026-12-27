/* Experimental presentation. No writes to the save slot, no remote logging. */
window.Stage=(()=>{
 const read=k=>{try{return localStorage.getItem('mf-'+k)}catch{return null}}
 const save=(k,v)=>{try{localStorage.setItem('mf-'+k,v)}catch{}}
 const classic=location.search.includes('classic')||read('fx')==='off'
 const lite=location.search.includes('lite')||location.search.includes('effects')?true:read('lite')===null?matchMedia('(max-width: 900px), (pointer: coarse)').matches:read('lite')==='on'
 // 端末の「アニメーションを減らす」（Windowsのアニメーション効果オフなど）では旧演出にしない。設定の「新演出」だけで決める
 const enabled=()=>!classic&&!window.__fsim
 const root=document.documentElement
 root.classList.toggle('stageFX',!classic)
 root.classList.toggle('stageLite',lite&&!classic)
 const locales=['ja','en','zh','ko']
 let lang=Math.max(0,locales.indexOf((read('locale')||navigator.language).slice(0,2)))
 root.lang=locales[lang]
 const dict=new Map()
 const add=(ja,en,zh,ko)=>dict.set(ja,[ja,en,zh,ko])
 add('冒険に出る','Start adventure','开始冒险','모험 시작')
 add('続きから','Continue','继续冒险','이어하기')
 add('チュートリアル','Tutorial','教程','튜토리얼')
 add('（はじめての方はこちら）','(New players)','（新手指南）','(처음이라면)')
 add('模擬戦闘','Practice','模拟战斗','모의 전투')
 add('プレイ記録','Records','游戏记录','플레이 기록')
 add('プレイ履歴','Records','游戏记录','플레이 기록')
 add('AIお任せ','AI play','自动战斗','AI 자동')
 add('資料一覧','Library','图鉴','도감')
 add('みんなの履歴','Community','大家的记录','모두의 기록')
 add('奇跡の石','Gems','奇迹之石','기적의 돌')
 add('ショップ','Shop','商店','상점')
 add('設定','Settings','设置','설정')
 add('キャラクター','Characters','角色','캐릭터')
 add('デバッグ','Debug','调试','디버그')
 add('戻る','Back','返回','뒤로')
 add('閉じる','Close','关闭','닫기')
 add('決定','Confirm','确定','확인')
 add('キャンセル','Cancel','取消','취소')
 add('名前を決めてください','Choose a name','请输入名字','이름을 정하세요')
 add('「みんなの履歴」で、あなたの冒険の記録と一緒に表示されます（12文字まで）','Shown with public adventure records (12 characters max)','与冒险记录一起公开显示（最多12字）','모험 기록과 함께 공개됩니다 (최대 12자)')
 add('アストラル','Astral','阿斯特拉尔','아스트랄')
 add('エルフィン','Elfin','艾尔芬','엘핀')
 add('ゼヴ','Zev','泽夫','제브')
 add('イーヤ','Iya','伊娅','이야')
 add('ノクティリア','Noctilia','诺克蒂莉亚','녹틸리아')
 add('アストインパクト','Astro Impact','星辰冲击','아스트 임팩트')
 add('戦士','Warrior','战士','전사')
 add('魔法使い','Mage','魔法师','마법사')
 add('軽量起動','Lite startup','轻量启动','빠른 시작')
 add('新演出','New effects','新特效','새 효과')
 add('起動時にオープニングを再生','Play opening on startup','启动时播放开场影片','시작 시 오프닝 재생')
 add('映像を見る','Watch clips','观看影片','영상 보기')
 add('端末に合わせる','Automatic','跟随系统','자동')
 add('次回起動時に適用','Applies on next launch','下次启动时生效','다음 실행 시 적용')
 add('エラー記録','Error log','错误记录','오류 기록')
 add('演出と効果音を試す','Try effects','测试特效','효과 테스트')
 
 add('カード演出','Card effects','卡牌特效','카드 효과')
 add('キャラ紹介へ','Character intro','角色介绍','캐릭터 소개')
 add('再生','Replay','播放','재생')
 add('アプリをインストール','Install','安装应用','앱 설치')
 add('Googleでログイン','Sign in with Google','使用 Google 登录','Google 로그인')
 add('パッチノート','Patch notes','更新日志','패치 노트')
 add('AIオートプレイ','AI autoplay','自动战斗','AI 자동 플레이')
 for(const row of window.stageText.split('\n'))add(...row.split('|'))
 const t=s=>dict.get(s)?.[lang]||(lang&&window.mfSupplement?.[s]?.[lang-1])||s
 const jp=/[ぁ-ヿ一-龯]/
 const alt=s=>s.split('|')[lang-1]
 const seen=new WeakMap()
 const made=new Set() // 訳した結果。描き直しで同じ字が新しく入ったとき、もう一度訳さない（中国語の「1次」が「1下次」になっていた）
 let ready=false,parts
 function guide(html){
  if(!lang)return html
  const plain=html.replace(/<[^>]+>/g,'')
  const row=window.mfGuide.find(([key])=>plain.includes(key))
  return row?'<p>'+row[lang]+'</p>':html
 }
 function dialogue(raw,bi,who,i){
  if(!lang||!window.mfLines)return raw
  if(G.ch==='slime'&&who==='p')return raw
  const {bosses,heroes}=mfLines
  const lines=who==='b'?bosses[bi]:heroes[G.ch]
  return lines?alt(lines[+(i>1||i===1&&who==='b')]):t(raw)
 }
 // Bind late: the main script declares the data after Stage has loaded.
 function bind(){
  if(ready||!lang||!window.mfLines||typeof MFDetails==='undefined')return
  const {heroes,speech}=mfLines
  const register=(ja,value)=>{if(ja&&value)dict.set(ja,[ja,...value.split('|')])}
  for(const [k,a] of Object.entries(ACC)){
   const [name,effect]=MFDetails.gearText(k,a)
   for(const [key,value] of [[a.n,name],[a.d,effect]]){
    if(!key||value===key)continue
    const entry=dict.get(key)||[key];entry[lang]=value;dict.set(key,entry)
   }
  }
  for(const [key,source] of Object.entries({bs:BSAY,pl:PLN,sh:SHH,fr:FRZSAY,pa:PARSAY,wb:WBS})){
   for(const [ch,moods] of Object.entries(source)){
    for(const [mood,set] of Object.entries(moods)){
     const hero=heroes[ch]||heroes.wulf
     const line=key==='fr'||key==='pa'?speech[mood==='e'?'free':key==='fr'?'frozen':'para']:
      mood==='start'?hero[0]:mood==='boss'?hero[1]:speech[mood]
     for(const raw of set)if(jp.test(raw))register(raw,line)
    }
   }
  }
  for(const raw of SKL)register(raw,speech.browse)
  for(const raw of SLPSAY)register(raw,'Zzz…|呼……|쿨쿨…')
  for(const [key,lines] of Object.entries(SHM))for(const raw of lines)register(raw,key.startsWith('rest')?speech[key]:speech.sale)
  ready=true
  const keys=[...dict.keys()].filter(k=>k&&jp.test(k)&&k.length<=36&&!/[\\^$.*+?()[\]{}|]/.test(k)).sort((a,b)=>b.length-a.length)
  parts=new RegExp(keys.join('|'),'gu')
 }
 function composite(s){
  if(!parts||!jp.test(s))return s
  if(dict.has(s))return t(s)
  if(/^残り\s*\d+回$/.test(s))return t('残り')+' '+s.match(/\d+/)[0]
  const sp=lang===2?'':' '
  return s.replace(parts,m=>sp+t(m)+sp).replace(/ +/g,' ').trim()
 }
 function log(s){
  if(!lang)return s
  const result=s.replaceAll('【ボス】',' · '+t('ボス')+' ').split(/(「[^」]*」|　|→|！|（|）|・)/).map(chunk=>{
   if(chunk.startsWith('「'))return t(chunk.slice(1,-1))
   if(chunk==='の'||chunk==='！')return ''
   if(chunk==='・')return '·'
   chunk=chunk.trim().replace(/の$/,'').replace(/^(の|を)/,'').replaceAll('、',' · ')
   if(chunk.includes('秒間凍らせた'))chunk=chunk.replace(/を(?=\d)/,' ')
   chunk=chunk.replace(/(HP|CT)(が|を)(?=\d)/g,'$1 ')
   return composite(chunk)
  }).filter(Boolean).join(' ')
  return result.replaceAll('（','(').replaceAll('）',')').replace(/ +/g,' ').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
 }
 function node(n){
  const el=n.parentElement
  if(!el||!jp.test(n.data)||seen.get(n)===n.data||made.has(n.data)||el.closest('script,style,textarea,input,[contenteditable],.rcml,.rcmv,#nmv,#dtx,[aria-label="Language"],[translate="no"],.alog,#logvb'))return
  const value=label(n.data)
  if(value!==n.data)n.data=value
  seen.set(n,value)
 }
 function localize(){
  if(!lang||window.__fsim)return
  bind()
  translate(document.body)
  new MutationObserver(rows=>{
   if(window.__fsim||window.AI?.on)return
   for(const row of rows){
    if(row.type==='characterData'){node(row.target);continue}
    for(const el of row.addedNodes){
     if(!el.isConnected)continue
     if(el.nodeType===3)node(el)
     else if(el.nodeType===1)translate(el)
    }
   }
  }).observe(document.body,{childList:true,subtree:true,characterData:true})
 }
 if(lang)document.addEventListener('DOMContentLoaded',localize,{once:true})

 // Translate parameterized text before token replacement can split a name or a sentence.
 function specialSummary(name,average,count,clears){
  if(!lang)return ''
  const floor=Math.round(average*10)/10
  const entry=alt(`Avg. F${floor} (${clears}/${count} cleared)|平均${floor}层（通关${clears}/${count}）|평균 ${floor}층 (클리어 ${clears}/${count})`)
  return t(name)+' · '+entry
 }
 function dynamicLabel(s){
  {let q;const pre=(s.match(/^🔒 /)||[''])[0],b=s.slice(pre.length)
   if((q=b.match(/^(.+)で100階を(\d+)回踏破する$/)))return pre+alt(`Clear floor 100 as ${t(q[1])} (×${q[2]})|用${t(q[1])}通关100层${q[2]}次|${t(q[1])}(으)로 100층 ${q[2]}회 클리어`)
   if((q=b.match(/^(.+)を倒す$/))&&dict.has(q[1]))return pre+alt(`Defeat ${t(q[1])}|击败${t(q[1])}|${t(q[1])} 처치`)
   if((q=b.match(/^(.+)を10回倒す$/))&&dict.has(q[1]))return pre+alt(`Defeat ${t(q[1])} 10 times|击败${t(q[1])}10次|${t(q[1])} 10회 처치`)
   if((q=b.match(/^(.+)に負ける$/))&&dict.has(q[1]))return pre+alt(`Lose to ${t(q[1])}|输给${t(q[1])}|${t(q[1])}에게 패배`)
   if((q=b.match(/^(.+)討伐$/))&&dict.has(q[1]))return pre+alt(`${t(q[1])} Slayer|讨伐${t(q[1])}|${t(q[1])} 토벌`)
   if((q=b.match(/^(.+)の天敵$/))&&dict.has(q[1]))return pre+alt(`Nemesis of ${t(q[1])}|${t(q[1])}的天敌|${t(q[1])}의 천적`)
   if((q=b.match(/^（(\d+)\/(\d+) 開放）$/)))return alt(`(${q[1]}/${q[2]} unlocked)|（已解锁${q[1]}/${q[2]}）|(${q[1]}/${q[2]} 해금)`)}
  let m
  if((m=s.match(/^(\d+)件（最新(\d+)件の範囲）$/)))return alt(`${m[1]} of the latest ${m[2]}|最近${m[2]}条中的${m[1]}条|최근 ${m[2]}건 중 ${m[1]}건`)
  if((m=s.match(/^踏破ボーナス 奇跡の石 [＋+](\d+)$/)))return alt('Clear bonus · Gems|通关奖励 · 奇迹石|클리어 보너스 · 기적의 돌')+' +'+m[1]
  if((m=s.match(/^最新(\d+)件（最大(\d+)件）$/)))return alt(`Latest ${m[1]} of ${m[2]}|最近${m[1]}条（上限${m[2]}）|최근 ${m[1]}건 (최대 ${m[2]}건)`)
  if((m=s.match(/^(.+)専用・(\d+)階以降に出現$/)))return t(m[1])+' · '+alt(`Exclusive, F${m[2]}+|专属，第${m[2]}层起|전용, ${m[2]}층부터`)
  if((m=s.match(/^(.+)のスキン　画像を押すと大きく表示$/)))return t(m[1])+' · '+alt('Tap a skin to enlarge|点击放大皮肤|스킨을 눌러 확대')
  if((m=s.match(/^(.+)（水着）$/)))return t(m[1])+' · '+alt('Swimsuit|泳装|수영복')
  if((m=s.match(/^レベルアップ：(.+)$/)))return alt('Level up|升级|레벨 업')+' · '+m[1]
  if((m=s.match(/^（あと(\d+)）$/)))return alt(`(${m[1]} left)|（还需${m[1]}）|(${m[1]} 남음)`)
  if((m=s.match(/^（(\d+)枚・数値はアクセサリー込み）$/)))return alt(`(${m[1]} cards, gear included)|（${m[1]}张，已计入饰品加成）|(${m[1]}장, 장비 효과 포함)`)
  if((m=s.match(/^(?:強さ ×([\d.]+)　)?獲得経験値 (\d+)　獲得ゴールド (\d+)$/)))return (m[1]?alt('Power|强度|위력')+' ×'+m[1]+' · ':'')+'EXP +'+m[2]+' · '+m[3]+' G'
  if((m=s.match(/^今のバージョン：(v\d+)$/)))return alt('Current|当前版本|현재 버전')+' '+m[1]
  if((m=s.match(/^の「(.+)」でやられた$/)))return ' · '+t(m[1])
  if((m=s.match(/^：(.+?) 平均([.\d]+)階（(\d+)回）/)))return ' · '+t(m[1])+' · '+alt(`Avg. F${m[2]} (${m[3]} runs)|平均${m[2]}层（${m[3]}次）|평균 ${m[2]}층 (${m[3]}회)`)
  if(s.includes('最後のHP'))return s.replace('最後のHP',alt('Final HP|最终HP|최종 HP')).replace('／',' / ')
  if(s.endsWith(' のプレイ記録'))return s.replace(' のプレイ記録',' · '+alt('Stats|统计|기록'))
  if(s.includes('ミュート:'))return s.replace('ミュート',alt('Mute|静音|음소거'))
  if(s.includes('キャッシュ:'))return s.replace('キャッシュ',alt('Cache|缓存|캐시'))
  if((m=s.match(/^(\d+)種 \/ 敵(\d+)種$/)))return m[1]+' / '+m[2]+' '+t('敵')
  if(s.match(/\(\d+文字\)$/))return s.replace('文字',alt(' chars|字|자'))
  for(const [re,out] of window.mfPatterns||[])if((m=re.exec(s)))return out[lang-1].replace(/\$(\d)/g,(_,i)=>jp.test(m[i]||'')?composite(m[i]):m[i]??'')
  if(/^\d+(\.\d+)?:9（/.test(s))return s.replaceAll('（',' (').replaceAll('）',')').replaceAll('・',', ')
 }
 function label(text){
  if(!lang||made.has(text))return text
  const value=label0(text)
  if(value!==text&&jp.test(value)){if(made.size>4000)made.clear();made.add(value).add(value.trim())}
  return value
 }
 function label0(text){
  if(!lang)return text
  const dynamic=dynamicLabel(text.trim())
  if(dynamic)return text.replace(text.trim(),()=>dynamic)
  const key=text.trim().replace(/^[^\p{L}（「\d]+/u,'')
  if(dict.has(text.trim()))return text.replace(text.trim(),t(text.trim()))
  if(dict.has(key))return text.replace(key,t(key))
  if(/^\d+階$/.test(key))return key.replace('階','F')
  if(/^所持：[0-9]+個$/.test(key))return t('所持数')+' '+key.match(/\d+/)[0]
  if(/^\+?\d+個$/.test(text.trim()))return text.replace('個','')
  if(/^最大(HP|MP) /.test(key))return key.replace('最大',t('最大')+(lang===2?'':' '))
  if(key.endsWith('【ボス】'))return t(key.slice(0,-4))+' · '+t('ボス')
  if(/^(物理|魔法)ダメージ /.test(key))return t(key.slice(0,2))+' '+key.split(' ')[1]
  if(/^強化 ★/.test(key))return text.replace('強化',t('強化'))
  if(/^（効果×/.test(key))return text.replace('効果','')
  if(/^戦闘スピード：/.test(key))return text.replace('戦闘スピード：',t('戦闘スピード：'))
  if(/^端末：/.test(key))return ['','Device','设备','기기'][lang]+' · '+navigator.platform
  if(/^\d+階( 攻略中)?$/.test(key))return key.replace('階','F').replace('攻略中',t('攻略中'))
  if(/^敵の強さ ×/.test(key))return text.replace('敵の強さ',t('敵の強さ'))
  if(/^魔法・/.test(key))return t(key.slice(3))
  if(/^シャッフル ⏱/.test(key))return '🔀 '+t('シャッフル')+(key.includes('連続不可')?' · '+t('連続不可'):' · CT 1'+t('秒'))
  if(key.startsWith('行動できる！'))return t('行動できる！')+(key.includes('時間停止中')?' · '+t('時間停止中')+' ':'')
  if(key==='秒）')return 's'
  if(key==='⚠時間が動き出した！'||key==='時間が動き出した！')return ['','⚠ Time resumed','⚠ 时间恢复','⚠ 시간 재개'][lang]
  if(key==='凍っている…（あと')return ['','❄ Frozen ','❄ 冻结 ','❄ 빙결 '][lang]
  if(window.mfSupplement?.[key])return text.replace(key,()=>t(key))
  if(/\S\s*\n\s*\S/.test(text))return text.split('\n').map(x=>jp.test(x)?label0(x):x).join('\n')
  return text.replace(text.trim(),()=>composite(text.trim()))
 }
 function translate(a){
  if(!lang||!a||window.__fsim||window.AI?.on)return
  const it=document.createTreeWalker(a,NodeFilter.SHOW_TEXT)
  for(let n;n=it.nextNode();)node(n)
  for(const tag of a.querySelectorAll('.sbub[data-n],.pbub[data-n]'))tag.dataset.n=t(tag.dataset.n)
  if(a.matches?.('.sbub[data-n],.pbub[data-n]'))a.dataset.n=t(a.dataset.n)
  for(const input of a.querySelectorAll('[placeholder]'))if(jp.test(input.placeholder))input.placeholder=label(input.placeholder)
  if(a.id==='st'){
   a.querySelectorAll('#arsel optgroup').forEach((g,i)=>g.label=[[],['Landscape','Portrait'],['横屏','竖屏'],['가로','세로']][lang][i])
   a.querySelectorAll('#arsel optgroup option').forEach(o=>o.textContent=o.value)
  }
 }
 const errors=[]
 function record(type,line=0){
  errors.push([type,line,new Date().toISOString()]);if(errors.length>20)errors.shift()
  try{sessionStorage.setItem('mf-errors-local',JSON.stringify(errors))}catch{}
 }
 addEventListener('error',e=>record('JS',e.lineno))
 addEventListener('unhandledrejection',()=>record('Promise'))
 function menu(){return '<div class="mfMenu"><a href="stage/">▶ '+t('映像を見る')+'</a><a href="#" onclick="event.preventDefault();CardFX.gallery()">✦ '+t('カード演出')+'</a><select aria-label="Language" onchange="Stage.locale(this.value)">'+['','ja','en','zh','ko'].map((v,i)=>'<option value="'+v+'" '+((read('locale')||'')===v?'selected':'')+'>'+[t('端末に合わせる'),'日本語','English','简体中文','한국어'][i]+'</option>').join('')+'</select></div>'}
 const skipIntro=k=>read('introOnce')==='on'&&read('seen-'+k)==='1'
 const quickDefeat=()=>read('quickDefeat')==='on'
 const openingEnabled=()=>read('opening')!=='off'
 function openingOption(){
  return `<div class="mfMenu pace" style="justify-content:flex-start;margin-top:8px"><label><input id="openingPref" type="checkbox" ${openingEnabled()?'checked':''} onchange="Stage.save('opening',this.checked?'on':'off')">${t('起動時にオープニングを再生')}</label><small>${t('次回起動時に適用')}</small></div>`
 }
 function preference(key,label){
  return `<label><input type="checkbox" data-pref="${key}" ${read(key)==='on'?'checked':''} onchange="Stage.save(this.dataset.pref,this.checked?'on':'off')">${t(label)}</label>`
 }
 const leftHand=()=>read('hand')==='left'
 const confirmSwap=()=>read('confirmSwap')!=='off'
 function controls(){
  return `<div class="mfMenu pace"><label>${t('利き手')} <select id="handSide" onchange="Stage.save('hand',this.value)"><option value="right">${t('右手')}</option><option value="left" ${leftHand()?'selected':''}>${t('左手')}</option></select></label><label><input type="checkbox" data-pref="confirmSwap" ${confirmSwap()?'checked':''} onchange="Stage.save('confirmSwap',this.checked?'on':'off')">${t('カード交換時に確認する')}</label></div>`
 }
 // setTimeout in index.html already uses battle time. Keep RAF, WAAPI
 // and CSS on that timeline too, without scaling the timeout a second time.
 let base=0,wall=0,rate=1
 const now=(time=performance.now())=>base+(time-wall)*rate
 const tracked=new WeakSet()
 function pace(a){
  if(rate===1||!a)return a
  tracked.add(a)
  a.playbackRate=rate
  return a
 }
 function syncSpeed(){
  const next=(mode==='battle'||mode==='boss')?spdC():1
  if(next===rate)return
  const time=performance.now()
  base=now(time);wall=time;rate=next
  for(const a of document.getAnimations()){
   // These layers can be attached to body outside the arena, even when created at 1x.
   const target=a.effect?.target
   const immediate=a.id==='handFront'||target?.closest('.gaugeBreak,.hpTrail,.handFlight')
   if(immediate||tracked.has(a)||target?.closest('.arena,#cutin,#fx')){
    tracked.add(a)
    // updatePlaybackRate queues the change until a later paint.
    if(immediate)a.playbackRate=next
    else a.updatePlaybackRate(next)
   }
  }
 }
 const animate=Element.prototype.animate
 if(animate)Element.prototype.animate=function(...args){
  const animation=animate.apply(this,args)
  return rate===1||this.closest('#st,#mn,dialog,.mfMenu')?animation:pace(animation)
 }
 function cssPace(e){
  if(rate===1||e.target.closest('#st,#mn,dialog,.mfMenu'))return
  for(const a of e.target.getAnimations())if(!tracked.has(a))pace(a)
 }
 document.addEventListener('animationstart',cssPace,true)
 document.addEventListener('transitionrun',cssPace,true)
 const screenTarget=()=>({left:0,top:0,width:innerWidth,height:innerHeight})
 function options(){return menu()+controls()+'<div class="mfMenu"><label><input type="checkbox" '+(!classic?'checked':'')+' onchange="Stage.save(\'fx\',this.checked?\'on\':\'off\')">'+t('新演出')+'</label><label><input type="checkbox" '+(lite?'checked':'')+' onchange="Stage.save(\'lite\',this.checked?\'on\':\'off\')">'+t('軽量起動')+'</label><small>'+t('次回起動時に適用')+'</small><details><summary>'+t('エラー記録')+' ('+errors.length+')</summary>'+errors.map(e=>e.join(' ')).join('<br>')+'</details></div><div class="mfMenu pace">'+preference('introOnce','キャラ紹介は各キャラ初回のみ')+preference('quickDefeat','通常敵の撃破を短縮')+'</div>'}
 function impact(c,p,T){
  if(!enabled()||!window.CardFX)return false
  const id=CardFX.resolve(c)
  if(!CardFX.show(id,T,true,document.body,!p,p?B.chain:0))return false
  if(id==='bsp0'&&!p&&B.hitT)popN('p',''+B.hitT,'#ff6540',B.hitT)
  if(id==='sp_w1'||id==='a25'||id==='bsp9'){
   scrShake(9,330)
   if(SV.shk!==0)document.querySelector(p?'.aenemy':'.achar')?.animate([{translate:'0'},{translate:'-7px'},{translate:'5px'},{translate:'0'}],{duration:125,iterations:2})
  }
  return true
 }
 return {guide,specialSummary,span:(ms,min)=>Math.max(ms,min*rate),speed:()=>rate,dialogue,log,now,syncSpeed,screenTarget,leftHand,confirmSwap,skipIntro,quickDefeat,openingEnabled,openingOption,menu,options,impact,label,translate,enabled,t,save,lite,classic,locale:v=>{save('locale',v);location.reload()}}
})()
