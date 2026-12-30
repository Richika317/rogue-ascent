// Localized highlights for the archived notes, keeping the original dates and order.
window.MFPatch=(()=>{
 const lang=['ja','en','zh','ko'].indexOf(document.documentElement.lang)
 if(lang<1)return ()=>null
 const updates=new Map()
 const rows=`1050|Fixed a bug where closing the game after falling in battle, before reaching the results, let the run continue at 0 HP. Continue now takes you to the results. Card text for Attack Down and similar effects now correctly says 2 actions instead of 3; the effect itself is unchanged.|修复了战败后、进入结算画面前关闭游戏时，可以用HP 0继续冒险的问题。现在选择“继续”会显示结算画面。“攻击下降”等卡牌说明中的持续次数由3次更正为实际的2次（效果不变）。|쓰러진 뒤 결과 화면으로 넘어가기 전에 게임을 닫으면 HP 0인 채로 모험이 이어지던 문제를 고쳤습니다. 이제 ‘이어하기’를 누르면 결과 화면이 나옵니다. ‘공격 다운’ 등의 카드 설명에 3회로 적혀 있던 지속 횟수를 실제와 같은 2회로 바로잡았습니다(효과는 그대로입니다).
1049|Fixed a bug that made you much less likely to wake up when using a card while asleep. The chance is now 30%, as described; it had actually been about 9%.|修复了睡眠时使用卡牌很难醒来的问题。现在与说明一致，为30%（之前实际约为9%）。|잠든 상태에서 카드를 써도 잘 깨어나지 않던 문제를 고쳤습니다. 이제 설명대로 30%입니다(이전에는 실제로 약 9%였습니다).
1048|Removed Elfin’s passive that granted a shield for 20% of spell damage dealt. Her other abilities, including spell power, are unchanged. Also fixed garbled words in the Chinese character ability text.|取消了艾尔芬“获得魔法伤害20%的护盾”的固有能力。魔法威力等其他能力不变。同时修复了中文角色固有能力说明中部分文字错乱的问题。|엘핀의 고유 능력에서 ‘마법 피해의 20%만큼 보호막 획득’을 없앴습니다. 마법 위력 등 다른 능력은 그대로입니다. 중국어판 캐릭터 고유 능력 설명의 일부 문구가 깨지던 문제도 고쳤습니다.
1047|Restored the original World End visuals used up to v1045. When it fires, the music cuts out to a growing earthquake rumble, and the shattering planet has a new explosion sound. The music returns once it is over.|“世界终焉”的画面已恢复为v1045之前的版本。发动时音乐停止并响起地鸣，星球碎裂的爆炸声也换成了新的，结束后音乐恢复播放。|'월드 엔드'의 영상을 v1045까지의 것으로 되돌렸습니다. 발동하면 음악이 멈추고 땅울림이 커지며, 별이 부서지는 폭발음도 새로 바꿨습니다. 끝나면 음악이 다시 흐릅니다.
1046|Unique enemy battles now have a new song, "Divine Judgment Break". The floor 90 boss battle also has a new song, "Final Showdown", and the final boss on floor 100 has "Severing the Void", switching to "Apocalyptic Choir" in its final form. The final boss now has a longer, more spectacular transformation into its final form. Its World End attack also has a new cinematic: the music stops when it fires and returns afterwards. Its strength is unchanged. Fixed the victory music sometimes not playing after resuming a unique battle with Continue.|独特敌人战斗的音乐换成了新曲《Divine Judgment Break》。90层首领战的音乐换成了新曲《Final Showdown》，100层迷宫之主战的音乐换成了《Severing the Void》，进入最终形态后会切换为《Apocalyptic Choir》。迷宫之主变为最终形态时的演出也重新制作，更长更华丽。“世界终焉”的演出也已重做，发动时音乐停止，结束后恢复播放，威力不变。修正了用“继续”恢复与独特敌人的战斗并获胜后，有时不播放胜利音乐的问题。|유니크 적과의 전투 음악을 새 곡 'Divine Judgment Break'로 바꿨습니다. 90층 보스전 음악도 새 곡 'Final Showdown'으로, 100층 미궁의 주인전 음악을 'Severing the Void'로 바꿨습니다. 최종 형태가 되면 'Apocalyptic Choir'로 바뀝니다. 미궁의 주인이 최종 형태로 변신하는 연출도 더 길고 화려하게 새로 만들었습니다. '월드 엔드'의 연출도 새로 만들었습니다. 발동하면 음악이 멈추고 끝나면 다시 흐릅니다. 위력은 그대로입니다. 유니크와의 전투를 '이어하기'로 다시 시작해 이겼을 때 승리 음악이 나오지 않을 수 있던 문제를 고쳤습니다.
1045|Adjusted the Paralysis card. Its chance to paralyze is now 50% instead of 30%, and the paralyzed side now loses 2 card plays instead of 3. Enemy Paralysis cards change the same way. Paralysis from attacks such as Lightning and boss specials also lasts 2 plays instead of 3. Status effect descriptions in battle are now fully translated.|调整了卡牌“麻痹”。麻痹概率由30%提高到50%，被麻痹一方卡牌无效的次数由3次改为2次。敌人使用的麻痹卡牌也一样。雷击、首领必杀等攻击造成的麻痹也由3次改为2次。战斗中状态说明里残留的日文已全部翻译。|카드 '마비'를 조정했습니다. 마비 확률이 30%에서 50%가 되고, 마비된 쪽의 카드가 무효가 되는 횟수는 3회에서 2회가 됩니다. 적이 쓰는 마비 카드도 같습니다. 번개나 보스 필살기 등 공격으로 걸린 마비도 3회에서 2회가 됩니다. 전투 중 상태 설명에 남아 있던 일본어를 모두 번역했습니다.
1044|Fixed the opening movie sometimes playing again when the page reloaded after more than 30 minutes of play. The Enemies page in the Library now shows each boss's second and final forms with their HP and MP. Forms you haven't seen yet appear as black silhouettes.|修正了游玩超过30分钟后页面重新加载时，开场影片有时会再次播放的问题。资料的敌人页面现在可以查看首领的第二形态和最终形态，以及对应的HP和MP。尚未见过的形态显示为黑影。|30분 이상 플레이한 뒤 페이지가 다시 로드되면 오프닝 영상이 다시 재생될 수 있던 문제를 고쳤습니다. 자료의 적 화면에서 보스의 제2형태와 최종 형태, 그 HP와 MP를 볼 수 있습니다. 아직 보지 못한 형태는 검은 그림자로 나옵니다.
1043|The Exit tutorial button no longer covers path cards, your hand, reward cards or the Shuffle button. It now appears in an empty spot.|“退出教程”按钮不再遮挡道路卡牌、手牌、奖励卡牌和洗牌按钮，现在会显示在空白处。|“튜토리얼 종료” 버튼이 길 카드, 손패, 보상 카드, 셔플 버튼을 가리지 않고 빈 곳에 나오도록 했습니다.
1042|Zev now gains 7 HP per level instead of 6. Zev's special Assassinate has a new effect. For 5 seconds he takes a counter stance with 50% dodge. Dodged attacks are returned at double power and attacks that hit are returned at their own power, instantly and always as critical hits. It works on both physical and magic attacks, even when your shield or defense boost blocks them, but not on Gravity attacks. Upgrades make the counter stronger. Fixed boss fights and shop visits not being counted under Routes chosen in your play stats; the boss count now at least matches your boss kills (past shop visits can't be restored). Fixed a misaligned column and mid-word line breaks on that page.|泽夫每次升级增加的HP由6提高到7。泽夫的特殊卡“暗杀”效果改变。5秒内进入反击状态，期间闪避为50%。闪避的攻击以2倍威力、被击中的攻击以原威力，当场必定暴击反击。物理和魔法均可反击，被护盾或防御提升挡下时也会反击，但无法反击重力系攻击。每次强化都会提高反击威力。修正了游玩记录“选择的路线”中首领战和商店次数未被统计的问题。首领战次数会至少与击败次数一致（过去的商店次数无法恢复）。并修正了该画面左列错位和词中换行的问题。|제브가 레벨 업할 때 늘어나는 HP를 6에서 7로 올렸습니다. 제브의 스페셜 “암살” 효과가 바뀌었습니다. 5초간 반격 상태가 되고 그동안 회피가 50%가 됩니다. 회피한 공격은 2배, 맞은 공격은 그대로의 위력을 그 자리에서 반드시 치명타로 돌려줍니다. 물리와 마법 모두 반격하며 보호막이나 방어 상승으로 막았을 때도 반격합니다. 그래비티 계열은 반격할 수 없습니다. 강화할 때마다 반격이 강해집니다. 플레이 기록의 “고른 길”에서 보스전과 상점 횟수가 집계되지 않던 문제를 고쳤습니다. 보스전 횟수는 최소한 처치 횟수에 맞춰집니다 (지난 상점 횟수는 되돌릴 수 없습니다). 같은 화면에서 왼쪽 열이 어긋나고 단어 중간에서 줄이 바뀌던 문제도 고쳤습니다.
1041|Fixed a bug where closing the game while choosing a card to discard and then using Continue could leave 21 cards in your deck. If your deck already has 21 cards, the last card added is removed when you use Continue, bringing it back to 20.|修正了在选择要舍弃的卡牌时关闭游戏，再用“继续”打开后牌组可能变成21张的问题。已经变成21张的牌组，在用“继续”打开时会移除最后加入的1张，恢复为20张。|버릴 카드를 고르는 도중에 게임을 닫고 '이어하기'로 열면 덱이 21장이 될 수 있던 문제를 고쳤습니다. 이미 21장이 된 덱은 '이어하기'로 열 때 마지막에 들어온 1장이 빠져 20장으로 돌아갑니다.
1040|Adjusted the Wall card. Its defense boost is now 40% of its shield and grows with upgrades and power multipliers (it was always 4). Its MP cost is now 50 instead of 15 and no longer rises with multipliers. Enemy Walls are unchanged. Graziel's starting deck now has two Greatshields, which cost no MP, instead of two Walls.|调整了卡牌“壁垒”。防御提升变为护盾的40%，并随强化和威力倍率提高（以前固定为4）。消耗MP由15改为50，不再随倍率增加。敌人的壁垒没有变化。格拉齐尔初始牌组中的2张壁垒改为不消耗MP的“大盾”。|카드 '장벽'을 조정했습니다. 방어 증가가 보호막의 40%가 되어 강화와 위력 배율에 따라 커집니다(이전에는 항상 4). 소모 MP는 15에서 50이 되고 배율이 올라도 50입니다. 적의 장벽은 바뀌지 않습니다. 그라지엘의 시작 덱에 있던 장벽 2장을 MP를 쓰지 않는 '대방패' 2장으로 바꿨습니다.
1039|Fixed Japanese text left in the level-up message, the equip buttons, the follow-up attack descriptions and the name and search boxes. Fixed the card upgrade screen occasionally not closing properly. Restored 7 missing boss backgrounds on the mock battle select screen. The status screen no longer stays over the title after quitting a tutorial started during a run.|修正了升级提示、饰品装备按钮、追击说明以及名字和搜索输入框中残留的日文。修正了卡牌强化画面偶尔无法正常关闭的问题。恢复了模拟战首领选择画面中缺失的7个背景。修正了冒险中从状态画面开始教程并退出后，状态画面残留在标题上的问题。|레벨 업 표시, 장신구 장착 버튼, 추격 설명, 이름·검색 입력란에 남아 있던 일본어를 고쳤습니다. 카드 강화 화면이 드물게 제대로 닫히지 않던 문제를 고쳤습니다. 모의전 보스 선택 화면에서 빠져 있던 배경 7개를 되살렸습니다. 모험 중 상태 화면에서 튜토리얼을 시작했다가 그만두면 상태 화면이 타이틀에 남던 문제를 고쳤습니다.
1038|15 accessories (Healing Ring 1-2, Regen Ring 1-5, Combo Ring 1, Spell Chain Ring 1, Half Pierce, Dodge and Soul Rings, Mana Regen Ring 1, Fang and Ward Necklaces) and the Ice Shard and Wall cards now appear from the start without Gems. Gravity attacks now trigger about 1.5x sooner (I 10→7s, II 12→8s, III 15→10s, IV 18→12s, V 20→13s, World End 20→15s). World End's recovery after firing is also shorter (10→8s). The Enemies page in the Library now keeps the same tabs and Back button. Character titles are easier: Sapphire needs 4 clears (was 5), Ruby 5 (was 10). Three clear time titles are easier: 45 minutes (was 30), 50 (was 40) and 55 (was 50). Replaced old, unclear English, Chinese and Korean text.|15种饰品（治疗戒指1～2、再生戒指1～5、连击戒指1、连法戒指1、半穿透戒指、闪避戒指、灵魂戒指、回蓝戒指1、吸血牙项链、守护项链）以及“冰块”“壁垒”卡牌，无需奇迹之石即可从一开始出现。重力类攻击的发动时间加快约1.5倍（Ⅰ 10→7秒、Ⅱ 12→8秒、Ⅲ 15→10秒、Ⅳ 18→12秒、Ⅴ 20→13秒、世界终焉 20→15秒）。世界终焉发动后的等待时间也由10秒缩短为8秒。图鉴的“敌人”页面也会在相同位置显示标签和返回按钮。角色称号条件放宽：蓝宝石由通关5次改为4次，红宝石由10次改为5次。三个通关时间称号放宽：30→45分钟、40→50分钟、50→55分钟以内。替换了意思不通的旧英文、中文和韩文翻译。|장비 15종(회복 반지 1~2, 재생 반지 1~5, 연타 반지 1, 연속 마법 반지 1, 반관통·회피·영혼 반지, 마나 재생 반지 1, 흡혈·수호 목걸이)과 얼음덩이·장벽 카드가 기적의 돌 없이 처음부터 나옵니다. 중력 계열 공격의 발동까지 걸리는 시간이 약 1.5배 빨라졌습니다(Ⅰ 10→7초, Ⅱ 12→8초, Ⅲ 15→10초, Ⅳ 18→12초, Ⅴ 20→13초, 월드 엔드 20→15초). 월드 엔드는 발동 후 대기 시간도 10초에서 8초로 줄었습니다. 도감의 적 화면에도 다른 탭과 같은 위치에 탭과 뒤로 버튼이 나옵니다. 캐릭터 칭호 조건을 낮췄습니다: 사파이어 5회→4회, 루비 10회→5회 클리어. 클리어 시간 칭호 3개를 쉽게 했습니다: 30→45분, 40→50분, 50→55분 이내. 뜻이 통하지 않던 옛 영어·중국어·한국어 번역을 고쳤습니다.
1037|Improved English, Chinese and Korean text for titles, play stats, community history and save transfer, and reduced leftover Japanese.|改进了称号、游玩记录、大家的历史、存档引继等的英文、中文和韩文，并减少了残留的日文。|칭호, 플레이 기록, 모두의 기록, 이어하기 등의 영어, 중국어, 한국어를 고치고 남아 있던 일본어를 줄였습니다.
1036|Corrected many wrong English, Chinese and Korean labels, such as Equip here, Equip this and Results. Fixed a mid-word line break on the discard screen.|修正了许多英文、中文和韩文中意思错误的按钮和说明，例如“装备到这里”“装备这个”“查看结果”。修复了选择丢弃卡牌画面中说明文字在词中换行的问题。|영어, 중국어, 한국어에서 뜻이 틀렸던 버튼과 설명을 많이 고쳤습니다 (여기에 장착, 이것을 장착, 결과 보기 등). 버릴 카드 선택 화면에서 단어 중간에 줄이 바뀌던 문제를 고쳤습니다.
1035|Fixed floor cards sometimes ignoring taps after prayer, a treasure chest or the shop. They respond as soon as the floor is visible.|修复了祈祷、宝箱和商店之后点击楼层卡牌有时没有反应的问题。楼层一出现即可点击。|기도, 보물상자, 상점 뒤에 층 카드를 눌러도 반응하지 않을 때가 있던 문제를 고쳤습니다. 층이 보이면 바로 누를 수 있습니다.
1034|The accessory choice after a boss and the accessory swap window now fit on screen, so Skip is visible without scrolling. The saved result image now also shows play time, gold, specials, accessories with effects, item slots, title and your comment, comes out wide in landscape and tall in portrait, and can be saved from the clear screen and history details. Fixed the slime being hidden behind the panels on the status screen.|击败首领后的饰品选择画面和更换饰品的窗口，现在无需滚动也能看到“不拿取”等按钮。保存的结果图片新增游玩时间、金币、必杀卡、饰品及效果、道具栏、称号和留言，横屏为横向图片、竖屏为纵向图片，并可在通关画面和历史详情中保存。修复了状态画面中史莱姆被面板遮住的问题。|보스를 쓰러뜨린 뒤의 장신구 선택 화면과 장신구 교체 창에서, 스크롤하지 않아도 ‘받지 않기’까지 보이게 했습니다. 결과 이미지에 플레이 시간, 소지금, 스페셜, 장신구와 효과, 아이템 슬롯, 칭호, 한마디도 들어가고, 가로 화면에서는 가로로 긴 이미지, 세로 화면에서는 세로로 긴 이미지가 되며, 클리어 화면과 기록 상세에서도 저장할 수 있습니다. 상태 화면에서 슬라임이 창 뒤에 가려지던 문제를 고쳤습니다.
1033|Unlocked cards and accessories can now be turned on or off per character: pick Everyone or a character under Card & accessory settings on the title screen, then choose which settings to use on the character select screen. The Tutorial button on the title screen can be shown or hidden in Settings. In portrait, title buttons are now in two columns. New landscape floor-card art, sharper inn and prayer backgrounds, matching gold frames for the shop and other windows, and one-tap skip for character movies. Noctilia's three special cards now have their own art. The portrait Sea floor card is now a daytime scene. Shop Sale tags no longer get cut off or cover other text.|已解锁的卡牌和饰品现在可以按角色开启或关闭：在标题画面的“卡牌与饰品设置”中切换全员或各角色进行设置，并在角色选择画面选择使用哪一套设置。可在设置中选择是否在标题画面显示教程按钮。竖屏标题按钮改为每行两个。横屏楼层卡牌更换为新图，旅馆与祈祷背景更清晰，商店等窗口统一为金色边框，角色介绍影片点击一次即可跳过。诺克蒂莉亚的三张特殊卡牌加入了专用插图。竖屏的“海”楼层卡牌改为白天的画面。修正了商店“特价”标签被边框截断或遮住文字的问题。|해금한 카드와 장신구를 캐릭터마다 켜고 끌 수 있습니다. 타이틀의 '카드·장신구 설정'에서 전원 또는 각 캐릭터를 골라 설정하고, 캐릭터 선택 화면에서 어느 설정을 쓸지 고릅니다. 타이틀의 튜토리얼 버튼을 설정에서 표시하거나 숨길 수 있습니다. 세로 화면의 타이틀 버튼을 두 개씩 배치했습니다. 가로 화면의 층 카드 그림을 새로 바꾸고, 여관과 기도 배경의 화질을 높였습니다. 상점 등의 창을 금색 테두리로 통일하고, 캐릭터 소개 영상을 한 번의 탭으로 건너뛸 수 있습니다. 녹틸리아의 스페셜 카드 3장에 전용 그림이 생겼습니다. 세로 화면의 '바다' 층 카드를 낮 풍경으로 바꿨습니다. 상점의 '세일' 표시가 잘리거나 글자를 가리던 문제를 고쳤습니다.
1032|Sharper art for the boss floor cards. Fixed the card swap dialog appearing in the top left, long accessory names spilling out of their frames, the name covering the face on portrait floor card backs, Wulfia appearing smaller in the library, and the title movie occasionally playing twice.|首领楼层卡牌换成了更清晰的图。修复了更换卡牌确认窗口出现在左上角、较长的饰品名称超出边框、竖屏楼层卡牌背面名字遮住脸，资料中乌尔菲娅显得较小，以及标题动画偶尔重复播放的问题。|보스 층 카드를 더 선명한 그림으로 바꿨습니다. 카드 교체 확인 창이 왼쪽 위에 나오던 문제, 긴 장신구 이름이 틀을 넘던 문제, 세로 화면 층 카드 뒷면에서 이름이 얼굴을 가리던 문제, 도감의 울피아가 작게 보이던 문제, 타이틀 영상이 가끔 다시 재생되던 문제를 고쳤습니다.
1031|Fixed the inn, prayer, card and other scenes falling back to the old effects when the device reduces animations (use the New effects setting to turn them off). Snappier controls: shorter transitions, and a card tapped while the enemy is acting is used the moment you can move (it glows gold). Fewer missed taps. The title movie now skips with one tap. Settings now has a Save & Title button during a run. Removed the card hover sound. Fixed the off-center level panel on the victory screen, and the EXP bar replaying whenever you picked a card. Fixed a rare loss of the saved run when returning to the title mid-battle.|修复了设备开启“减少动画”时，旅馆、祈祷、卡牌等全部变成旧演出的问题（如需关闭，请在设置中关闭“新特效”）。操作更流畅：缩短画面切换，敌人行动时点击的卡牌会在你能行动的瞬间使用（该卡牌会发出金光）。减少了点击无反应的情况。标题动画现在点一下即可跳过。冒险中的设置画面新增“保存并返回标题”按钮。取消了鼠标移到卡牌上的声音。修复了胜利画面等级栏偏左，以及选择卡牌时经验条重复播放的问题。修复了战斗中返回标题时冒险存档偶尔丢失的问题。|기기에서 애니메이션 줄이기를 켜면 여관, 기도, 카드 등이 모두 옛 연출로 바뀌던 문제를 고쳤습니다(끄려면 설정의 새 효과를 끄세요). 조작을 가볍게 했습니다. 화면 전환을 줄이고, 적이 움직이는 동안 누른 카드는 움직일 수 있게 되는 순간 사용됩니다(누른 카드는 금색으로 빛납니다). 눌러도 반응하지 않는 일을 줄였습니다. 타이틀 영상은 한 번 탭하면 건너뜁니다. 모험 중 설정 화면에 저장하고 타이틀로 버튼을 넣었습니다. 카드에 마우스를 올릴 때 나는 소리를 없앴습니다. 승리 화면의 레벨 칸이 왼쪽으로 밀린 문제와 카드를 고를 때마다 경험치 바가 다시 재생되던 문제를 고쳤습니다. 전투 중 타이틀로 돌아가면 드물게 모험 저장이 사라지던 문제를 고쳤습니다.
1030|Fixed unique monsters rarely dropping cards. Their cards now always drop with their stars.|修复了击败独特敌人后很少掉落卡牌的问题。独特敌人的卡牌现在必定带★掉落。|유니크를 쓰러뜨려도 카드가 거의 나오지 않던 문제를 고쳤습니다. 유니크의 카드는 이제 ★이 붙은 채로 반드시 나옵니다.
1029|Fixed accessories being duplicated when "Place here" was tapped twice quickly. Fixed a dead button when a new necklace overlaps with both necklaces you wear: the reason is now shown and it can go to an item slot. The accessory swap, boss special card and discard screens now use the same gold frame, and buttons no longer overlap it. Fixed the reward window sometimes vanishing after a win and blocking progress. Character select shows the equipped skin’s name, and the counter and down arrow are gone. In portrait, floor cards use new banner art and flip vertically. Boss floor cards have new art for all 10 bosses. Noctilia now gains 4 max HP per level (was 2). The card dealing sound is half as loud; dealing and hover sounds can each be turned off under Settings > Audio. Fixed the settings screen being cut off when stretch is off, and oversized growth and difficulty text in portrait.|修复快速连点“装备到这里”时饰品会重复增加的问题。修复新项链与已装备的两条项链效果都重复时按钮无反应的问题，现在会显示原因并可放入物品栏。饰品更换、首领特殊卡、弃牌画面改为统一的金色边框，按钮不再与边框重叠。修复胜利后奖励窗口有时消失导致无法继续的问题。角色选择会在名字旁显示所选皮肤名，并去掉人数与向下箭头。竖屏时楼层卡牌改用新的横幅图，并上下翻转。10名首领的楼层卡牌换成了新图。诺克蒂莉亚每次升级增加的最大HP从2提高到4。发牌音量减半，设置的“声音”中可分别开关发牌音与悬停音。修复关闭拉伸时设置画面被切掉，以及竖屏中成长与难度文字过大的问题。|'여기에 장착'을 빠르게 두 번 누르면 장신구가 늘어나던 문제를 고쳤습니다. 새 목걸이가 착용 중인 두 목걸이와 모두 효과가 겹칠 때 버튼이 반응하지 않던 문제를 고쳐, 이유를 표시하고 아이템 슬롯에 넣을 수 있습니다. 장신구 교체, 보스 스페셜 카드, 카드 버리기 화면을 같은 금색 테두리로 바꾸고 버튼이 테두리와 겹치던 것도 고쳤습니다. 승리 후 보상 창이 사라져 진행할 수 없던 문제를 고쳤습니다. 캐릭터 선택에서 이름 옆에 스킨 이름을 표시하고, 인원수와 아래 화살표를 없앴습니다. 세로 화면의 층 카드는 새 배너 그림을 쓰고 위아래로 뒤집힙니다. 보스 10명의 층 카드를 새 그림으로 바꿨습니다. 녹틸리아가 레벨 업 때 얻는 최대 HP를 2에서 4로 올렸습니다. 카드 배분 소리를 절반으로 줄였고, 설정의 '소리'에서 배분 소리와 마우스를 올릴 때 소리를 각각 끌 수 있습니다. 늘리기를 껐을 때 설정 화면이 잘리던 문제와 세로 화면에서 성장·난이도 글자가 커지던 문제를 고쳤습니다.
1028|The battle timeline now shows how many seconds you are ahead of the enemy (blue) or behind (red); hover or long-press a card to see the gap after using it. The defeat screen shows which enemy, attack and damage took you down, including critical hits. In landscape character select, the stats panel can be folded away.|战斗时间轴下方会显示你比敌人快几秒（蓝色）或慢几秒（红色），将鼠标移到手牌上或长按可查看使用后的差距。倒下时会显示被哪个敌人的什么招式、多少伤害击败，暴击也会标出。横屏角色选择中可以收起右侧能力面板。|전투 타임라인 아래에 적보다 몇 초 빠른지(파랑), 느린지(빨강)를 표시합니다. 카드에 마우스를 올리거나 길게 누르면 사용 후 차이를 볼 수 있습니다. 쓰러졌을 때 누구의 무엇에 몇 피해로 당했는지, 크리티컬 여부까지 표시합니다. 가로 화면 캐릭터 선택에서 오른쪽 능력치 창을 접을 수 있습니다.
1027|Noctilia and Farisio now have their own conversations with each of the ten bosses. At the end of the title movie the logo now moves onto the title logo, lines up exactly, and only then the white fades away. The tutorial now matches the current game, with new pages on status effects, enrage, shop services, titles and mock battle. Mock battle boss select is rebuilt with large boss art, stage, traits and cards, and results are gold-framed. The stone shop no longer flickers when you buy or toggle. Mock battle and Community History now appear on the title after you clear floor 100 once. Fixed the tutorial getting stuck if you tapped ahead too quickly or while choosing the boss accessory. Text is now shown in the thinner weight of the same font for easier reading, and all numbers use the previous font again. Skin choices show a larger upper-body picture. Characters, cards, titles and enemy silhouettes you have not unlocked are now completely dark instead of faint, and the cards of enemies you have not met are hidden. The gallery now shows owned skins correctly. Adventure history, saved history and mock battle match the gold-framed style, and settings use the same font. Fixed cut-off names, mid-word line breaks, and the title logo overlapping buttons on 4:3 screens.|诺克蒂莉亚和法利西奥新增了与十位首领各自的对话。标题影片结尾的标志会移动到标题标志的位置，完全重合后白色才慢慢消失。教程已更新为当前内容，新增异常状态、激昂、商店服务、称号、模拟战斗等说明。模拟战斗的首领选择改为展示大图、舞台、特性和卡牌的新画面，结果画面改为金框。修复了奇迹之石商店购买或切换时画面抖动，以及教程中点击过快或选择首领饰品时会卡住的问题。通关第100层一次后，标题才会显示模拟战斗和大家的记录。文字改用同一字体较细的笔画，更易阅读，所有数字恢复为之前的字体。皮肤选择改用更大的上半身图。尚未解锁的角色、卡牌、称号和敌人剪影不再隐约可见，而是全黑，尚未遇到的敌人所用卡牌也会隐藏。修复了画廊中已拥有皮肤显示为普通服装的问题。冒险记录、已保存记录和模拟战斗也统一为金框，设置使用相同字体。修复了名称被截断、词中换行以及4:3画面标题标志与按钮重叠的问题。|녹틸리아와 파리시오에게 열 보스와의 대화를 추가했습니다. 타이틀 영상 끝에서 로고가 타이틀 로고 위치로 이동해 정확히 겹친 뒤 흰색이 천천히 사라집니다. 튜토리얼을 현재 게임에 맞추고 상태 이상, 격앙, 상점 기능, 칭호, 모의 전투 설명을 추가했습니다. 모의 전투의 보스 선택을 큰 그림, 무대, 특징, 카드를 보며 고르는 화면으로 새로 만들고 결과 화면을 금테로 바꿨습니다. 기적의 돌 상점에서 구매·전환 시 화면이 흔들리던 문제와 튜토리얼에서 너무 빨리 누르거나 보스 장신구를 고를 때 멈추던 문제를 고쳤습니다. 100층을 한 번 돌파하면 타이틀에 모의 전투와 모두의 기록이 나타납니다. 글자를 같은 글꼴의 얇은 굵기로 바꿔 읽기 쉽게 하고, 숫자는 모두 이전 글꼴로 되돌렸습니다. 스킨 선택 그림을 큰 상반신으로 바꿨습니다. 아직 해금하지 않은 캐릭터·카드·칭호·적 실루엣은 흐릿하게 보이지 않고 완전히 어둡게 표시되며, 아직 만나지 않은 적의 카드도 숨겨집니다. 갤러리에서 보유 스킨이 평소 옷으로 보이던 문제를 고쳤습니다. 모험 기록·저장한 기록·모의 전투도 금테로 맞추고 설정 글꼴을 통일했습니다. 긴 이름 잘림, 단어 중간 줄바꿈, 4:3 화면에서 로고와 버튼이 겹치던 문제를 고쳤습니다.
1026|Restored the attack effects from v1024.|攻击特效已恢复至v1024版本。|공격 효과를 v1024로 복원했습니다.
1024|Floor cards now flip from back to front one by one like your battle hand, with a page-turn sound for each card (battle hand too). Playing a card, choosing a card to discard, and hovering the mouse over floor cards, your hand or buttons now have sounds. New backgrounds for the inn and prayer. At the inn you pass the entrance and front desk to your room, and morning light shines in after you sleep, and the green flash when leaving the inn is gone. Entering and leaving the inn and prayer now fade smoothly, and both scenes can be skipped with a tap. The whole game now uses the Zen Antique font. Victory, card, boss and chest reward screens now have gold frames, with a new Next button. Prayer effects: HP/MP recovery fills the gauges, gold makes coins rain, and accessories arrive as a descending orb of light. New title screen background. Renewed the title movie; it now ends on the logo and flows straight into the title screen. The space outside intro movies is filled with a blurred image of the movie. The Passive button in the status screen now matches character select, and the Skins/Passive buttons no longer show emoji. Replaced Astral's intro movie with the correct one. Intro movies now show the class above the name at the end, and Back (bottom left) returns to character select. Unique enemy decks now get three 3★ cards, two 2★ cards and 1★ on the rest at random. Gilded style for the clear screen, title corner buttons, stone shop, online history, record details, defeat results, play records and the library. Play records now have Records/Titles tabs. Library: new Gallery (portraits, select art, intro movies, clear art after clearing with that character) and tap-to-enlarge for portraits and enemies. Fixed the library text for victory MP recovery (15%). The floor screen top panel, buttons and heading are gilded. Hand cards in battle, shop items and floor cards grow slightly when hovered or pressed. Settings are now split into tabs (Battle, Input, Display, Audio, More), and settings, the status screen and the enemy list use the gilded style. The Miracle Stone shop has a crystal spring background, a stone counter, collection gauges, clearer unlocked marks and on/off switches, and a gold-framed skin window. Evened out slight transparency in the art of Gorainawo's realistic skin and Farisio.|楼层卡牌也会像战斗手牌一样依次从背面翻到正面，每翻一张都会响起翻纸声（战斗手牌也是）。出牌、选择要丢弃的卡牌、鼠标移到楼层卡牌、手牌或按钮上时也加入了音效。旅馆和祈祷换上了新背景。旅馆依次经过入口、前台进入房间，睡醒后晨光照进来，离开旅馆时不再闪绿光。旅馆与祈祷的进出改为平缓的淡入淡出，两者的演出都可点击跳过。游戏整体文字改为“Zen Antique”字体。胜利、获得卡牌、击败首领、宝箱的奖励画面改为金框，“下一步”按钮也焕然一新。祈祷演出：恢复生命和魔力时计量条充满，金币时金币如雨落下，饰品时光球降临。更换了标题画面的背景。更新了标题影片，结尾显示标志后直接衔接标题画面。角色介绍影片外侧的空白改为影片画面的模糊图。状态画面的“被动”按钮改为与角色选择相同的样式，并去掉了“皮肤”“被动”按钮的表情符号。更换了阿斯特拉尔的介绍影片。介绍影片最后在名字上方显示职业，左下的「返回」可回到角色选择。独特敌人的卡组改为随机3张★3、2张★2、其余★1。通关画面、标题左上右上按钮、奇迹之石商店、大家的履历、记录详情、失败结果、游玩记录、资料一览统一为金色边框风格。游玩记录新增「记录」「称号」切换。资料一览新增「画廊」（立绘、角色选择图、介绍影片，用该角色通关后可看通关图），点击立绘和敌人图片可放大。修正资料中胜利后MP恢复的说明（15%）。楼层画面的上方面板、按钮和标题改为金色边框。战斗手牌、商店商品和楼层卡片在悬停或按下时会稍微放大。设置改为「战斗・操作・显示・声音・其他」分页，并与状态确认、敌人一览一起改为金色边框风格。奇迹之石商店新增水晶之泉背景、石头数量牌、收集进度条、更清晰的已解锁标记与出现开关，皮肤窗口也改为金框。修正了戈莱纳沃写实皮肤和法利西奥立绘中细微的透明度不均。|층 카드도 전투 손패처럼 뒷면에서 앞면으로 차례로 뒤집히며, 한 장마다 종이 넘기는 소리가 납니다(전투 손패도). 카드를 낼 때, 버릴 카드를 고를 때, 층 카드·손패·버튼에 마우스를 올릴 때도 소리를 넣었습니다. 여관과 기도의 배경을 새 그림으로 바꿨습니다. 여관은 입구→접수처→방으로 이어지고, 자고 나면 아침 햇살이 들어오며, 여관을 나설 때 초록빛으로 번쩍이지 않습니다. 여관과 기도의 출입을 부드러운 페이드로 바꾸고, 두 연출 모두 탭으로 건너뛸 수 있습니다. 게임 전체 글꼴을 "Zen Antique"로 바꿨습니다. 승리·카드 획득·보스 격파·보물 상자 보상 화면을 금색 테두리로 하고 "다음" 버튼도 새로 꾸몄습니다. 기도 연출: HP·MP 회복은 게이지가 차오르고, 돈은 금화가 쏟아지며, 장신구는 빛의 구슬이 내려옵니다. 타이틀 화면 배경을 새 그림으로 바꿨습니다. 타이틀 무비를 새로 바꾸고, 마지막에 로고가 나온 뒤 그대로 타이틀 화면으로 이어지게 했습니다. 소개 무비 바깥 여백을 무비 그림을 흐리게 한 것으로 채웠습니다. 상태 화면의 '패시브' 버튼을 캐릭터 선택과 같은 모양으로 하고, '스킨'·'패시브' 버튼의 이모지를 없앴습니다. 아스트랄의 소개 영상을 올바른 것으로 바꿨습니다. 소개 영상 끝에 이름 위에 직업을 표시하고, 왼쪽 아래 「돌아가기」로 캐릭터 선택으로 돌아갈 수 있습니다. 유니크 적의 덱을 무작위로 ★3 3장, ★2 2장, 나머지 ★1로 했습니다. 클리어 화면, 타이틀 좌상·우상 버튼, 기적의 돌 상점, 모두의 기록, 기록 상세, 패배 결과, 플레이 기록, 자료 목록을 금테 장식으로 통일했습니다. 플레이 기록에 「기록」「칭호」 전환을 추가했습니다. 자료 목록에 「갤러리」(일러스트, 캐릭터 선택 그림, 소개 영상, 그 캐릭터로 답파하면 클리어 그림)를 추가하고, 일러스트와 적 그림을 누르면 크게 보이게 했습니다. 자료의 승리 시 MP 회복 설명을 15%로 고쳤습니다. 층 화면의 위쪽 패널·버튼·제목을 금테로 바꿨습니다. 전투의 손패, 상점 상품, 층 카드는 마우스를 올리거나 누르면 조금 커집니다. 설정을 「전투・조작・화면・소리・기타」 탭으로 나누고, 상태 확인·적 목록과 함께 금테 장식으로 바꿨습니다. 기적의 돌 상점에 수정 샘 배경, 돌 개수 표시, 수집 게이지, 해금 표시와 출현 스위치를 넣고 스킨 창도 금테로 맞췄습니다. 고라이나워 리얼풍 스킨과 파리시오 그림의 미세한 투명도 얼룩을 고쳤습니다.
1023|On wide screens, character heads are no longer cut off in select and clear art. In portrait character select, the stats panel starts at half height and can be expanded. Character select buttons and the character list now use gilded frames; deck cards no longer spill over the panel frame. Difficulty revised: Zev 3, Valkyria 3, Wulfia 4, Graziel 1, Iya 1, Elfin 2, Gard 2.|宽屏下角色选择与通关插图不再切掉头部。竖屏角色选择的能力面板初始为下半部分，可展开。角色选择的按钮与角色列表改为金色边框装饰；卡组卡牌不再超出面板边框。调整难度：泽夫3、瓦尔基里3、乌尔菲娅4、格拉齐尔1、伊娅1、艾尔芬2、加尔德2。|가로로 긴 화면에서 선택·클리어 일러스트의 머리가 잘리지 않게 했습니다. 세로 화면 캐릭터 선택의 능력치 창은 처음에 아래 절반이며 펼칠 수 있습니다. 캐릭터 선택 버튼과 캐릭터 목록을 금테 장식으로 바꾸고, 덱 카드가 패널 테두리 밖으로 나오지 않게 했습니다. 난이도 조정: 제브 3, 발키리아 3, 울피아 4, 그라지엘 1, 이야 1, 엘핀 2, 가르드 2.
1022|New clear screen art for Graziel. Portrait clear art is now centered on the character (Graziel, Gorainawo, Farisio, Noctilia).|格拉吉尔的通关画面换上新插图。竖屏通关插图改为以角色为中心（格拉吉尔、戈莱纳沃、法利西奥、诺克提莉亚）。|그라지엘 클리어 화면 일러스트 교체. 세로 화면 클리어 일러스트를 캐릭터 중심으로 조정(그라지엘, 고라이나워, 파리시오, 녹티리아).
1021|New character select: each hero has their own background, with the list on the left and stats on the right. The equipped skin now glows, and the clear screen shows character art.|角色选择画面焕新：每位角色专属背景，左侧列表、右侧能力。所选皮肤边框发光，通关画面显示角色插图。|캐릭터 선택 화면 개편: 캐릭터별 배경, 왼쪽 목록과 오른쪽 능력치. 선택한 스킨 테두리가 빛나고 클리어 화면에 캐릭터 일러스트 표시.
1020|Added intro movies for every character: tap twice to skip, then press Adventure to begin. The title movie can also be skipped with two taps and now plays with sound. Removed white gaps in hair art and fixed the settings close button.|新增全角色介绍影片：连点2次跳过，按“开始冒险”出发。标题影片也可连点2次跳过并默认有声。去除头发间残留的白色，修复设置的关闭按钮。|모든 캐릭터 소개 영상 추가: 두 번 탭하여 건너뛰고 '모험하기'로 시작. 타이틀 영상도 두 번 탭으로 건너뛰며 처음부터 소리가 납니다. 머리카락 사이 흰 부분 제거, 설정 닫기 버튼 수정.
1019|Prevent old battle timers from restarting combat or clearing dialogue after leaving a fight.|修复离开战斗后旧计时器重启战斗或清除新对话的问题。|전투 이탈 후 이전 타이머가 전투를 재개하거나 새 대사를 지우는 문제를 수정했습니다.
1018|Verify cloud saves, retry failed sync after 30 seconds or restart, and ignore cancelled or empty replays.|校验云存档，失败后30秒或重启时重试，忽略已取消或空的回放。|클라우드 저장 확인 및 실패 30초 후 또는 재시작 시 재시도, 취소되거나 빈 리플레이 처리 개선.
1017|Cancel the delayed battle start after exiting a fight.|离开战斗后取消延迟启动的战斗处理。|전투 종료 후 지연된 전투 시작 처리 취소.
1017|Check Drive during adventures and stop secondary uploads when Drive checks or writes fail.|冒险中检查云端存档，读取或写入失败时停止向其他服务器上传。|모험 중 드라이브를 확인하고 확인 또는 저장 실패 시 다른 서버 업로드도 중단합니다.
1016|Prevent overwrites when the title screen cannot verify a Drive save.|标题画面无法确认云端存档时防止覆盖。|타이틀에서 드라이브 저장 확인 실패 시 덮어쓰기 방지.
1015|Added missing translations for 13 past updates.|补全13个旧版本的更新日志翻译。|과거 업데이트 13건의 누락된 번역 추가.
990|Added a rapid-tap guard setting, set Frost Bind to 10–15s and made freeze, paralysis and sleep replace each other.|新增防连点设置，冰缚持续10至15秒，冰冻、麻痹与睡眠相互替换。|연타 방지 설정 추가, 프로스트 바인드 10~15초 조정, 빙결·마비·수면이 서로 교체되도록 변경.
988|Show play time on defeat and move Back to the top right in records.|战败时显示游玩时间，记录页返回按钮移至右上角。|패배 시 플레이 시간 표시 및 기록 화면 뒤로 가기 버튼을 오른쪽 위로 이동.
987|Synced trial progress, retained the latest winning builds and verified replay uploads.|同步试炼进度，保留最新通关配置并核验回放上传结果。|시련 진행도 동기화, 최근 클리어 빌드 보존 및 리플레이 업로드 확인.
986|Updated save selection and opening, introduced trials, dimmed unavailable cards and adjusted MP recovery, Attack Down and bosses.|更新存档选择与开场动画，加入试炼，无法使用的卡牌变暗，调整回蓝、攻击下降和首领。|저장 선택 및 오프닝 개선, 시련 추가, 사용 불가 카드 어둡게 표시, MP 회복과 공격력 감소 및 보스 조정.
985|Replay uploads now resume after reopening the game.|重新打开游戏后可继续上传回放。|게임 재시작 후 리플레이 업로드 재개.
984|Fixed Google save sync and conflict selection. Hide unavailable replays for new records.|修复谷歌存档同步和冲突选择，新记录无回放时隐藏按钮。|Google 저장 동기화 및 충돌 선택 수정, 새 기록에 리플레이가 없으면 버튼 숨김.
983|Removed test clears from community records.|移除社区记录中的测试通关数据。|모두의 기록에서 테스트 클리어 기록 삭제.
982|Added titles, adjusted requirements and plates, kept scroll position and merged the Special and Skin tabs.|新增称号，调整条件与铭牌，保留滚动位置，合并特殊与皮肤标签。|칭호 추가 및 조건과 명판 조정, 스크롤 위치 유지, 특수 및 스킨 탭 통합.
981|Added 100 titles with ten plate tiers and widened the records screen.|新增100个称号和十级铭牌，加宽记录画面。|칭호 100개와 명판 10등급 추가, 기록 화면 확장.
980|Shops appear every ten floors on boss floors only, with up to five refreshes.|商店仅在每十层的首领层出现，最多刷新五次。|상점은 10층마다 보스 층에만 등장하며 최대 5회 갱신 가능.
979|Updated the NEW badge and distinguished clear time from play time in community records.|更新NEW标记，社区记录区分通关时间与游玩时间。|모두의 기록에 NEW 표시 개선 및 클리어 시간과 플레이 시간 구분.
978|Reduced oversized enemies in portrait mode.|缩小竖屏中过大的敌人。|세로 화면에서 지나치게 큰 적 축소.
977|Enemies avoid repeating active disables. Fixed mobile cropping and portrait enemy scale.|敌人避免重复施加相同控制状态，修复手机画面裁切与竖屏敌人比例。|이미 걸린 행동 불가 상태의 중복 사용 방지, 모바일 화면 잘림과 세로 화면 적 크기 수정.
1014|Fixed community history getting stuck loading when offline and added a retry button.|修复离线时社区历史记录一直加载的问题，并添加重试按钮。|오프라인에서 모두의 기록이 계속 로딩되는 문제 수정 및 다시 시도 버튼 추가.
1013|Added effects for nine character cards and completed seven card descriptions.|为九张角色专属卡牌添加特效，并完善七张卡牌的详细说明。|캐릭터 전용 카드 9종의 연출 추가 및 카드 7종의 상세 설명 개선.
1010|Fixed overheal being lost when resuming an ongoing battle. Overheal still expires after victory.|修复战斗中断后继续游戏时超量治疗消失的问题；战斗胜利后仍会清除。|전투 중 중단 후 이어하기 시 오버힐이 사라지는 문제를 수정했습니다. 전투 승리 후에는 기존대로 사라집니다.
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
973|A clear requires defeating the final form on floor 100.|击败100层首领的最终形态才算通关。|100층 보스의 최종 형태를 쓰러뜨려야 클리어로 기록됩니다.
973|Fixed gauge fragments on speed changes and improved translations. Removed unused dungeon options.|修正切换速度时的血条碎片，完善翻译，移除未使用的迷宫选项。|속도 변경 시 게이지 파편과 번역을 수정하고 사용하지 않는 미궁 선택지를 삭제했습니다.
968|Graziel now starts with 30% of HP as a shield. Single physical hits gain 20% of shield strength.|格拉齐尔初始护盾改为HP的30%，单次物理攻击附加护盾值的20%。|그라지엘의 시작 보호막은 HP의 30%, 단발 물리 공격 보너스는 보호막의 20%입니다.
967|Strengthened Defense Up, revised Counter and adjusted boss balance.|加强防御提升，重做反击，调整首领平衡。|방어력 증가 강화, 반격 개편 및 보스 밸런스 조정.
966|Fixed power multipliers for prayer rewards.|修正祈祷奖励卡牌的威力倍率。|기도 보상 카드의 위력 배율 수정.
965|Reduced the floor 80 boss’s HP.|降低80层首领的HP。|80층 보스 HP 감소.
963|Removed Zev’s spell CT penalty.|移除泽夫的魔法CT惩罚。|제브의 마법 CT 페널티 삭제.
962|Flame CT reduced to 0.5s.|火炎CT缩短为0.5秒。|화염 CT를 0.5초로 단축.
961|Limited sleep duration.|限制睡眠持续时间。|수면 지속 시간 제한.
960|Adjusted boss status chances and combo timing.|调整首领异常概率与连击时机。|보스 상태 이상 확률 및 연타 타이밍 조정.
959|Blocked physical hits now wake sleeping targets.|即使被盾挡下，物理攻击也会唤醒目标。|보호막이 물리 공격을 막아도 잠에서 깨어납니다.
958|Adjusted late boss decks and control effects.|调整后期首领卡组和控制效果。|후반 보스 덱과 행동 제한 효과 조정.
957|Replaced two Golem shield cards with attacks.|将魔像的两张大盾换为攻击。|골렘의 대형 방패 두 장을 공격으로 교체.
956|Cooldown rings now share an equip limit.|限制同时装备缩短CT的戒指。|CT 단축 반지 동시 장착 제한.
955|Fixed player-only combo accuracy and zero CT attacks.|修正连击必中对象和零CT攻击。|플레이어 연타 명중과 CT 0 공격 수정.
954|Clarified the labyrinth description.|修正迷宫说明。|미궁 설명 수정.
953|Fixed Attack Down on future cards.|修正后续卡牌的攻击降低显示。|예고 카드의 공격력 감소 표시 수정.
952|Adjusted ten boss decks. Rewards come from the actual enemy deck.|调整十个首领卡组，奖励来自敌人实际卡组。|보스 10종의 덱 조정. 보상은 실제 적 덱에서 획득.
951|Raised Wulfia’s starting HP to 50 and adjusted her human form.|乌尔菲娅初始HP升至50，调整人形威力。|울피아 초기 HP를 50으로 높이고 인간 상태 조정.
950|Reduced two heavy attack cooldowns to 4s and 7s.|两种重型攻击CT缩短至4秒和7秒。|강공격 두 종류의 CT를 4초와 7초로 단축.
949|Adjusted enemy damage and final boss HP.|调整敌方伤害和最终首领HP。|적 피해와 최종 보스 HP 조정.
948|Preserved sound pitch in fast battles.|高速战斗保持音效音调。|고속 전투에서 효과음 음높이 유지.
947|Fixed shop rotation and the defeat screen’s return button.|修正商店旋转和战败返回按钮。|상점 회전과 패배 후 돌아가기 버튼 수정.
946|Adjusted major attacks, gauges and card motion.|调整大招、计量条和卡牌动画。|필살기, 게이지 및 카드 동작 조정.
945|Added card text size options.|新增卡牌说明字号设置。|카드 설명 글자 크기 설정 추가.
944|Adjusted defeat details on tall screens.|优化竖屏战败详情。|세로 화면의 패배 상세 정보 개선.
943|Improved title and settings layout.|优化标题和设置布局。|타이틀과 설정 배치 개선.
942|Added a 30-second opening movie.|加入30秒开场动画。|30초 오프닝 영상 추가.
925|New hero · Wulfia|新增角色 · 乌尔菲娅|신규 캐릭터 · 울피아
924|Adjusted Zev’s Fast Attack.|调整泽夫的快速攻击。|제브의 빠른 공격 조정.
923|Slime can survive losing its borrowed form.|史莱姆变身解除后可以存活。|슬라임 변신 해제 시 생존 기능 추가.
922|Fixed shop card multipliers.|修正商店卡牌倍率。|상점 카드 배율 수정.
921|Improved the defeat summary.|改善战败结算。|패배 결과 개선.
920|Added Slime’s wordless boss dialogue.|加入史莱姆的无声首领对话。|슬라임의 무언 보스 대화 추가.
919|Added Counter and shield skills.|加入反击与护盾技能。|반격과 보호막 기술 추가.
918|Show blocked damage numbers.|显示护盾抵挡的伤害值。|방어한 피해 수치 표시.
917|Adjusted offensive spells.|调整攻击魔法。|공격 마법 조정.
916|Adjusted Defense Up upgrades.|调整防御提升强化。|방어력 증가 강화 조정.
915|Changed the critical hit sound.|更换暴击音效。|치명타 효과음 변경.
910|Adjusted MP recovery after victory.|调整胜利回蓝。|승리 후 MP 회복 조정.
909|Adjusted piercing damage and CT.|调整贯穿伤害和CT。|관통 피해와 CT 조정.
908|Raised enemy critical chance to 10%.|敌方暴击率提高到10%。|적 치명타율 10%로 증가.
907|Added the Thorns Ring.|加入荆棘戒指。|가시 반지 추가.
906|Adjusted Astral’s low-HP defense.|调整阿斯特拉尔低HP时的防御。|아스트랄의 낮은 HP 방어 조정.
905,904,903,901|Improved Google sign-in.|改进Google登录。|Google 로그인 개선.
902,897|Updated Google Drive saves.|更新Google云端存档。|Google 드라이브 저장 개선.
900|Adjusted the final boss’s last form.|调整最终首领的最终形态。|최종 보스 마지막 형태 조정.
899|Restored Gravity’s casting time.|恢复重力的咏唱时间。|중력 시전 시간 복원.
898,896|Adjusted audio levels.|调整音量。|음량 조정.
895|Adjusted Astral’s special attack.|调整阿斯特拉尔的特殊攻击。|아스트랄 스페셜 공격 조정.
894|Unified card rewards on one screen.|整合卡牌奖励画面。|카드 보상을 한 화면으로 통합.
893|Added Magic Barrier.|新增魔法屏障。|마법 장벽 추가.
892|Adjusted monster experience rewards.|调整怪物经验奖励。|몬스터 경험치 보상 조정.
891|Changed how long Slime stays transformed.|调整史莱姆变身时长。|슬라임 변신 유지 시간 변경.
890,889|Adjusted the fire dragon encounter.|调整炎龙战。|화염룡 전투 조정.
887|Fixed boss power values in the enemy list.|修正敌人列表中的首领技能数值。|적 목록 보스 기술 수치 수정.
886,884|Gorinawo takes at least 1 damage after reduction.|减伤后至少受到1点伤害。|피해 감소 후 최소 1 피해 적용.
885,883|Adjusted Golem HP.|调整魔像HP。|골렘 HP 조정.
882|Reorganized patch notes.|整理更新日志。|패치 노트 정리.
879,878|Adjusted boss and unique enemy card scaling.|调整首领和独特敌人的卡牌倍率。|보스 및 유니크 카드 배율 조정.
878shop|Improved repeated upgrades in shops.|优化商店连续强化。|상점 연속 강화 개선.
877|Added seven swimsuit skins.|加入七款泳装皮肤。|수영복 스킨 7종 추가.
876|New hero · Gard|新增角色 · 加尔德|신규 캐릭터 · 가르드
873,872,861,858,851,850,849|Updated autoplay.|更新自动战斗。|자동 전투 업데이트.
871,870,869|Adjusted Gravity effects and costs.|调整重力效果和消耗。|중력 효과와 소모량 조정.
868|Adjusted enemy healing.|调整敌方治疗。|적 회복 조정.
867|Adjusted Iya’s healing trait.|调整伊娅的治疗特性。|이야 회복 특성 조정.
866|Reduced image downloads on update.|减少更新时的图片下载。|업데이트 시 이미지 다운로드 감소.
864|Adjusted unique enemy HP.|调整独特敌人的HP。|유니크 HP 조정.
863|Improved the portrait card swap screen.|优化竖屏换卡画面。|세로 화면 카드 교체 개선.
862|Adjusted special card previews.|调整特殊卡预览。|스페셜 카드 미리보기 조정.
860|Adjusted how disabled enemies act.|调整敌人受控时的行动。|행동 제한 상태의 적 조정.
859|Shortened the prayer effect.|缩短祈祷动画。|기도 연출 단축.
857|Added patch notes to the title screen.|标题画面加入更新日志。|타이틀에 패치 노트 추가.
856|Updated character introductions.|更新角色介绍。|캐릭터 소개 변경.
855|New hero · Farisio|新增角色 · 法里西奥|신규 캐릭터 · 파리시오
854|Added route details in landscape.|横屏加入路线说明。|가로 화면 경로 설명 추가.
852|Improved the hero shop layout.|优化角色商店布局。|캐릭터 상점 배치 개선.
848|Added an update button.|新增更新按钮。|업데이트 버튼 추가.
847|Adjusted Slime’s transformed deck.|调整史莱姆变身卡组。|슬라임 변신 덱 조정.
846|Reduced the cost of status effects.|降低异常特效的性能消耗。|상태 이상 연출 부하 감소.
845|Moved the practice exit button.|移动模拟战退出按钮。|모의전 종료 버튼 이동.
844|Adjusted critical hits for bosses and unique enemies.|调整首领与独特敌人的暴击率。|보스 및 유니크 치명타율 조정.
843|Adjusted unique enemy frequency.|调整独特敌人的出现频率。|유니크 출현 빈도 조정.
842|Adjusted heavy attack availability.|调整重型攻击的出现条件。|강공격 등장 조건 조정.
841|Removed enemy CT scaling.|移除敌方CT倍率。|적 CT 배율 삭제.
840|New hero · Slime|新增角色 · 史莱姆|신규 캐릭터 · 슬라임
839|Adjusted enemy positioning.|调整敌人位置。|적 위치 조정.
838|Fixed touch-and-hold positioning.|修正长按位置。|길게 누르기 위치 수정.
837,835,834,833|Updated the app icon.|更新应用图标。|앱 아이콘 변경.
836|Added status effects in portrait.|竖屏加入异常状态特效。|세로 화면 상태 이상 연출 추가.
832|Added the passive skill button.|加入被动能力按钮。|패시브 버튼 추가.
831|Fixed the title logo and tutorial.|修正标题标志和教程。|타이틀 로고 및 튜토리얼 수정.`
 for(const line of rows.split('\n')){
  const fields=line.split('|')
  for(const id of fields[0].split(',')){
   const v='v'+id
   if(!updates.has(v))updates.set(v,[])
   updates.get(v).push(fields[lang])
  }
 }
 return ([version,,notes])=>updates.get(version==='v878'&&notes[0].startsWith('ショップ')?'v878shop':version)
})()
