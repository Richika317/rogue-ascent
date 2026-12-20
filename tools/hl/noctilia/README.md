# ノクティリア・指輪・専用カードの確認（v994〜v997）

リポジトリ直下で `python3 -m http.server 8077 --bind 127.0.0.1` を動かしてから実行する（外への通信は止めている）。Playwright は `/opt/npm-tools/node_modules/playwright` を読む。違う場所なら import の行を直す。

- `node tools/hl/noctilia/effects.mjs`：吸収・オーバーヒール・回復2倍・魔法CT・氷結2倍・3つのスペシャル・ブラッド・グレイル・専用カード
- `node tools/hl/noctilia/rings.mjs`：ノクティリアリング・ガルドリング・ウルフィアリング（バフ+1、変身+2）・ミレイリング（セール率）・グレイルのデバフ/バフ/グラビティ
- `node tools/hl/noctilia/positions.mjs`：ウルフィア・ノクティリアの絵の位置（普通・傷・笑顔・氷結・攻撃中・被弾中、縦横）。画像は `/tmp/wf/` に出る
- 強さ：`node tools/hl/run.js index.html --chars noct --n 20 --seed 9100000 --out /tmp/noct.json`
