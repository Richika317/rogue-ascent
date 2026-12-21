# v1007 起動時オープニング設定

v1006の修正を引き継いで独立した設定を追加。初期値ON、端末ごとに保存。OFFでは起動時の映像を読み込まずタイトルへ進む。手動プレビューは設定に関わらず再生できる。

[CI実行結果（成功）](https://github.com/Richika317/rogue-ascent/actions/runs/50728622383)

- [ブラウザ検証](browser-check.json)：横・縦、新規ON、OFFで動画リクエストなし、OFFでも手動プレビュー、ONに戻して再起動時再生、タイトルに戻ると再再生なし、エラー0。
- [Electron検証](electron-check.json)：PCアプリ用パッケージで初期ON、OFFでスキップ、再起動時の設定保持、再ONで再生を確認。
- 画面：[横ON](desktop-on.jpg)、[横OFF](desktop-off.jpg)、[縦ON](portrait-on.jpg)、[縦OFF](portrait-off.jpg)。CIには日本語フォントがないため文字が四角表示だが、設定の配置と状態を確認済み。
- Windows実機・インストール済みPWAは未確認。配布済みネイティブアプリは再ビルドが必要。一般Playwrightテストでは既知のカード演出登録・キャラ数のテスト2件が残る（16/18）。
- ユーザーの更新指示でv1006とv1007を公開へ統合。
