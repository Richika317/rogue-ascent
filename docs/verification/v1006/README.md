# v1006 背景21枚、宝箱の速度、PCオープニング

[差し替え背景一覧](background-preview.jpg) / [元画像と差し替え先・寸法・ハッシュ](backgrounds.json)

- ZIPの画像21点を既存アセットに対応づけ、幅1664pxのJPEGに変換。画像の縦横比を保ち、ゲーム内の配置・場面選択を変えない。前回のタイトルと酒場は維持。
- 宝箱は開くまで1575ms→1050ms、報酬表示のフェード450ms→300ms。タップによるスキップと報酬内容は維持。
- オープニングは通常起動で演出設定・OSの視覚効果設定にかかわらず再生を試みる。自動再生を拒否された場合は再生操作を提供。明示的なスキップは維持。PCアプリパッケージにstage等を含め、Electronの独自プロトコルでMP4のbyte rangeを配信する。
## 実行確認

[CI実行結果（成功）](https://github.com/Richika317/rogue-ascent/actions/runs/50727074506)

| 対象 | 結果 | 実画面 |
| --- | --- | --- |
| 横画面ブラウザ | 960×540 MP4 再生成功 | [画像](desktop-opening.jpg) |
| 縦画面ブラウザ | 540×960 MP4 再生成功 | [画像](portrait-opening.jpg) |
| パッケージ化Electron | app://経由のMP4再生成功、Range 206 | [画像](electron-opening.jpg) |
| 横画面宝箱 | 1051.2ms | [画像](desktop-chest.jpg) |
| 縦画面宝箱 | 1051.7ms | [画像](portrait-chest.jpg) |
| 背景 | 21枚すべて、縦横で読み込み・寸法・パス・ハッシュを確認 | [一覧](background-preview.jpg) |

自動再生拒否後の手動再生、明示的なスキップも確認。詳細：[ブラウザ検証](browser-check.json)、[Electron検証](electron-check.json)。

Windows実機とインストール済みPWAの更新は未確認。ElectronテストはUbuntuのCI上で実施。既存の総合Playwrightテストは今回未実施。配布済みPCアプリは再ビルドが必要。v1006はv1007に同梱して公開。
