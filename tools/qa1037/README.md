# v1037 の検査の道具

リポジトリ直下で実行する。どれも `127.0.0.1` 以外への通信を止めるので、本番の共有サーバーには何も送らない。

```sh
python3 tools/qa1037/server.py &        # 127.0.0.1:8078
export PW=/path/to/node_modules/playwright/index.js   # playwright が普通に読めるなら不要
export OUT=/tmp/mf-qa/                  # 画像の出力先（最後に / を付ける）
node tools/qa1037/multi-sizes.mjs
```

| ファイル | 内容 | 正常なとき |
| --- | --- | --- |
| `multi-tabs.mjs` | マルチ：同じブラウザの2つの窓で部屋→戦闘→全滅→戻る。人数×階の勝率も出す | `ERR` なし、最後が「通常版 undefined」 |
| `multi-net.mjs` | マルチ：別々のブラウザ3つを WebRTC でつなぐ。サーバーはまねる | 3つの HP・ダメージが同じ |
| `multi-sizes.mjs` | マルチ：8画面比で入口・部屋・戦闘・結果のはみ出しと重なり | すべて `[]` |
| `debug-button.mjs` | デバッグボタンが隠れないか、11画面比 | すべて `隠れ:[]` |
| `lang-leftover.mjs` | 英中韓で記録・称号・ボス報酬に残った日本語 | すべて 0 |
| `boss-tour.mjs <キャラ,…> <幅x高さ> [体数]` | ボス10体の会話・戦闘・報酬・踏破・敗北を通す。体数を付けると30階のボスだけ | `!!` の行なし |
