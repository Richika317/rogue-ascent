# Claude Code 向け引き継ぎ（2026-12-16）

現在は experiment/final-break の v941。main は v925（4c2b171）。「更新」と言われるまで公開しない。

## v941 迷宮の主の撃破音と光の境界

stage/defeat.js で最終形態だけ合成音の生成を停止。爆発と破砕のSEは維持。縮小時に素材の四角い境界が見えていたため、発光素材を1コマずつ取り出して外周を透明にしてから合成する。戻す場合は v940（5baa793）。

## v940 撃破演出

stage/defeat.js は実際の敵画像に亀裂と発光、消滅を描画。通常敵0.98秒、ユニーク1.68秒、ボス3.15秒、迷宮の主の最終形態5.05秒。ボスの連鎖爆発に既存の fire・rupture、最終形態の収束と爆発に world_end の映像素材を使用。stage/gauges.js の pending で連撃のHP破片を最大1.4秒待つ。defeatFx の途中形態は従来の nextForm を優先。演出オフ・動きを減らす設定・高速シミュレーションは従来通り。tools/web/stage.spec.js に10階と100階の撃破テストを追加。戻す場合は v939（6a3aa89）。

## v939 連続攻撃のHP破片

hit() の前後でガードやMP吸収を反映した実際のHP減少量を取り、stage/gauges.js に記録。複数回のダメージが同じ bt() でまとめて描画される時は、ダメージ数字の表示予定に合わせ赤いゲージを順に砕く。最後の破片から1秒後に薄いゲージをまとめて450msで縮める。途中の再描画はキューを引き継ぐ。内部HP・数値・勝敗判定は従来通り。戻す場合は v938（4431de1）。

## v938 HPゲージの残像

stage/gauges.js で敵味方のHP減少区間を淡い赤で1000ms残し、450msで縮小。連続被弾時は表示中の端から最後の一撃を基準に再計時。bt() の再描画で時間をリセットしない。回復で残像を消し、ガードの破片は従来通り。戻す場合は v937（b587e81）。

## v937 祈り・宿屋

stage/refuge.js と stage/game.css にフロアの短い演出を追加。祈りは神殿と水鏡に雫が落ち、接触時に SE.drop を再生。宿屋は夜の街から室内、朝日へ移り HP と MP の回復量を表示。演出中のタップで結果へ進む。従来の prayResult と宿の全回復処理、BGM を利用。演出オフ・視差効果を減らす設定・高速シミュレーションでは従来の表示。tools/web/stage.spec.js に通常とスキップの確認を追加。戻す場合は v936（d23eb0a）。

## v936 カード配布・使用とゲージ破砕

stage/hand.js は bt() の再描画時も同じ手札なら配布の途中から再開。キャラのバストアップを裏面にして一斉に配り、左から57ms差で反転。使用カードは敵味方とも上へ、残りは下へ消える。playAnim は退場開始から205ms後に技を開始。stage/gauges.js は同じ戦闘内で比較し、HP減少区間を赤、下段のガード減少区間を青で散らす。軽量版は各14片まで。戦闘計算やセーブ形式は変更なし。戻す場合は v935 (0f1e49a)。

## v935 奥行きとボス・ユニークの技名

stage/cards.js と tools/vfx/expand.py を更新。敵の技は奥から手前、味方の技は手前から奥へ投影。ボス・ユニークとコピー技に肖像と技名を表示し、映像の接触時に効果を反映する。演出一覧は ?effects&card=bsp2 など。配布・ゲージ・奥行き・技名のテストは tools/web/stage.spec.js。v934 は 254281f。

## v934 オープニングとタイトル

30秒の stage/opening.mp4 を更新。ゲーム内の shop_owner と森の戦闘背景 forest_4 を使用。未使用の forest_1〜3 の画像、CSS、先読み一覧を削除。tools/vfx/opening.js の journey を24fpsで描画し、tools/vfx/title_chime.py で27.55秒から専用の低音と鐘を合成。stage/boot.js は最終フレームを保持し、映像のロゴの座標からタイトルのロゴ位置へ移動してメニューを表示。3連打で即スキップ。初回の名前入力は移動後。実験前は ed4e0d8。

## v933 超必殺技とデバフ

stage/cards.js の calamity で重力、迷宮の主の大地崩壊とワールドエンドを別々に再生。敵の技の着弾で行動を一度だけ確定。ワールドエンドは60コマの専用映像で、従来の20秒詠唱・99%固定ダメージはそのまま。/?effects&card=wend で確認。tools/vfx/gravity.py と cataclysm.py が生成元。弱体の前後を比較し、実際に付いたデバフと毒の累積を表示する。実験前は 1fbe52c。

## v932 変身と強化表示

stage/cards.js の transform は敵の nextForm と同じ発光・閃光・二重の光輪・粒子を使用。スライムの9変身と月狂覚醒は演出の中央で行動を一度だけ確定する。ウルフィアの自動切替はターンの判定を維持して見た目を光に合わせる。ギャラリーでは /?effects&card=tf2 と /?effects&card=sp_u1 で確認。
buffs には20種の補助効果と日英中韓の表示を定義。青い盾とオートヒールは従来の演出を併用する。以前の素材は残し、変身と補助表示に切り替えた分は読み込まない。実装前は experiment/unique-vfx の 3214ae8。公開版に変更なし。

## v931 技ごとの演出と効果音

v930 の 1d15253 から実験用に分岐。最初の7素材を保持。ガード系11種は FXS.def と shield_cast.webp を共用し、それ以外の119種は tools/vfx/expand.py の shots で技別に指定。カード絵やボス絵の合成は廃止。sh_drop は8行、それ以外の sh_ 素材は7行。以前の8等分処理を戻さないこと。
stage/cards.js の cues は各映像の0始まりの着弾フレームと音名。shots の時刻変更時は cues も合わせる。再生前に音声を読み込み、テクスチャと同じ描画ループで Web Audio を起動。通常のカード移動とカットインは維持。/?effects&card=sp_w2 で確認。戻す場合は experiment/all-card-films へ。

## v930 カード演出の映像化

v929（experiment/cinematic-fx の cb3f687）で好評だった7素材を保ち、残り130種を個別に書き出した。全137種を /?effects で確認できる。例は /?effects&card=sp_v1 。旧演出はギャラリーのチェックか ?oldfx で確認できる。v929 に戻すには experiment/cinematic-fx に切り替える。
stage/cards.js の profiles と元の7素材、既存のカード絵と敵画像から tools/vfx/expand.py が30コマの WebP を生成する。ルートで Python、NumPy、OpenCV、Node を用意し、python tools/vfx/expand.py sp_v1 で個別に再生成できる。引数なしで追加130種を生成する。追加分は1コマ480×300、元の7種は640×400。軽量モードの画像キャッシュは1枚。戦闘の数値やセーブ形式に変更なし。

## 以前の記録

作業ブランチは `setup/many-fates-tools`。main の v925（4c2b171）を基にした未公開の v926。先に git status と git log を確認し、git diff 4c2b171...HEAD --stat で差分をつかむ。ユーザーから「更新」と言われるまで main への反映と公開はしない。

- tools/web に Node 24 の開発環境。npm ci --ignore-scripts → npm run check。GitHub Actions で静的検査とビルド、テスト一覧取得を実行。初回成功。冒険の自動プレイは停止中。
- index.html の設定「演出と効果音を試す」から services.js が vendor/libraries.js を遅延読み込み。GSAP、PixiJS の Point、Howler、i18next の動作例。戦闘とBGMは従来どおり。個別ボタンのみ Chromium 390×844 と844×390で光12個を確認。通しプレイと実際の音は未確認。
- tools/web/libraries.js と diagnostics.js が編集元。npm run build 後に vendor の生成物もコミット。services.js と vendor がアプリ版に同梱されるか要確認。
- Sentry の公開DSN、PostHogのプロジェクトトークンは未設定。services.js 内の空欄は無効。秘密鍵は入れない。設定後も個別に同意した次回起動まで送信しない。現状はエラー発生と起動の報告のみ。ステージ別離脱計測なし。実運用前に通信内容とプライバシー表記を再確認する。

## v927 実験版（2026-12-15）

作業ブランチ experiment/astral-stage。復元元 setup/many-fates-tools の 842eaa7。実験をやめる場合は作業ツリーを確認し、元のブランチに切り替える。main には未反映。ゲームの公開操作は行わない。
- stage/intro.js がキャラ確定時の10秒の紹介を制御。旧 ciBgm を使用。3連打でスキップ。末尾は「冒険へ出る」待ち。AI、チュートリアル、高速テストでは省略。
- stage/cards.js は108カード＋ボス28＋重力。index.html の impactFx で描画。既存の act が数値処理を担当。新カードを追加する時は cards.js のレシピと locale.js を更新し、tools/web で npx playwright test stage.spec.js を実行する。
- /?lite は軽量起動、/?effects は演出一覧、/stage/ は映像試写、/?classic は従来の演出と全素材先読み。stage/ 内の MP4 は既存のゲーム素材で作成した日本語版。動画中の数値は演出用。UIとカード名の一部に翻訳を適用。物語・スキル説明・バトルログは翻訳未完了。
- スマホの先読みを削減したため、初回プレイ時に未取得の素材はネット接続が必要。アプリ向けパッケージやオフラインでの全素材配信は別途検証する。

## v928 映像エフェクト試作

experiment/cinematic-fx でアストインパクト、ブレイブフレア、エクスライトニング、フロストバインド、オートヒール、重力、一閃を30コマの加算用WebPシートに変更。残りはv927のまま。/?effects で7つのタブと旧演出スイッチを利用。以前の演出は /?effects&oldfx でも確認可能。作業前のブランチは experiment/astral-stage の f52d7e1。mainへは未反映。

## v929 オープニングとキャラ紹介

通常起動では stage/boot.js が30秒のMP4を先読みと並行再生。最初は消音、左下の音ボタンで解除。3回連打で終了し、読み込み後タイトルへ。?nointro で省略。タイトルの光と流星、光粒は動きの軽減設定で停止する。
全12人のキャラ紹介は SPOOL を参照し、10秒で3つの見せ場を順番に表示。スライムは9変身を3体ずつ。映像室のアストラル動画は戦闘の演出例で実際のダメージ計算を含まない。tools/vfx/opening.js がオフライン描画元。戻すなら実験前の 842eaa7、映像版カードまでなら 778be5b。
