// Localized highlights for the archived notes, keeping the original dates and order.
window.MFPatch=(()=>{
 const lang=['ja','en','zh','ko'].indexOf(document.documentElement.lang)
 if(lang<1)return ()=>null
 const updates=new Map()
 const rows=`1010|Fixed overheal being lost when resuming an ongoing battle. Overheal still expires after victory.|修复战斗中断后继续游戏时超量治疗消失的问题；战斗胜利后仍会清除。|전투 중 중단 후 이어하기 시 오버힐이 사라지는 문제를 수정했습니다. 전투 승리 후에는 기존대로 사라집니다.
1009|Redesigned the seven title menu buttons in an ornate fantasy style.|将标题界面的七个菜单按钮更新为华丽的幻想风格。|타이틀 화면의 메뉴 버튼 7개를 화려한 판타지 디자인으로 변경했습니다.
1008|Brightened the red subtitle of the title logo for improved readability.|提亮了标题标志的红色副标题，使其在背景上更易阅读。|타이틀 로고의 붉은 부제목을 밝게 조정하여 가독성을 개선했습니다.
1007|The opening movie plays on startup by default; it can be turned off in Settings.|默认在启动时播放开场影片，可在设置中关闭。|기본적으로 시작 시 오프닝을 재생하며, 설정에서 끌 수 있습니다.
1006|Updated 21 backgrounds for battles, bosses, town, shop and menus.|更新了战斗、首领、城镇、商店及菜单等21张背景插画。|전투, 보스, 마을, 상점, 메뉴 등 배경 일러스트 21장을 업데이트했습니다.
1006|Increased treasure chest opening animation speed to 1.5×.|宝箱开启演出速度提高至1.5倍。|보물 상자 개봉 연출 속도를 1.5배로 높였습니다.
1006|Improved opening playback on PCs and packaged apps.|改善了电脑及应用版的开场影片播放。|PC 및 앱에서 오프닝 영상 재생을 개선했습니다.
1005|Added a dedicated portrait opening movie that switches automatically with screen orientation.|新增竖屏专用开场影片，并根据屏幕方向自动切换。|세로 화면 전용 오프닝 영상을 추가하고 화면 방향에 따라 자동으로 전환합니다.
1004|Updated the opening movie with the latest character, card and background illustrations.|使用最新角色、卡牌和背景插画更新了开场影片。|최신 캐릭터, 카드, 배경 일러스트로 오프닝 영상을 업데이트했습니다.
1003|Updated the title screen and tavern backgrounds.|更新了标题画面和酒馆的背景插画。|타이틀 화면과 주점 배경 일러스트를 업데이트했습니다.
1002|Updated the app icon with Astral's new illustration.|将应用图标更新为阿斯特拉尔的新插画。|아스트랄의 새 일러스트로 앱 아이콘을 업데이트했습니다.
1001|Updated the character illustration in the title logo.|更新了标题标志中的角色插画。|타이틀 로고의 캐릭터 일러스트를 변경했습니다.
1000|Fixed counter resolution, battle results, logs and physical attack effects.|修复反击结算、战斗结果、日志和物理攻击特效。|반격 처리, 전투 결과, 로그 및 물리 공격 효과를 수정했습니다.
1000|Adjusted Noctilia, Graziel, Iya and Magic Barrier.|调整诺克蒂莉亚、格拉杰尔、伊娅及魔法屏障。|녹틸리아, 그라지엘, 이야 및 마법 장벽을 조정했습니다.
1000|Fixed overheal display and hand reduction after shuffling; temporarily hid Trials.|修复溢出治疗显示及洗牌后手牌减少效果；暂时隐藏试炼。|초과 회복 표시와 셔플 후 손패 감소를 수정하고 시련을 일시적으로 숨겼습니다.
999|Temporarily skip character introductions and go directly to floor selection.|暂时跳过角色介绍，直接进入楼层选择。|캐릭터 소개를 일시적으로 건너뛰고 바로 층 선택 화면으로 이동합니다.
998|Adjusted battle and circular character portrait framing.|调整了战斗头像与圆形角色头像的位置。|전투 및 원형 캐릭터 얼굴 아이콘 위치를 조정했습니다.
998|Wulfia's normal and transformed forms can now be viewed in the character library.|现在可以在角色图鉴切换乌尔菲娅的普通形态与变身形态。|캐릭터 도감에서 울피아의 일반 형태와 변신 형태를 볼 수 있습니다.
998|Added Noctilia’s swimsuit skin (10 Miracle Stones).|新增诺克蒂莉亚泳装皮肤（10奇迹之石）。|녹틸리아의 수영복 스킨(기적의 돌 10)을 추가했습니다.
998|Moved Noctilia to the Monsters category, above Slime.|将诺克蒂莉亚移至怪物分类，排列在史莱姆之前。|녹틸리아를 몬스터 분류의 슬라임 위로 이동했습니다.
998|Updated the NEW announcements on the title screen with the latest characters, cards, accessories and skins.|更新了标题画面右下角的最新角色、卡牌、饰品与皮肤公告。|타이틀 화면의 NEW 표시를 최신 캐릭터, 카드, 액세서리 및 스킨으로 갱신했습니다.
997|Majesty Drain now takes 5% of a frozen enemy’s current HP instead of 10%.|冰冻状态下威严汲取夺取的HP由当前HP的10%改为5%。|마제스티 드레인이 빙결된 적에게서 빼앗는 HP를 현재 HP의 10%에서 5%로 줄였습니다.
997|Adjusted Noctilia: Scarlet Spiral now consumes half of current HP excluding overheal.|调整了诺克蒂莉亚：绯红螺旋消耗的HP改为不含超量治疗的当前HP的一半。|녹틸리아를 조정했습니다. 스칼렛 스파이럴이 소모하는 HP를 오버힐을 제외한 현재 HP의 절반으로 바꿨습니다.
996|Adjusted Noctilia: MP recovered from absorption is now a quarter of the absorbed HP instead of half.|调整了诺克蒂莉亚：吸收时回复的MP由吸收HP的一半改为四分之一。|녹틸리아를 조정했습니다. 흡수로 회복하는 MP를 흡수한 HP의 절반에서 4분의 1로 줄였습니다.
995|Adjusted Noctilia: physical attacks now absorb a quarter of the damage instead of half (drain cards stay doubled), and the overheal cap is now half of max HP instead of equal to max HP.|调整了诺克蒂莉亚：物理攻击吸收量由伤害的一半改为四分之一（吸血卡仍为2倍），超量治疗上限由等于最大HP改为最大HP的一半。|녹틸리아를 조정했습니다. 물리 공격의 흡수량을 피해의 절반에서 4분의 1로 줄였습니다 (흡혈 카드는 2배 그대로). 오버힐 상한을 최대 HP와 같은 양에서 최대 HP의 절반으로 낮췄습니다.
994|Added the new hero Noctilia (Vampire, 15 Miracle Stones). HP 30 / MP 60. Doubled drain and healing, absorbs HP with physical attacks, overflow becomes overheal, recovers MP from absorbed HP, magic CT −1 s, doubled freeze chance against bosses and uniques.|新增角色诺克蒂莉亚（吸血鬼，奇迹之石15）。HP30・MP60。吸血与治疗效果翻倍，物理攻击也能吸收HP，溢出部分成为超量治疗，吸收HP的一半也会回复MP，魔法CT缩短1秒，对首领和稀有敌人的冰冻成功率翻倍。|새 캐릭터 녹틸리아(흡혈귀, 기적의 돌 15)를 추가했습니다. HP30・MP60. 흡혈과 회복 효과 2배, 물리 공격으로도 HP를 흡수하고 넘친 만큼은 오버힐이 됩니다. 흡수한 HP의 절반만큼 MP도 회복, 마법 CT 1초 감소, 보스・유니크 전투에서 빙결 성공률 2배.
994|Noctilia’s Specials: Nocto Drain, Scarlet Spiral, Blood Grail.|诺克蒂莉亚的特殊卡：夜之汲取、绯红螺旋、血之圣杯。|녹틸리아의 스페셜: 녹토 드레인, 스칼렛 스파이럴, 블러드 그레일.
994|Added three exclusive cards that appear in the shop from floor 50 and change at max upgrade (Gard, Wulfia, Noctilia).|新增3张专属卡，从50层起在商店出现，强化到最大时会变化（加尔德、乌尔菲娅、诺克蒂莉亚）。|전용 카드 3장을 추가했습니다. 50층부터 상점에 나오며 최대 강화 시 변화합니다 (가르드, 울피아, 녹틸리아).
994|The Piercing Ring is now the Gard Ring: same effect, and Gard adds 20% of the enemy shield to physical attack.|贯穿戒指改为加尔德戒指：效果不变，加尔德装备时敌方护盾的20%加到物理攻击力。|관통 반지를 가르드 반지로 바꿨습니다. 효과는 같고, 가르드가 장착하면 적 보호막의 20%를 물리 공격력에 더합니다.
994|The three “all 12 characters” clear titles now unlock with any 10 characters. “Heir of Twelve Fates” is now “Heir of Ten Fates”.|三个“全部12人通关”的称号改为任意10名角色通关即可解锁。“继承十二命运者”改名为“继承十命运者”。|“12명 모두 클리어” 칭호 3개를 원하는 캐릭터 10명으로 클리어하면 해금되도록 바꿨습니다. “열두 운명을 잇는 자”는 “열 운명을 잇는 자”로 이름을 바꿨습니다.
994|Added the Noctilia Ring, Mirei Ring and Wulfia Ring.|新增诺克蒂莉亚戒指、米蕾戒指、乌尔菲娅戒指。|녹틸리아 반지, 미레이 반지, 울피아 반지를 추가했습니다.
993|Updated the swimsuit artwork, expressions, portraits and cut-ins of seven characters (Wulfia: normal form only).|更新了7名角色的泳装立绘、表情差分、头像与特写（乌尔菲娅仅普通形态）。|7명의 수영복 스킨 일러스트, 표정, 얼굴 아이콘 및 컷인을 교체했습니다 (울피아는 일반 형태만).
992|Updated the artwork of Astral (normal outfit and skin).|更新了阿斯特拉尔的插画（普通服装与皮肤）。|아스트랄의 일러스트를 교체했습니다 (일반 의상과 스킨).
992|Updated the artwork of Elfin (normal outfit).|更新了艾尔芬的插画（普通服装）。|엘핀의 일러스트를 교체했습니다 (일반 의상).
992|Updated the artwork of Iya (normal outfit and skin).|更新了伊娅的插画（普通服装与皮肤）。|이야의 일러스트를 교체했습니다 (일반 의상과 스킨).
992|Updated the artwork of Zev (normal outfit).|更新了泽芙的插画（普通服装）。|제브의 일러스트를 교체했습니다 (일반 의상).
992|Updated the artwork of Valkyrie (normal outfit).|更新了瓦尔基里的插画（普通服装）。|발키리의 일러스트를 교체했습니다 (일반 의상).
992|Updated the artwork of Graziel (normal outfit and skin).|更新了格拉吉尔的插画（普通服装与皮肤）。|그라지엘의 일러스트를 교체했습니다 (일반 의상과 스킨).
992|Updated the artwork of Astera (normal outfit).|更新了阿斯特拉的插画（普通服装）。|아스테라의 일러스트를 교체했습니다 (일반 의상).
992|Updated the artwork of Gard.|更新了加尔德的插画。|가르드의 일러스트를 교체했습니다.
992|Updated the artwork of Wulfia (normal form outfit; transformed form outfit and skin).|更新了乌尔菲娅的插画（通常形态的服装；变身形态的服装与皮肤）。|울피아의 일러스트를 교체했습니다 (일반 모습의 의상, 변신한 모습의 의상과 스킨).
992|Updated the artwork of Mirei in the shop.|更新了商店米蕾的插画。|상점의 미레이 일러스트를 교체했습니다.
992|Elfin Ring: when Elfin wears it, percentage-based MP recovery (natural, after battle, rings) is ×1.5.|艾尔芬戒指：艾尔芬装备时，按百分比的MP回复（自然、战斗后、戒指）变为1.5倍。|엘핀 반지: 엘핀이 착용하면 % MP 회복(자연·전투 후·반지)이 1.5배가 됩니다.
991|Added the title Lorekeeper of All Monsters for completing the enemy bestiary.|新增集齐全部敌人图鉴后获得的称号「万魔通识者」。|적 도감을 모두 채우면 획득하는 칭호 「만마를 아는 자」를 추가했습니다.
989|Updated the artwork of all 27 Special cards for nine heroes.|更新了9名角色的全部27张特殊卡牌插画。|9명 캐릭터의 스페셜 카드 27장 일러스트를 교체했습니다.
989|Changed the title for clearing floor 100 with all 12 heroes from Diamond to Platinum.|将全12名角色通关100层的称号从钻石调整为白金。|12명 전원으로 100층을 돌파하는 칭호의 등급을 다이아몬드에서 플래티넘으로 변경했습니다.
975|Rapid taps that skip a scene no longer press buttons on the next screen.|连点跳过演出后，不会再误触下一画面的按钮。|연타로 연출을 건너뛴 뒤 다음 화면의 버튼이 눌리지 않도록 했습니다.
975|Fixed missing sound after returning from another app.|修正切换到其他应用后返回时没有声音的问题。|다른 앱에서 돌아온 뒤 소리가 나지 않던 문제를 수정했습니다.
975|Fixed Mirei’s shop portrait sometimes being shifted and cut off.|修正商店中米蕾的立绘偶尔偏移并被截断的问题。|상점에서 미레이의 그림이 밀려 잘리던 문제를 수정했습니다.
973|Slime now reverts with full HP and MP if poison breaks a transformation.|史莱姆变身中因中毒耗尽HP时，会恢复原形并回满HP和MP。|슬라임이 변신 중 독으로 HP를 잃고 쓰러지면 원래 모습으로 돌아와 HP와 MP를 모두 회복합니다.
973|Necklaces halve status chances after hero modifiers.|抗性项链在角色修正后将异常概率减半。|저항 목걸이는 캐릭터 보정 후의 상태 이상 확률을 절반으로 줄입니다.