/* Text only. Read the resolved card, never roll a hit or mutate the battle. */
window.MFDetails=(()=>{
 const root=document.documentElement
 const lang=['ja','en','zh','ko'].indexOf(root.lang)
 const tr=(text,...args)=>(text.split('|')[lang]||text.split('|')[0]).replace(/@(\d)/g,(_,i)=>args[i])
 const t=Stage.t
 const sizes=['normal','large','xl']
 function reading(key){
  if(!sizes.includes(key)||key==='normal')delete root.dataset.reading
  else root.dataset.reading=key
 }
 try{reading(localStorage.getItem('mf-reading'))}catch{}
 function change(key){reading(key);Stage.save('reading',key)}
 function setting(){
  return '<label id="readSetting">'+t('説明の文字サイズ')+'<select id="readSize" onchange="MFDetails.change(this.value)">'+sizes.map((k,i)=>'<option value="'+k+'" '+(root.dataset.reading===k?'selected':'')+'>'+t(['標準','大','特大'][i])+'</option>').join('')+'</select><small>'+t('カード説明・装備・設定の補足に適用')+'</small></label>'
 }
 function card(c,value){
  const {id,t:type}=c
  const level=c.enh||0,v=value??c.v??0,enemy=!!c.eC
  const lines=[],add=(text,...args)=>lines.push(tr(text,...args))
  const sec=t('秒')
  const names={para:'麻痺|Paralysis|麻痹|마비',freeze:'氷結|Freeze|冰冻|빙결',sleep:'睡眠|Sleep|睡眠|수면',poison:'毒|Poison|中毒|독',rand:'麻痺・氷結・睡眠のどれか|Random paralysis, freeze or sleep|随机麻痹、冰冻或睡眠|마비·빙결·수면 중 하나'}
  function chance(kind,p,noBonus=false){
   const st={t:kind==='rand'?'sleep':kind,p,nb:noBonus}
   return shownChance(st,!enemy)+'%'
  }
  const hit=(mg=c.mg,n=c.hits||1)=>lines.push(t(mg?'魔法':'物理')+' '+v+(n>1?' × '+n:''))
  const guard='盾 +@0|Shield +@0|护盾 +@0|보호막 +@0'
  const pierce='盾を無視|Ignores shields|无视护盾|보호막 무시'
  const wolf='変身中のみ|Only while transformed|仅变身时|변신 중에만'
  if(/^tf\d$/.test(id)){
   const i=+id[2]
   add('戦闘終了まで変身・全回復|Transform and fully restore until battle ends|变身至战斗结束，回满生命和魔力|전투 종료까지 변신, 즉시 완전 회복')
   lines.push('HP '+TFH[i]+' · MP '+TFM[i])
   add('ボス10枚＋自分の手持ちから10枚|10 boss cards + 10 random deck cards|首领牌10张＋随机自有牌10张|보스 10장 + 내 덱 무작위 10장')
   add('HP 0で元に戻り全回復。敵の3行動後に再変身可|At 0 HP, revert and fully heal. Wait 3 enemy actions to transform again.|HP归零时复原并回满，敌人行动3次后可再次变身|HP 0이면 원상 복귀 및 완전 회복. 적 행동 3회 후 재변신 가능')
   return lines
  }
  if(c.bsp||type==='bsp'){
   const b=/^tfb\d$/.test(id)?BSPC[+id[3]]:c
   hit(b.mg||false,b.hits||1)
   if(b.acc)add('命中 @0%|Accuracy @0%|命中 @0%|명중 @0%',b.acc)
   if(b.drain)add('与ダメージの半分を回復|Heal for half the damage dealt|恢复伤害量的50%|피해의 50% 회복')
   if(b.pierce)add(pierce)
   if(b.handLoss&&!/^tfb/.test(id))add('次の手札 −@0（1ターン）|Next hand −@0 for one turn|下回合手牌 −@0|다음 턴 손패 −@0',b.handLoss)
   if(b.blk)add(guard,b.blk*(b.bn==='迷宮の主'?3:1))
   if(b.st==='atkdown')add('相手の攻撃 −@0（3行動）|Target attack −@0 for 3 actions|对方攻击 −@0，持续3次行动|상대 공격 −@0, 3회 행동',Math.max(3,Math.round(c.v*.4)))
   else if(names[b.st])lines.push(tr(names[b.st])+(b.st==='poison'?' +'+(c.pw||b.pw):'')+' · '+chance(b.st,b.p,!!c.bsp&&!/^tfb/.test(id)))
   if(/^tfb/.test(id))add(wolf)
  }else switch(type){
   case 'atk':case 'multi':case 'pierce':case 'drain':
    hit(c.mg,type==='multi'?mhN(c):1)
    if(type==='multi')add('各攻撃の命中 @0%|@0% accuracy per hit|每击命中 @0%|타격당 명중 @0%',Math.round(100*mhP(c,0)))
    if(type==='pierce')add(pierce)
    if(type==='drain'){if(!enemy&&G?.ch==='noct')add('盾で受けた分を含むダメージの25%（切り上げ）×4を吸収・CT−0.8秒|Absorb 4× rounded-up 25% of damage including shield damage; CT −0.8s|吸收含护盾伤害的25%（向上取整）×4，CT−0.8秒|보호막 피해 포함 피해의 25%(올림)×4 흡수, CT−0.8초');else add('与ダメージの25%を回復（切り上げ）|Heal 25% of damage, rounded up|恢复伤害量的25%，向上取整|피해의 25% 회복 (올림)')}
    if(SPH[id]){
     const [kind,p]=SPH[id]
     add('ダメージ時 @0 · @1|On damage @0 · @1|造成伤害时 @0 · @1|피해 시 @0 · @1',tr(names[kind]),chance(kind,p,/^gl/.test(id)))
    }
    if(id==='a17'&&(enemy||c.mp))add('残りMPをすべて使用|Uses all remaining MP|消耗全部剩余MP|남은 MP 모두 소모')
    if(id==='a19')add('HP半分以下で×2、25%以下で×3|×2 at ≤50% HP, ×3 at ≤25% HP|HP≤50%时×2，≤25%时×3|HP 50% 이하 ×2, 25% 이하 ×3')
    if(id==='a23')add('連続使用で倍率 +0.5ずつ|Consecutive uses add 0.5 to the multiplier|连续使用每次倍率 +0.5|연속 사용 시 배율 +0.5')
    if(/^fk[123]$/.test(id)){
     const n=+id[2]
     add('次の1枚が「@0」なら×@1|Play @0 next for ×@1|下一张若为「@0」则×@1|다음 카드가 @0이면 ×@1',t(CARDS['fk'+(n+1)].n),2**(n+1))
    }
    if(id==='fk4'){
     add('MP全回復。5行動の間、CT0.9秒以下の魔法×10・CT0.3秒|Refill MP. Next 5 actions boost spells with CT ≤0.9s to ×10 and 0.3s CT|恢复全部MP。5次行动内，CT≤0.9秒的魔法×10，CT改为0.3秒|MP 완전 회복. 5회 행동 동안 CT 0.9초 이하 마법 ×10, CT 0.3초')
     add('風林火山の使用で終了|Ends on any Wind, Forest, Fire or Mountain card|使用风林火山系列即结束|풍림화산 카드 사용 시 종료')
    }
    break
   case 'sbk':
    add('自分の盾を物理攻撃に変換|Convert your shield to physical damage|将自身护盾转为物理伤害|내 보호막을 물리 피해로 전환')
    add('使用後の盾 @0%|Shield retained @0%|保留护盾 @0%|남는 보호막 @0%',enemy?0:Math.round(100*SBK[Math.min(3,level)]));break
   case 'ctr':
    add('3ターン後、受けたダメージ×@0を返す|After 3 turns, return damage taken ×@0|3回合后返还期间所受伤害×@0|3턴 후 그동안 받은 피해 ×@0 반격',c.m||1)
    add('盾の分も含む。魔法は半分、毒は対象外|Includes blocked damage. Half for magic. No poison.|含护盾吸收量，魔法减半，毒无效|보호막 포함. 마법은 절반, 독 제외')
    add('CT0の物理反撃。攻撃アップが適用される|Zero-CT physical counter; attack buffs apply|CT0物理反击，受攻击增益影响|CT0 물리 반격, 공격 버프 적용');add('再使用で3ターンに戻る|Reuse resets to 3 turns, keeping stored damage|再次使用重置为3回合，保留累计伤害|다시 사용하면 3턴으로 초기화, 누적 피해 유지')
    break
   case 'spmnt':
    add('次の自分のターンまで被ダメージ×@0で反撃|Counter ×@0 until your next turn|下回合前反击所受伤害×@0|내 다음 턴까지 받은 피해 ×@0 반격',5+level)
    add('盾の分も含む。魔法は半分、毒は対象外|Includes blocked damage. Half for magic. No poison.|含护盾吸收量，魔法减半，毒无效|보호막 포함. 마법은 절반, 독 제외')
    add('被弾ごとにHP +555|Heal 555 HP per hit taken|每次受击HP +555|피격 시 HP +555')
    break
   case 'wall':case 'def':
    add(!enemy&&G?.ch==='val'?'盾を@0に置換|Set shield to @0|护盾重置为@0|보호막을 @0로 교체':guard,v)
    if(type==='wall')add('防御アップ −@0（3回）。強い効果は残る|Block @0 more for 3 attacks. Keeps a stronger buff.|3次受击减伤@0。保留更强的效果|3회 피해 −@0. 더 강한 효과는 유지',wallUp(c,!enemy))
    break
   case 'heal':
    if(id==='h5')add('HP全回復（超過回復中は上限まで）|Full heal, including active overheal|回满HP，溢出治疗时回至上限|HP 완전 회복, 초과 회복 중에는 상한까지')
    else lines.push('HP +'+v)
    add('毒解除 @0%|Cure poison @0%|解毒 @0%|해독 @0%',enemy?10:30);break
   case 'poison':
    lines.push(tr(names.poison)+' +'+c.pw+' · '+chance(type,c.p))
    add('行動後、毒の合計分のダメージ|After acting, take damage equal to poison stacks|行动后受到等于毒层数的伤害|행동 후 독 중첩만큼 피해');break
   case 'sleep':case 'para':case 'freeze':
    lines.push(tr(names[type])+' · '+chance(type,c.p))
    if(type==='para')add('次の3回はカード不発・シャッフル不可|Next 3 plays fail. No shuffle.|接下来3次出牌无效，无法洗牌|카드 3회 무효, 셔플 불가')
    if(type==='freeze')add('10秒間行動不能|Cannot act for 10s|10秒内无法行动|10초 행동 불가')
    if(type==='sleep'){
     add('毎ターンHP 1%回復。被ダメージ×2|Heal 1% HP each turn. Take ×2 damage|每回合回复1%生命，受伤×2|매 턴 HP 1% 회복. 피격 시 피해 ×2')
     add('攻撃を受けると起床。最長5行動|Wake on physical or magic hits. Lasts up to 5 actions|受到攻击时醒来。最多持续5次行动|공격을 받으면 깨어남. 최대 5회 행동')
    }
    break
   case 'evade':add('攻撃を2回無効化|Negate 2 attacks|抵挡2次攻击|공격 2회 무효');break
   case 'atkup':case 'mgup':
    add('次の@0攻撃2回 ×@1|Next 2 @0 attacks ×@1|下2次@0攻击 ×@1|다음 @0 공격 2회 ×@1',t(type==='atkup'?'物理':'魔法'),c.m);break
   case 'atkdown':add('敵の攻撃 ×@0（3行動。防御・回復も数える）|Attack ×@0 for 3 actions, including guard and heal|敌方攻击 ×@0，持续3次行动，含防御和回复|적 공격 ×@0, 방어와 회복 포함 3회 행동',c.m);break
   case 'defup':add('被ダメージ −@0（3回）。重ならない|Take @0 less for 3 attacks. Does not stack.|3次受击减伤@0。不可叠加|3회 피해 −@0. 중첩 불가',v);break
   case 'mbar':add('@0ターン、魔法ダメージの1/3を盾に変換|Gain ⅓ of magic damage as shield for @0 turns|@0回合内，魔法伤害的1/3转为护盾|@0턴 동안 마법 피해의 1/3을 보호막으로 획득',3);add('強化ごとに消費MP−15|MP cost −15 per upgrade|每次强化消耗MP−15|강화마다 MP 소모 −15');break
   case 'spimp':hit();add('HP 25%以下で威力×2|×2 at ≤25% HP|HP≤25%时×2|HP 25% 이하 ×2');break
   case 'sptrip':hit(false,3);add('HP半分以下で威力×1.5|×1.5 at ≤50% HP|HP≤50%时×1.5|HP 50% 이하 ×1.5');break
   case 'spsb':case 'sprsh':
    hit();add(guard,c.blk??Math.max(1,Math.round((G?.lv||1)*((type==='sprsh'?1:2)+level*.2))))
    if(type==='spsb')add('HP半分以下で盾×1.5|Shield ×1.5 at ≤50% HP|HP≤50%时护盾×1.5|HP 50% 이하 보호막 ×1.5');break
   case 'spfire':case 'spbolt':case 'spms':
    hit(true)
    if(type==='spbolt')lines.push(tr(names.para)+' · '+chance('para',25))
    if(type==='spms')add('消費前のMP ×@0|Based on MP before casting ×@0|施法前MP ×@0|시전 전 MP ×@0',c.x??+(1.1**level).toFixed(2))
    break
   case 'spice':add('@0秒間凍結。ダメージなし|Freeze for @0s. No damage.|冰冻@0秒，无伤害|@0초 빙결. 피해 없음',c.fz||10+level);break
   case 'spah':add('60秒間、毎秒最大HPの@0%回復|Heal @0% max HP per second for 60s|持续60秒，每秒恢复最大HP的@0%|60초간 매초 최대 HP의 @0% 회복',c.v||3.5);break
   case 'spph':add('25ターン以内に1回、HP@0%で復活して即行動|Revive once at @0% HP within 25 turns and act immediately|25回合内复活1次，恢复@0%生命并立即行动|25턴 내 1회 HP @0%로 부활 후 즉시 행동',c.v||60);break
   case 'spgr':add('最大HPの@0%回復|Restore @0% of max HP|恢复最大HP的@0%|최대 HP의 @0% 회복',45+9*level);break
   case 'spfa':hit();break
   case 'spvn':hit();lines.push(tr(names.poison)+' +'+(c.pw||2));break
   case 'spas':{
    const n=x=>+(x*(1+.2*Math.min(5,level))).toFixed(1)
    add('5秒間カウンター状態。その間は回避50%|Counter stance for 5s with 50% dodge|5秒内进入反击状态，闪避50%|5초간 반격 상태, 회피 50%')
    add('回避したら、その攻撃の@0倍で反撃|Dodge: strike back for ×@0 of the attack|闪避时，以该攻击的@0倍反击|회피하면 그 공격의 @0배로 반격',n(2))
    add('受けたら、その攻撃の@0倍で反撃|Get hit: strike back for ×@0 of the attack|被击中时，以该攻击的@0倍反击|맞으면 그 공격의 @0배로 반격',n(1))
    add('反撃は必ずクリティカル（×2、盾無視）|Counters always crit (×2, ignores shields)|反击必定暴击（×2，无视护盾）|반격은 확정 치명타 (×2, 보호막 무시)')
    add('物理も魔法も返す。盾や防御アップで防いでも返す|Works on physical and magic, even if your shield or defense boost blocks it|物理、魔法均可反击，被护盾或防御提升挡下也会反击|물리와 마법 모두 반격. 보호막이나 방어 상승으로 막아도 반격')
    add('グラビティ系は返せない|Does not work on Gravity attacks|无法反击重力系攻击|그래비티 계열은 반격 불가')
    break
   }
   case 'spdop':add('5ターン、物理攻撃×5|Physical attacks ×5 for 5 turns|5回合内物理攻击×5|5턴간 물리 공격 ×5');break
   case 'spgmb':
    add('所持金10%で抽選（最低1G）|Bet 10% of gold (min 1G)|消耗10%金币（至少1G）|소지금 10% 사용 (최소 1G)')
    add('55%で物理 @0|55% physical hit @0|55%物理攻击 @0|55% 물리 공격 @0',[5,55,555,5555].map(n=>Math.round(n*(1+.2*level))).join(' / '))
    add('ほかに回復・強化・盾・所持金×5・全損・睡眠|Other rolls heal, buff, shield, multiply gold by 5, lose all gold or cause sleep|其他结果为恢复、增益、护盾、金币×5、失去全部金币或睡眠|그 외 회복, 강화, 보호막, 골드 ×5, 골드 전액 손실 또는 수면');break
   case 'spvrs':
    add('次の通常物理カードで追撃。1発ごとに@0%を最大@1回抽選|Next normal physical card chains hits. Up to @1 rolls of @0% per hit|下一张普通物理牌可追击，每击最多判定@1次，每次@0%|다음 일반 물리 카드 연쇄 추가타. 타격당 @0%로 최대 @1회 판정',c.v||50,c.x||2)
    add('追撃は盾を半分無視|Extra hits bypass half the shield|追击无视一半护盾|추가타는 보호막 절반 무시');break
   case 'spvsh':add('次のターンまで盾を@0に置換|Set shield to @0 until next turn|护盾重置为@0，持续至下回合|다음 턴까지 보호막을 @0로 교체',v);break
   case 'spvhl':add('10ターン、ダメージを与えるたび最大HPの@0%回復|Heal @0% max HP per damaging hit for 10 turns|10回合内每次造成伤害恢复最大HP的@0%|10턴간 피해를 줄 때마다 최대 HP @0% 회복',c.v||1);break
   case 'spgb':hit();add('自分の盾×@0。盾は消費しない|Own shield ×@0. Keeps shield.|自身护盾×@0，不消耗护盾|내 보호막 ×@0, 소모 없음',+(2+.4*level).toFixed(1));break
   case 'sppd':hit();add('現在HPの@0%が基礎威力|Base power is @0% of current HP|基础威力为当前HP的@0%|현재 HP의 @0%가 기본 위력',100+20*level);break
   case 'spos':add('@0ターン、MP消費なし・魔法でもMP自然回復・メテオ半減|@0 turns of free spells and MP regen. Meteor power halved.|@0回合内不耗MP，施法仍回蓝，陨石威力减半|@0턴간 MP 소모 없이 마법 사용 시에도 MP 회복. 메테오 위력 절반',5+level);break
   case 'spsis':add('次の物理攻撃 ×@0・CT 1秒|Next physical attack ×@0 with 1s CT|下次物理攻击×@0，CT 1秒|다음 물리 공격 ×@0, CT 1초',20+4*level);break
   case 'spfr1':case 'spfr2':case 'spfr3':
    hit();add('激昂中のみ|Only while enraged|仅激怒时|격노 중에만')
    if(type==='spfr2')add('眠る敵に追加で×2|Extra ×2 against sleeping targets|目标睡眠时额外×2|수면 대상 추가 ×2')
    else lines.push(tr(names.sleep)+' · '+chance('sleep',SPH[id][1]))
    break
   case 'spgsr':hit();add(pierce);break
   case 'spgrp':add('物理攻撃。敵の盾×@0。盾なしなら自分のLv分|Physical hit for enemy shield ×@0, or your level if unshielded|物理攻击，敌方护盾×@0，无盾则为自身等级|적 보호막 ×@0 물리 공격. 없으면 내 레벨만큼',c.x||2);break
   case 'sptea':add('5ターン、回復・物理・魔法 ×@0|5 turns of ×@0 healing, physical and magic power|5回合内恢复、物理和魔法×@0|5턴간 회복·물리·마법 ×@0',c.x||1.7);break
   case 'spwmo':add('5ターン狼に変身し最大HPの30%を回復。通常時の出現率 @0%|Become a wolf for 5 turns and heal 30% of max HP. Draw chance in human form @0%|变狼5回合，回复最大生命值的30%。常态抽到概率@0%|5턴간 늑대로 변신하고 최대 HP의 30% 회복. 평상시 등장 확률 @0%',c.wp||10);break
   case 'spwcn':hit();add(wolf);add('基礎威力は階層×@0|Base power is floor ×@0|基础威力为楼层×@0|기본 위력은 층수 ×@0',1+level);break
   case 'spwdp':add(wolf);add('発動時と変身中の毎ターン開始時に最大HPの@0%回復。元のCT5秒以上は最大3秒（自身・詠唱を除く）|Heal @0% max HP on use and each turn start in wolf form. Cap base CT ≥5s at 3s except this card and chants|发动时及变身期间每回合开始回复最大HP的@0%，原CT≥5秒时上限3秒（自身与吟唱除外）|발동 시와 변신 중 매 턴 시작 시 최대 HP @0% 회복. 기본 CT 5초 이상은 최대 3초(자신과 영창 제외)',c.v||10);break
   case 'spnd':{
    const rank=Math.min(5,level),pc=50+10*rank
    add('最大HPの@0%を基礎威力にして攻撃|Attack with base power equal to @0% of max HP|以最大HP的@0%为基础威力攻击|최대 HP의 @0%를 기본 위력으로 공격',pc)
    add('与えたダメージ分のHPを吸収（あふれた分はオーバーヒール）|Absorb HP equal to damage dealt; excess becomes overheal|吸收造成的伤害等量HP，溢出部分转为超量治疗|입힌 피해만큼 HP 흡수, 초과분은 오버힐')
    break}
   case 'spss':{
    const mult=+(2+.2*Math.min(5,level)).toFixed(1)
    add('現在HPの半分（オーバーヒール込み、切り捨て）を消費|Spend half of current HP, including overheal, rounded down|消耗当前HP的一半，含超量治疗，向下取整|현재 HP의 절반(오버힐 포함, 내림) 소모')
    add('消費したHP×@0の基礎威力で攻撃|Attack with base power equal to HP spent ×@0|以消耗的HP×@0为基础威力攻击|소모 HP×@0를 기본 위력으로 공격',mult)
    break}
   case 'spbg':
    add('相手の次のカードを不発にする|Cancel the next enemy card|使敌方下一张牌失效|적의 다음 카드 무효화')
    add('グラビティはその割合分の最大HPを回復（超過可）。MP消費カードはMPを回復|Gravity restores the corresponding percentage of max HP, allowing overheal. MP-cost cards restore MP.|重力牌按比例回复最大HP，可超量治疗；耗MP牌回复MP|중력은 해당 비율의 최대 HP 회복(오버힐 가능), MP 소비 카드는 MP 회복')
    add('攻撃は威力分のダメージ・吸収、回復はHP回復、デバフは敵へ、バフは自分へ2倍の効果|Attacks deal damage and absorb HP; heals restore HP; debuffs apply to the enemy and buffs to yourself with doubled duration or shield|攻击造成威力等量伤害并吸收，治疗回复HP，减益对敌、增益对己，持续时间或护盾翻倍|공격은 피해 및 HP 흡수, 회복은 HP 회복, 디버프는 적에게, 버프는 자신에게 지속시간 또는 보호막 2배')
    break
   case 'bdef':add('自分と相手の両方に盾 +100|Grant +100 shield to both combatants|双方护盾各+100|자신과 적 모두 보호막 +100');break
   case 'fmoon':add('使用不可（最大強化で進化）|Cannot be played; evolves at max upgrade|无法使用，强化至最高级可进化|사용 불가, 최대 강화 시 진화');break
   case 'lupx':add(wolf);add('変身の残りターン +2。通常時は手札に出ない|Extend transformation by 2 turns. Not drawn in human form.|变身延长2回合，常态不进入手牌|변신 지속 +2턴, 일반 형태에서는 손패에 나오지 않음');break
   case 'bmaj':
    add('50%で相手を10秒間凍結|50% chance to freeze the target for 10 seconds|50%概率冰冻目标10秒|50% 확률로 적을 10초간 빙결')
    add('すでに凍結中なら現在HPの5%を奪い吸収（オーバーヒール可）|If already frozen, steal 5% of current HP and absorb it, allowing overheal|若目标已冰冻，夺取其当前HP的5%并吸收，可超量治疗|이미 빙결 상태면 현재 HP의 5%를 빼앗아 흡수(오버힐 가능)')
    break
   case 'grv':add('最大HPの@0%を削り、盾も@0%減少。防御・回避不可|Remove @0% of max HP and @0% of shield. Cannot be blocked or dodged.|扣除最大HP的@0%和护盾的@0%，不可防御或闪避|최대 HP의 @0%와 보호막 @0% 감소. 방어·회피 불가',c.we?99:c.v);break
   default:return null
  }
  if(c.mg&&ATK.includes(type)&&type!=='spice'&&(enemy||G?.ch!=='val'))add('半分は盾を無視|Half bypasses shields|一半无视护盾|절반은 보호막 무시')
  if(EVO[id]&&CARDS[EVO[id]])add('最大強化 → @0|Max upgrade → @0|满级 → @0|최대 강화 → @0',t(CARDS[EVO[id]].n))
  if(levelCards.has(type))add('キャラのレベル参照|Scales with character level|随角色等级变化|캐릭터 레벨에 비례')
  const cost=[]
  if(c.mp)cost.push('MP '+c.mp)
  if(c.chg)cost.push(tr('詠唱|Cast|吟唱|시전')+' '+c.chg[0]+sec)
  const ct=id==='sp_y3'?10-Math.min(5,level):c.chg?.[1]??c.ct
  if(ct!=null)cost.push('CT '+ct+sec)
  if(level)cost.push('★'+level)
  if(cost.length)lines.push(cost.join(' · '))
  return lines
 }
 // Gear summaries follow the accessory IDs, including all resistance combinations.
 const gearRows={
  ring1:'Power Ring|力量戒指|힘의 반지|攻撃ダメージ +3|Attack damage +3|攻击伤害 +3|공격 피해 +3',
  ring2:'Guard Ring|防御戒指|방어의 반지|防御カードの盾 +3|Guard cards grant +3 shield|防御牌护盾 +3|방어 카드 보호막 +3',
  heal:'Healing Necklace|治愈项链|치유의 목걸이|回復カード +5 HP|Healing cards +5 HP|治疗牌 +5 HP|회복 카드 +5 HP',
  book:'Sage Ring|贤者戒指|현자의 반지|EXP +30%',
  fang:'Fang Necklace|吸血牙项链|흡혈 목걸이|攻撃後にHP +2|HP +2 after attacking|攻击后HP +2|공격 후 HP +2',
  gold:'Gold Ring|黄金戒指|황금 반지|G +30%',
  thorn:'Thorn Ring|尖刺戒指|가시 반지|物理被弾時に10反撃|Reflect 10 on physical hits|受到物理攻击时反击10|물리 피격 시 10 반격',
  guard:'Ward Necklace|守护项链|수호 목걸이|戦闘開始時に盾 +8|Start with 8 shield|开战时护盾 +8|전투 시작 시 보호막 +8',
  ibara:'Briar Ring|荆棘戒指|덩굴 반지|物理被弾時に30反撃|Reflect 30 on physical hits|受到物理攻击时反击30|물리 피격 시 30 반격',
  grar:'Graziel Ring|格拉齐尔戒指|그라지엘 반지|盾の10%を物理攻撃に加算|Add 10% of shield to physical attacks|物理攻击附加护盾的10%|물리 공격에 보호막의 10% 추가',
  valr:'Valkyria Ring|瓦尔基里戒指|발키리아 반지|自分の連撃カード命中100%|Your multi-hit cards have 100% accuracy|己方连击牌命中100%|내 연타 카드 명중 100%',
  gor:'Gorainawo Ring|戈莱纳沃戒指|고라이나워 반지|戦闘・祈りのG×3。戦闘後10%で報酬なし＋所持金半減|Triple battle and prayer gold. 10% risk after battle of no payout and losing half your gold.|战斗和祈祷金币×3。战后10%概率无奖励且金币减半|전투·기도 골드 ×3. 전투 후 10% 확률로 보상 없이 소지금 절반 손실',
  zev:'Zev Ring|泽夫戒指|제브 반지|CT 0.9秒以下なら30%でCT 0|30% chance to skip CT of 0.9s or less|CT≤0.9秒时30%概率免冷却|CT 0.9초 이하면 30% 확률로 CT 0',
  aster:'Astella Ring|阿斯特拉戒指|아스텔라 반지|被ダメージの10%をMPで肩代わり（アステラは100%）。自然回復に最大MPの5%加算|MP absorbs 10% of damage (Astella 100%). Regen +5% max MP.|MP抵消10%伤害（阿斯特拉100%），自然恢复增加最大MP的5%|MP로 피해 10% 흡수 (아스텔라 100%). 자연 회복에 최대 MP 5% 추가',
  fari:'Farisio Ring|法里西奥戒指|파리시오 반지|自動使用率 +10%。激昂中の敵に×1.5|Auto-play chance +10%. ×1.5 against enraged enemies|自动出牌率 +10%，对激怒敌人伤害×1.5|자동 사용 확률 +10%. 격노한 적에게 피해 ×1.5',
  iya:'Iya Ring|伊娅戒指|이야 반지|回復魔法×2・消費MP×1.2|Healing spells ×2, MP cost ×1.2|治疗魔法×2，耗蓝×1.2|회복 마법 ×2, MP 소모 ×1.2',
  elf:'Elfin Ring|艾尔芬戒指|엘핀 반지|最大MP +100。エルフィンはMPの％回復×1.5|Max MP +100. Elfin: % MP recovery ×1.5|最大MP +100，艾尔芬的百分比MP回复×1.5|최대 MP +100. 엘핀은 % MP 회복 ×1.5',
  ast:'Astral Ring|星辰戒指|아스트랄 반지|最大HP +150。アストラルはHP半分以下で攻撃×1.2|Max HP +150. Astral attacks ×1.2 at ≤50% HP|最大HP +150，星辰HP≤50%时攻击×1.2|최대 HP +150. 아스트랄 HP 50% 이하면 공격 ×1.2',
  oni:'Ogre Ring|鬼神戒指|귀신 반지|単発の物理攻撃×2|Single-hit physical attacks ×2|单次物理攻击×2|단발 물리 공격 ×2',
  arc:'Archmage Ring|大法师戒指|대마법사 반지|魔法×1.3|Magic ×1.3|魔法×1.3|마법 ×1.3',
  fmg:'Quick Spell Ring|高速魔法戒指|고속 마법 반지|魔法CT ×0.7|Magic CT ×0.7|魔法CT ×0.7|마법 CT ×0.7',
  asn:'Assassin Ring|刺客戒指|암살 반지|物理CT ×0.8|Physical CT ×0.8|物理CT ×0.8|물리 CT ×0.8',
  crt:'Critical Ring|暴击戒指|치명타 반지|10%で会心（×2・盾無視）|10% crit (×2, ignores shields)|10%暴击（×2，无视护盾）|치명타 10% (×2, 보호막 무시)',
  hlf:'Half Pierce Ring|半穿透戒指|반관통 반지|防御を物理は半分、魔法は全て無視|Physical ignores half of defense, magic ignores all|物理无视一半防御，魔法无视全部|물리는 방어 절반, 마법은 전부 무시',
  bsk:'Berserker Ring|狂战士戒指|광전사 반지|最大HP半減・物理×1.5|Half max HP, physical ×1.5|最大HP减半，物理×1.5|최대 HP 절반, 물리 ×1.5',
  tmr:'Haste Ring|加速戒指|가속 반지|物理CT −0.2秒|Physical CT −0.2s|物理CT −0.2秒|물리 CT −0.2초',
  tmx:'Time Ring|时间戒指|시간의 반지|手札の選択時間 10秒 → 20秒|Decision time 10s → 20s|选牌时间10秒 → 20秒|카드 선택 시간 10초 → 20초',
  tstop:'Time Stop Ring|时停戒指|시간 정지 반지|5%でCT 0|5% chance of zero CT|5%概率免冷却|5% 확률로 CT 0',
  ign:'Gard Ring|加尔德戒指|가르드 반지|盾と防御アップを無視。ガルドは敵の盾の2割を物理攻撃力に|Ignore shield and defense buffs. Gard: add 20% of the enemy shield to physical attack|无视护盾和防御提升，加尔德装备时敌方护盾的20%加到物理攻击力|보호막과 방어 강화 무시. 가르드는 적 보호막의 20%를 물리 공격력에 추가',
  nocr:'Noctilia Ring|诺克蒂莉亚戒指|녹틸리아 반지|吸収量×2（ノクティリアは×3）|Absorbed HP ×2 (Noctilia ×3)|吸收量×2（诺克蒂莉亚×3）|흡수량 ×2 (녹틸리아 ×3)',
  mirr:'Mirei Ring|米蕾戒指|미레이 반지|セールの確率×3|Shop sale chance ×3|商店打折概率×3|상점 세일 확률 ×3',
  wulr:'Wulfia Ring|乌尔菲娅戒指|울피아 반지|自分のバフ+1ターン。ウルフィアは変身+2ターン|Own buffs last 1 more turn. Wulfia: transformation +2 turns|自身增益多持续1回合，乌尔菲娅变身+2回合|자신의 버프 +1턴. 울피아는 변신 +2턴',
  dg5:'Dodge Ring|闪避戒指|회피 반지|回避10%|Dodge 10%|闪避10%|회피 10%',
  soul:'Soul Ring|灵魂戒指|영혼 반지|HP半分で復活。発動後に壊れる|Revive at half HP. Breaks on use.|半血复活，触发后损坏|HP 절반으로 부활 후 파괴',
  nd:'Steadfast Necklace|坚毅项链|불굴의 목걸이|攻撃ダウン無効|Immune to attack down|免疫攻击降低|공격 감소 면역'
 }
 function gearText(k,a){
  const family=k.replace(/\d+$/,''),rank=Number(k.match(/\d+$/)?.[0]||1)
  let row=gearRows[k]
  if(k.startsWith('nr_')){
   const names={p:'毒|Poison|毒|독',a:'麻痺|Paralysis|麻痹|마비',s:'睡眠|Sleep|睡眠|수면',f:'氷結|Freeze|冰冻|빙결'}
   const list=[...k.slice(3)].map(s=>tr(names[s])).join(' · ')
   return [lang?tr('耐性|Resistance Necklace|抗性项链|저항 목걸이'):a.n,list+' '+tr('の確率半減|chance halved|概率减半|확률 절반')]
  }
  if(!row){
   const num=a.d.match(/[\d.]+/)?.[0]
   const groups={
    hp:'Life Necklace|生命项链|생명 목걸이|最大HP +@0|Max HP +@0|最大HP +@0|최대 HP +@0',
    mp:'Mana Necklace|魔力项链|마력 목걸이|最大MP +@0|Max MP +@0|最大MP +@0|최대 MP +@0',
    pu:'Pursuit Ring|追击戒指|추격 반지|物理攻撃に防御無視 +@0|Physical hits add @0 piercing damage|物理额外造成@0穿透伤害|물리 공격에 관통 피해 @0 추가',
    hr:'Healing Ring|治疗戒指|회복 반지|回復カード ×@0|Healing cards ×@0|治疗牌 ×@0|회복 카드 ×@0',
    ar:'Regen Ring|再生戒指|재생 반지|毎ターンHP +@0|HP +@0 per turn|每回合HP +@0|매 턴 HP +@0',
    mr:'Mana Regen Ring|回蓝戒指|마나 재생 반지|毎ターン最大MPの@0%回復|Restore @0% max MP each turn|每回合恢复最大MP的@0%|매 턴 최대 MP @0% 회복',
    ch:'Combo Ring|连击戒指|연타 반지|物理追撃 @0%（連鎖）|@0% physical follow-up, can chain|@0%物理追击，可连锁|물리 추가타 @0%, 연쇄 가능',
    mc:'Spell Chain Ring|连法戒指|연속 마법 반지|魔法追撃 @0%（MP半分・連鎖）|@0% repeat spell at half MP, can chain|@0%魔法追击，耗蓝减半，可连锁|마법 추가타 @0%, MP 절반, 연쇄 가능'
   }
   row=groups[family]?.replaceAll('@0',num)
   if(!row)return [t(a.n),t(a.d)]
  }
  const pieces=row.split('|')
  return [lang?pieces[lang-1]+(gearRows[k]?'':' '+rank):a.n,tr(pieces.slice(3).join('|'))]
 }
 function equipment(keys){
  const visible=SLO.filter(i=>slOn(i)&&ACC[keys[i]])
  if(!visible.length)return '<small>'+t('装備なし')+'</small>'
  return '<details class="gearInfo" ontoggle="if(this.open)this.scrollIntoView({block:&quot;nearest&quot;})"><summary>'+t('装備の詳細')+' · '+visible.length+'</summary>'+visible.map(i=>{
   const k=keys[i],a=ACC[k],[name,effect]=gearText(k,a)
   return '<div><b>'+a.e+name+'</b><br>'+effect+'</div>'
  }).join('')+'</details>'
 }
 return {card,setting,change,equipment,gearText}
})()
