# v1008 タイトルロゴの視認性

ユーザー提供の元ロゴPNGは変更せず、タイトル画面上で赤い副題の表示を明るくした。brightness 2.65・控えめな暖色の輪郭、キャラクター・金色の主題・配置は維持。縦横のオープニング動画もそのまま。

| 画面 | 変更前 | 変更後 |
|---|---|---|
| 横画面 | [ロゴ](desktop-logo-before.png) / [全画面](desktop-before.png) | [ロゴ](desktop-logo-after.png) / [全画面](desktop-after.png) |
| 縦画面 | [ロゴ](portrait-logo-before.png) / [全画面](portrait-before.png) | [ロゴ](portrait-logo-after.png) / [全画面](portrait-after.png) |

[ブラウザ計測結果](browser-check.json)、[CI実行結果](https://github.com/Richika317/rogue-ascent/actions/runs/50730326893)（成功）。両画面の重ね表示の寸法・位置、ロゴの赤い画素の平均R値の上昇、エラーなし、オープニングからタイトルへの着地を確認。横縦の実画面を目視済み。初回測定は全画面スクリーンショット座標のずれで失敗し、直接ロゴの画像を比較する方法で再検証成功。

Windows実機は未確認。ゲーム本体は未変更、総合テストの既知2件は今回の対象外。v1008は未公開。
