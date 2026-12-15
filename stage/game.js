/* Experimental presentation. No writes to the save slot, no remote logging. */
window.Stage=(()=>{
 const read=k=>{try{return localStorage.getItem('mf-'+k)}catch{return null}}
 const save=(k,v)=>{try{localStorage.setItem('mf-'+k,v)}catch{}}
 const classic=location.search.includes('classic')||read('fx')==='off'
 const lite=location.search.includes('lite')||location.search.includes('effects')?true:read('lite')===null?matchMedia('(max-width: 900px), (pointer: coarse)').matches:read('lite')==='on'
 const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
 const enabled=()=>!classic&&!window.__fsim&&!reduced()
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
 add('資料一覧','Library','图鉴','도감')
 add('みんなの履歴','Community','大家的记录','모두의 기록')
 add('奇跡の石','Gems','奇迹之石','기적의 돌')
 add('ショップ','Shop','商店','상점')
 add('設定','Settings','设置','설정')
 add('キャラクター','Characters','角色','캐릭터')
 add('デバッグ','Debug','调试','디버그')
 add('戻る','Back','返回','뒤로')
 add('閉じる','Close','关闭','닫기')
 add('次へ：ダンジョン選択','Select dungeon','选择迷宫','던전 선택')
 add('決定','Confirm','确定','확인')
 add('キャンセル','Cancel','取消','취소')
 add('名前を決めてください','Choose a name','请输入名字','이름을 정하세요')
 add('「みんなの履歴」で、あなたの冒険の記録と一緒に表示されます（12文字まで）','Shown with public adventure records (12 characters max)','与冒险记录一起公开显示（最多12字）','모험 기록과 함께 공개됩니다 (최대 12자)')
 add('アストラル','Astral','阿斯特拉尔','아스트랄')
 add('エルフィン','Elfin','艾尔芬','엘핀')
 add('ゼヴ','Zev','泽夫','제브')
 add('イーヤ','Iya','伊娅','이야')
 add('アストインパクト','Astro Impact','星辰冲击','아스트 임팩트')
 add('戦士','Warrior','战士','전사')
 add('魔法使い','Mage','魔法师','마법사')
 add('軽量起動','Lite startup','轻量启动','빠른 시작')
 add('新演出','New effects','新特效','새 효과')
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
 const t=s=>dict.get(s)?.[lang]||s
 function label(text){
  if(!lang)return text
  const key=text.trim().replace(/^[^\p{L}（「\d]+/u,'')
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
  return text
 }
 function translate(a){
  if(!lang||!a||window.__fsim||window.AI?.on)return
  const it=document.createTreeWalker(a,NodeFilter.SHOW_TEXT)
  for(let n;n=it.nextNode();){
   if(n.parentElement.id==='nmv'||n.parentElement.closest('[aria-label="Language"]'))continue
   const value=label(n.data)
   if(value!==n.data)n.data=value
  }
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
 function preference(key,label){
  return `<label><input type="checkbox" data-pref="${key}" ${read(key)==='on'?'checked':''} onchange="Stage.save(this.dataset.pref,this.checked?'on':'off')">${t(label)}</label>`
 }
 function options(){return menu()+'<div class="mfMenu"><label><input type="checkbox" '+(!classic?'checked':'')+' onchange="Stage.save(\'fx\',this.checked?\'on\':\'off\')">'+t('新演出')+'</label><label><input type="checkbox" '+(lite?'checked':'')+' onchange="Stage.save(\'lite\',this.checked?\'on\':\'off\')">'+t('軽量起動')+'</label><small>'+t('次回起動時に適用')+'</small><details><summary>'+t('エラー記録')+' ('+errors.length+')</summary>'+errors.map(e=>e.join(' ')).join('<br>')+'</details></div><div class="mfMenu pace">'+preference('introOnce','キャラ紹介は各キャラ初回のみ')+preference('quickDefeat','通常敵の撃破を短縮')+'</div>'}
 function impact(c,p,T){
  if(!enabled()||!window.CardFX)return false
  const id=CardFX.resolve(c)
  if(!CardFX.show(id,T,true,document.body,!p,p?B.chain:0))return false
  if(id==='bsp0'&&!p&&B.hitT)popN('p',''+B.hitT,'#ff6540',B.hitT)
  if(c.t==='spas')popN('e','CRITICAL!','#ff4a4a',0,1)
  if(id==='sp_w1'||id==='a25'||id==='bsp9'){
   scrShake(9,330)
   if(SV.shk!==0)document.querySelector(p?'.aenemy':'.achar')?.animate([{translate:'0'},{translate:'-7px'},{translate:'5px'},{translate:'0'}],{duration:125,iterations:2})
  }
  return true
 }
 return {skipIntro,quickDefeat,menu,options,impact,label,translate,enabled,t,save,lite,classic,locale:v=>{save('locale',v);location.reload()}}
})()
