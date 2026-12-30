// Keep whole sentences together. The Japanese ability layout splits at punctuation.
window.MFProfile=(()=>{
 const index=['en','zh','ko'].indexOf(document.documentElement.lang)
 const data={
 war:[
 ['Last stand','绝境反击','배수의 진'],
 ['Calm and collected, Astral burns with passion when it counts.','平时沉着冷静，关键时刻却会燃起斗志。','침착하지만 결정적인 순간에는 뜨겁게 싸운다.'],
 ['Single physical hits ×1.2. Gain a shield equal to 40% of physical attack power on hit.','单次物理攻击×1.2。物理命中时获得相当于攻击力40%的护盾。','단발 물리 공격 ×1.2. 물리 적중 시 공격력의 40%만큼 보호막 획득.'],
 ['At half HP or less, physical damage ×1.5 and physical crit rate 20%. At ≤25% HP, physical damage ×2 and damage taken −30%.','HP≤50%时物理伤害×1.5，物理暴击率20%。HP≤25%时物理伤害×2，受到伤害−30%。','HP 50% 이하에서 물리 피해 ×1.5, 물리 치명타율 20%. HP 25% 이하에서는 물리 피해 ×2, 받는 피해 −30%.']
 ],
 mage:[
 ['Spell chains','连续施法','연속 시전'],
 ['Gentle and dreamy, but never afraid to say no.','温柔又爱幻想，但该拒绝时绝不含糊。','상냥하고 엉뚱하지만 필요할 때는 단호하다.'],
 ['Cast a spell to reduce the next spell’s CT to 70%. Normal spell power ×1.6. Status chance +5 points.','施法后下张魔法卡CT×0.7。普通魔法威力×1.6，异常命中率+5个百分点。','마법 사용 후 다음 마법 CT ×0.7. 일반 마법 위력 ×1.6, 상태 이상 확률 +5%p.'],
 ['Spells restore half the usual MP. Each boss defeated grants +10 max MP for the run.','施法回合仍恢复通常一半的MP。每击败一个首领，本次冒险最大MP+10。','마법을 써도 평소의 절반만큼 MP 회복. 보스 처치 시 이번 모험 최대 MP +10.']
 ],
 priest:[
 ['Overhealing','溢出治疗','초과 회복'],
 ['Her smile puts everyone at ease. She has a mischievous streak, too.','笑容让人安心，偶尔也会调皮。','미소로 모두를 편하게 해 주며 장난기도 있다.'],
 ['Healing and magic ×1.2, physical power ×0.8. Recover half the usual MP on casting turns.','治疗和魔法威力×1.2，物理威力×0.8。施法时仍恢复平时一半的MP。','회복·마법 위력 ×1.2, 물리 위력 ×0.8. 마법을 써도 평소의 절반만큼 MP 회복.'],
 ['Counter damage ×1.3.','反击伤害×1.3。','반격 피해 ×1.3.'],
 ['In battle, half of excess healing raises HP up to 2× max. Overhealing doubles spell power for the next turn.','战斗中溢出治疗按一半计入HP，上限为最大HP的2倍。溢出后下一回合魔法威力×2。','전투 중 초과 회복량의 절반을 최대 HP의 2배까지 저장. 초과 회복 직후 한 턴 동안 마법 위력 ×2.']
 ],
 rogue:[
 ['Evasion and poison','闪避与中毒','회피와 독'],
 ['Strong-willed and prickly, Zev quietly looks out for friends.','嘴硬好强，其实很在乎同伴。','고집이 세고 퉁명스럽지만 동료를 아낀다.'],
 ['30% dodge. Dodging cuts CT by 0.3s and raises crit rate from 10% to 30% next turn.','闪避率30%。闪避后CT−0.3秒，下一回合暴击率从10%提升至30%。','회피율 30%. 회피하면 CT −0.3초, 다음 턴 치명타율 10% → 30%.'],
 ['Attack CT −0.1s. Cards with CT ≤0.9s have a 20% chance of 0 CT. Healing costs no MP and counts as physical. Gold ×1.5.','攻击CT−0.1秒。CT≤0.9秒的卡有20%概率变为0。治疗为物理，不耗MP。金币×1.5。','공격 CT −0.1초. CT 0.9초 이하 카드는 20% 확률로 CT 0. 회복은 물리 판정이며 MP 소모 없음. 골드 ×1.5.'],
 ['Poison always lands and stacks twice as fast. Poison damage doubles against frozen, paralyzed or sleeping foes.','必定施毒，累积量翻倍。对冻结、麻痹或睡眠的敌人造成双倍毒伤。','독 확률 100%, 축적량 2배. 빙결·마비·수면 상태의 적에게 독 피해 2배.']
 ],
 val:[
 ['Follow-up attacks','物理追击','추가 공격'],
 ['A proud warrior who never retreats or abandons an ally.','骄傲的女武神，绝不退缩，也不会抛下同伴。','동료를 지키며 결코 물러서지 않는 긍지 높은 전사.'],
 ['Normal physical attacks have a 50% follow-up chance. Roll every hit again for combos. Up to 12 follow-ups, halving power each time (min 1).','普通物理攻击有50%概率追击。连击按全部段数重新判定。最多追击12次，每次威力减半，最低1。','일반 물리 공격 시 50% 확률로 추격. 연타는 모든 타격을 다시 판정. 최대 12회, 위력은 매번 절반(최소 1).'],
 ['Spell cost ×0.8. Shields ×3, replace previous shields and expire on your turn. Shields fully block magic except Rose follow-ups, which bypass half.','魔法消耗×0.8。护盾×3，覆盖旧护盾并在己方回合消失。魔法也会被盾挡住，只有蔷薇追击无视一半护盾。','마법 소모 ×0.8. 보호막 ×3, 덮어씌우며 내 턴에 사라짐. 마법도 보호막에 막힘. 로즈 추격만 절반 무시.'],
 ['Survive lethal hits at 50% HP up to 3 times per battle. Incoming magic −10%. Status risk −10 points.','每战最多3次以50%HP抵挡致命攻击。受到魔法伤害−10%，异常概率−10个百分点。','전투당 최대 3회 치명상을 HP 50%로 버팀. 받는 마법 피해 −10%, 상태 이상 확률 −10%p.']
 ],
 gra:[
 ['Shield power','护盾反击','보호막 강화'],
 ['A quiet paladin with an unbreakable resolve to protect allies.','沉默寡言的圣骑士，始终坚定地守护同伴。','말수는 적지만 동료를 결코 저버리지 않는 성기사.'],
 ['Start with a shield for 30% of current HP. Add 20% of your shield to single physical hits. Heal 2% max HP per turn while shielded.','开战获得当前HP 30%的护盾。单次物理攻击附加护盾值的20%。有盾时每回合恢复最大HP的2%。','전투 시작 시 현재 HP의 30%만큼 보호막. 단발 물리에 보호막의 20% 추가. 보호막 유지 시 턴마다 최대 HP의 2% 회복.'],
 ['Counter damage ×1.5.','反击伤害×1.5。','반격 피해 ×1.5.'],
 ['Piercing damage taken −30%. MP costs ×1.2. Healing from cards and gear is halved. Status risk +10 points.','受到贯穿伤害−30%，MP消耗×1.2。卡牌与装备治疗减半，异常概率+10个百分点。','받는 관통 피해 −30%, MP 소모 ×1.2. 카드와 장비 회복량 절반. 상태 이상 확률 +10%p.']
 ],
 ast:[
 ['Mana shield','魔力护盾','마력 보호막'],
 ['Inspired by her older sister Astral, this hardworking young mage dreams of wielding a sword.','崇拜姐姐阿斯特拉尔，梦想成为剑士的魔法少女。很努力，也有点爱哭。','언니 아스트랄을 동경해 검사를 꿈꾸는 마법 소녀. 눈물이 많지만 항상 최선을 다한다.'],
 ['MP absorbs 90% of damage. HP takes any shortfall. Healing spells restore only 1 HP.','MP承担90%伤害，MP不足的部分由HP承担。治疗魔法仅恢复1 HP。','피해의 90%를 MP로 흡수. 부족분은 HP로 받음. 회복 마법은 HP 1만 회복.'],
 ['MP regeneration ×2, or ×3 on physical attacks with CT ≥2s. Physical power is halved.','自然回蓝×2。使用CT≥2秒的物理攻击时改为×3。物理威力减半。','MP 자연 회복 ×2. CT 2초 이상 물리 공격 사용 시 ×3. 물리 위력 절반.']
 ],
 gard:[
 ['Shield breaker','破盾剑术','방패 격파'],
 ['Graziel’s lifelong butler. His manners are gentle and his blade is still sharp.','从小照顾格拉齐尔的老管家。举止温和，剑术依旧精湛。','어린 시절부터 그라지엘을 돌본 노집사. 온화하지만 검술은 여전하다.'],
 ['Start with 4,000 gold. Physical power ×1.7 against enemies with a shield or Defense Up.','初始金币4000。对有护盾或防御提升的敌人物理威力×1.7。','4,000골드로 시작. 보호막이나 방어력 증가가 있는 적에게 물리 위력 ×1.7.'],
 ['Restoring HP with magic grants regeneration for 3 turns, healing 4% of max HP at each turn start.','魔法恢复HP后获得3回合再生，每回合开始恢复最大HP的4%。','마법으로 HP 회복 시 3턴 동안 턴 시작마다 최대 HP의 4% 회복.']
 ],
 wulf:[
 ['Wolf transformation','狼化','늑대 변신'],
 ['A proud but frail noble who admires Graziel. In wolf form, instinct takes over.','仰慕格拉齐尔的贵族少女。外表坚强却体弱，狼化后会失去理智。','그라지엘을 동경하는 귀족 소녀. 의연해 보이지만 몸이 약하며 변신하면 이성을 잃는다.'],
 ['Start in human form. Switch forms every 5 turns. Becoming a wolf heals 30% of max HP. Attack ×0.8 as a human, ×2 as a wolf.','以人形开战，每5回合切换形态。变狼时恢复最大HP的30%。人形攻击×0.8，狼形×2。','인간으로 시작해 5턴마다 변신. 늑대가 되면 최대 HP의 30% 회복. 인간 공격 ×0.8, 늑대 공격 ×2.']
 ],
 slime:[
 ['Boss mimicry','首领拟态','보스 모방'],
 ['A little forest slime. It cannot talk, but its feelings are easy to read.','来自森林的小史莱姆。虽然不会说话，表情却很丰富。','숲에서 온 작은 슬라임. 말은 못 해도 감정 표현은 풍부하다.'],
 ['Defeat a boss to copy it. Transform cards cannot be upgraded. They have 0 CT and always appear in the opening hand.','击败首领可获得对应变身卡。不可强化，CT为0，必定出现在起手。','보스 처치 시 해당 변신 카드 획득. 강화 불가, CT 0, 첫 손패에 반드시 등장.'],
 ['Transform to refill boss HP and MP. Use 10 boss cards (no Gravity) at this floor’s power plus 10 random cards from your deck.','变身时回满首领HP和MP。使用按当前层强度计算的10张首领卡（无重力）和随机10张自己的卡。','변신 시 보스 HP·MP 완전 회복. 현재 층 위력의 보스 카드 10장(중력 제외)과 내 덱의 무작위 10장 사용.'],
 ['At 0 HP, revert and restore all HP and MP. After battle, revert with remaining HP and MP up to normal limits. On victory, heal 50% of max HP.','HP归零时解除变身并回满HP与MP。战斗结束恢复原形，保留剩余HP和MP至自身上限。胜利后恢复最大HP的50%。','HP가 0이면 원래 모습으로 돌아와 HP·MP 완전 회복. 전투 후 원래 한도 내에서 남은 HP·MP 유지. 승리 시 최대 HP의 50% 회복.']
 ],
 noct:[
 ['Blood absorption','吸血','흡혈'],
 ['A capricious vampire searching for delicious blood.','寻找美味血液的任性吸血鬼。','맛있는 피를 찾아다니는 변덕스러운 흡혈귀.'],
 ['Drain cards heal ×4, including shield damage, with CT −0.8s. Physical attacks absorb 25% of damage.','吸血卡恢复量×4，盾牌吸收的伤害也计算，CT−0.8秒。物理攻击吸收伤害的25%。','흡혈 카드 회복 ×4, 보호막 피해 포함, CT−0.8초. 물리 공격 피해의 25% 흡수.'],
 ['Absorption can overheal by up to max HP, and restores MP equal to 25% of absorbed HP. Magic damage ×1.2; freeze chance ×1.5 against bosses and uniques.','吸血溢出量上限为最大HP，恢复吸收HP的25%为MP。魔法伤害×1.2，首领和独特敌人的冰结概率×1.5。','흡혈 초과 회복 상한은 최대 HP와 동일하며, 흡수 HP의 25%만큼 MP 회복. 마법 피해 ×1.2, 보스·유니크 빙결 확률 ×1.5.'],
 ['Initial HP 40, MP 60. Level up: HP +4, MP +6.','初始HP 40、MP 60。升级HP+4、MP+6。','초기 HP 40, MP 60. 레벨 업 HP +4, MP +6.']
 ],
 gori:[
 ['Every fifth turn','每五回合爆发','5턴마다 폭발'],
 ['A smooth-talking entertainer who loves to boast but is hard to dislike.','喜欢逞强的游乐场员工。能说会道，让人讨厌不起来。','허세가 심하고 말솜씨가 뛰어나지만 밉지 않은 오락 시설 직원.'],
 ['Every fifth turn, heal 5% of max HP and multiply attack and defense by 5. On other turns, attack ×0.5. On victory, heal 5%.','每第5回合恢复最大HP的5%，攻防×5。其他回合攻击×0.5。胜利后恢复5%。','5턴마다 최대 HP의 5% 회복, 공격·방어 ×5. 나머지 턴은 공격 ×0.5. 승리 시 5% 회복.'],
 ['Take 5 less attack damage (min 1). On floors divisible by 5, attack and defense ×1.5 (×2 vs bosses and uniques). Gold ×5 on floors ending in 5.','受到攻击伤害−5，最低1。层数为5的倍数时攻防×1.5，对首领和独特敌人×2。尾数为5的层金币×5。','받는 공격 피해 −5(최소 1). 5의 배수 층에서 공격·방어 ×1.5, 보스와 유니크 상대 ×2. 끝자리가 5인 층은 골드 ×5.'],
 ['Only physical attacks and shields drop. Specials cannot be upgraded and have a 10% bonus draw chance when absent.','只获得物理攻击和护盾卡。特殊卡不可强化，手牌中没有时有10%概率补入。','물리 공격과 보호막만 획득. 스페셜 강화 불가. 손패에 없으면 10% 확률로 추가.']
 ],
 far:[
 ['Berserker','狂战士','광전사'],
 ['Focused on what catches the eye, Farisio trusts impulse over plans and often slips up.','对感兴趣的事格外专注，但常因冲动而犯错。','관심사에만 집중하며 계획보다 충동을 따라 실수가 잦다.'],
 ['Physical damage ×2, with another ×1.5 against sleeping enemies. Guard ×0.8. Enrage after 30s for physical ×1.5 and access to specials.','物理伤害×2，对睡眠敌人再×1.5。防御×0.8。开战30秒后激怒，物理×1.5并可使用特殊卡。','물리 피해 ×2, 수면 중인 적에게 추가 ×1.5. 방어 ×0.8. 30초 후 격노하여 물리 ×1.5, 스페셜 사용 가능.'],
 ['10% crit, 0% dodge. Sleep risk +30 points. Incoming spells have a 20% chance to deal no damage and a 10% chance to deal double.','暴击率10%，闪避率0%。睡眠概率+30个百分点。受到魔法攻击时20%概率无效，10%概率受双倍伤害。','치명타 10%, 회피 0%. 수면 확률 +30%p. 받는 마법은 20% 확률로 무효, 10% 확률로 피해 2배.'],
 ['10% chance to play a random card each turn. Gear costs double. 20% chance to pay twice at shops.','每回合有10%概率擅自打出一张手牌。装备价格翻倍，购物时20%概率重复付款。','턴마다 10% 확률로 손패를 무작위 사용. 장비 가격 2배. 상점 결제 시 20% 확률로 한 번 더 지불.']
 ]
 }
 return key=>index<0||!data[key]?null:data[key].map(line=>`<span translate="no">${line[index]}</span>`) // もう訳してある文。画面の自動の訳がもう一度さわると、中国語の「回合」が「次合」などに化ける
})()
