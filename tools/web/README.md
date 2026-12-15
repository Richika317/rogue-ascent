# メニー・フェイツの開発ツール

Node.js 24 と Python 3 を使います。tools/web で npm ci --ignore-scripts を実行してください。

- npm run check で本体のインライン JS を ESLint で検査し、ライブラリを分割ビルドしてテスト一覧を確認します。GitHub Actions でも同じ処理を実行します。
- npm run a11y でローカルサーバーを起動し、縦横のタイトル画面を axe で検査します。事前に npx playwright install chromium を実行するか、環境変数 CHROME_PATH に Chromium のパスを指定してください。
- npm run perf は Chrome と、別途リポジトリ直下で起動した python3 -m http.server 8077 --bind 127.0.0.1 が必要です。Lighthouse の結果は title.report.html に保存されます。

dist/libraries.js は必要な機能だけを読み込むためのモジュールです。ゲーム本体には読み込んでいません。Sentry と PostHog の利用開始前に送信項目、同意、プライバシーポリシー、各プロジェクトの設定を確認してください。
