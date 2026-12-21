# v1005 縦画面専用オープニング

- 横画面はv1004の960×540 MP4を維持。縦画面は540×960、30秒、24fps、H.264/AACの専用映像。縦画面では顔・技名・カードを別位置に配置し、戦闘・ボス・ロゴを縦構図に再構成。音声は横画面のものをコピー。
- 実ブラウザ（390×844、844×390相当）で両方向の再生・シーク、回転時の再生位置保持、ロゴ表示とスキップに成功。contain表示なので縦横どちらも映像は切れない。アスペクト比が異なる端末では黒い余白が出る。実機では未確認。
- [縦画面12場面](portrait-preview.jpg)、[縦画面](portrait-special.jpg)、[横画面](landscape-special.jpg)、[ブラウザー検証](browser-check.json)、[映像情報](ffprobe.json)。
- 専用CI成功: https://github.com/Richika317/rogue-ascent/actions/runs/50725143121 。npm check成功、一般Playwright 16/18成功。2件は既存のCardFX未登録9件とキャラ人数の期待値（12に対し13）の不一致。ゲームロジックへの変更はなし。
