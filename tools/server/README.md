# 共有サーバー（Google Apps Script）

`Code.gs` はみんなの履歴・クラウド保存のサーバー（`config.js` の `EXT_URL`）のプログラムの写し。本物は持ち主の Google アカウントの Apps Script にある。変えたら両方をそろえる。

- 記録を消す：`DELETE_IDS` に id を並べ、エディタで `deleteRuns` を選んで「実行」。デプロイし直さなくてよい。runs と、同じ人の players・replays の行を消す。
- 「Test」のプレイヤー情報を消す：エディタで `deleteTestPlayers` を実行。
- `doPost` は10分未満の踏破（`win=1` かつ `ct<600`）を受け付けない（v983 で追加）。これを効かせるには「デプロイを管理」→ 編集 →「新しいバージョン」でデプロイし直す（URL は変わらない）。
