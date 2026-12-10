# アプリ版の作り方（Android・iPhone・Steam）

ゲーム本体（リポジトリの一番上の `index.html` など）は、そのままブラウザでも、アプリの中でも動きます。
アプリにするときは、この `app` フォルダで「遊ぶのに必要なファイルだけを集めて、読みにくくしてから、アプリの箱に入れる」作業をします。

## 版と出し先の切り替え

`config.js` の2行で決まります。`scripts/build-web.mjs` が自動で書き足すので、手で書く必要はありません。

| 設定 | 値 | 意味 |
|---|---|---|
| `window.EDITION` | `'full'`（製品版） / `'trial'`（体験版） | 体験版：キャラ4人（アストラル・エルフィン・ゼヴ・イーヤ）、奇跡の石の開放なし、タイトルはチュートリアルと冒険だけ、Googleログインなし |
| `window.PLATFORM` | `'web'` / `'android'` / `'ios'` / `'steam'` | web以外（アプリ）：「アプリをインストール」とGoogleログインを出さない。オフライン用の仕組み（サービスワーカー）も使わない |

何も書かなければ「製品版・ブラウザ」で、今の公開ページと同じです。

## 最初に1回だけ

1. Node.js（LTS版）をPCに入れる
2. この `app` フォルダで `npm install`
   - 道具の新しい版が出ていたら `npm install @capacitor/core@latest @capacitor/cli@latest @capacitor/android@latest @capacitor/ios@latest electron@latest electron-builder@latest javascript-obfuscator@latest`
3. Android を作るなら `npx cap add android`、iPhone を作るなら `npx cap add ios`

## ファイルを集める（全部の出し先で共通）

```
node scripts/build-web.mjs --platform=android --edition=full
```

- `www` フォルダに、遊ぶのに必要なものだけが入ります（開発用の `tools` などは入りません）。
- `javascript-obfuscator` が入っていれば、ページ内のコードを読みにくくします。
- 体験版のブラウザ公開用は `npm run web:trial`（Cloudflare Pages などに `www` を置く）。

## Android

```
npm run android
```
Android Studio が開くので、「Build → Generate Signed Bundle」で Google Play 用のファイル（.aab）を作ります。
- Google Play の開発者登録（25ドル・1回だけ）と、12人のテスターに14日間参加してもらう条件があります。

## iPhone（Macなし）

Mac がないので、GitHub のクラウド上のMac（GitHub Actions）で作ります。
- Apple Developer の登録（年99ドル）と、署名用の証明書が必要です。準備ができたら、作るための設定ファイルを用意します。
- できたアプリは TestFlight でiPhoneに入れて試します。

## Steam（PC）

```
npm run steam          ← PCでそのまま起動して試す
npm run steam:build    ← Windows用のアプリを dist フォルダに作る
```
- F11 で全画面の切り替え。
- Steam への登録（Steamworks・1本100ドル）と、Steam の機能（実績・セーブのクラウド保存など）は、出すときに足します。

## まだやっていないこと（アプリを出すときに必要）

- **課金**：キャラ・スキンをストアの決済で買えるようにする（Google Play・App Store・Steam）。買ったものはサーバーで確かめる。
- **Googleログイン**：アプリの中ではブラウザ用のログインが使えないので、アプリ用のログインに作り直す。それまでアプリ版はログインなし。
- **デバッグ・AIオートプレイのボタン**：ストアに出す版では隠す。
- **アプリのID**：`com.richika317.rogueascent` にしてあります。ストアに一度出すと変えられないので、出す前に決めてください。
