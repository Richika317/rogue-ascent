# Claude Code 向け引き継ぎ（2026-12-15）

作業ブランチは `setup/many-fates-tools`。main の v925（4c2b171）を基にした未公開の v926。先に git status と git log を確認し、git diff 4c2b171...HEAD --stat で差分をつかむ。ユーザーから「更新」と言われるまで main への反映と公開はしない。

- tools/web に Node 24 の開発環境。npm ci --ignore-scripts → npm run check。GitHub Actions で静的検査とビルド、テスト一覧取得を実行。初回成功。冒険の自動プレイは停止中。
- index.html の設定「演出と効果音を試す」から services.js が vendor/libraries.js を遅延読み込み。GSAP、PixiJS の Point、Howler、i18next の動作例。戦闘とBGMは従来どおり。個別ボタンのみ Chromium 390×844 と844×390で光12個を確認。通しプレイと実際の音は未確認。
- tools/web/libraries.js と diagnostics.js が編集元。npm run build 後に vendor の生成物もコミット。services.js と vendor がアプリ版に同梱されるか要確認。
- Sentry の公開DSN、PostHogのプロジェクトトークンは未設定。services.js 内の空欄は無効。秘密鍵は入れない。設定後も個別に同意した次回起動まで送信しない。現状はエラー発生と起動の報告のみ。ステージ別離脱計測なし。実運用前に通信内容とプライバシー表記を再確認する。
