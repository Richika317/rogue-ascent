# グラジエルの自動プレイの測定（v975、途中）

結果と次の作業はリポジトリ直下の HANDOFF.md。`runs.tgz` は終わった測定の記録。

1. `python3 prepare.py /tmp/v` … 今の index.html から測定用の4つの版（L0・La・Lb・Lc）を作る
2. `bash pick.sh 名前 版 20 シード gra [--all-cards]` … 5冒険×20＝100回遊ばせ、踏破率と戦闘の内訳を出す（2CPUで約5分）

残りの確認：

```
bash pick.sh L0Y L0 20 6200000 gra
bash pick.sh LcX Lc 20 6100000 gra --all-cards
bash pick.sh LcY Lc 20 6200000 gra
```

比較相手の `L0X`（シード 6100000・全開放）は 20/100、平均85.2階。
