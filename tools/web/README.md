# メニー・フェイツの開発ツール

Node.js 24 と Python 3 を使います。tools/web で npm ci --ignore-scripts を実行してください。

- npm run check で本体のインライン JS を ESLint で検査し、ライブラリを分割ビルドしてテスト一覧を確認します。GitHub Actions でも同じ処理を実行します。
- npm run a11y でローカルサーバーを起動し、縦横のタイトル画面を axe で検査します。事前に npx playwright install chromium を実行するか、環境変数 CHROME_PATH に Chromium のパスを指定してください。
- npm run perf は Chrome と、別途リポジトリ直下で起動した python3 -m http.server 8077 --bind 127.0.0.1 が必要です。Lighthouse の結果は title.report.html に保存されます。

生成先はリポジトリ直下の vendor です。設定画面で演出を試した場合に libraries.js を読み込みます。外部送信については CODEX_HANDOFF.md を参照してください。
