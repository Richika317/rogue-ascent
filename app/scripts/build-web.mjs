// 遊ぶのに必要なファイルだけを app/www にまとめる（アプリ版・体験版の公開用）
//
// 使い方（app フォルダで）:
//   node scripts/build-web.mjs --platform=android --edition=full
//   node scripts/build-web.mjs --platform=web --edition=trial      ← 体験版のブラウザ公開用
//
//   --platform  web / android / ios / steam（既定: web）
//   --edition   full / trial（既定: full）
//   --out       出力先（既定: www）
//   --no-obf    読みにくくする処理をしない（動作確認用）
//
// javascript-obfuscator が入っていれば（npm install 済みなら）、ページ内のコードを読みにくくする。
// 入っていなければ、コメントを消すだけにして続ける。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..', '..');          // ゲーム本体（リポジトリの一番上）
const args = Object.fromEntries(process.argv.slice(2).map(a => {
  const [k, v] = a.replace(/^--/, '').split('=');
  return [k, v === undefined ? true : v];
}));
const platform = args.platform || 'web';
const edition = args.edition || 'full';
const out = path.resolve(here, '..', args.out || 'www');
if (!['web', 'android', 'ios', 'steam'].includes(platform)) throw new Error('platform は web / android / ios / steam');
if (!['full', 'trial'].includes(edition)) throw new Error('edition は full / trial');

// 遊ぶのに必要なもの（tools・app・.git などの開発用は入れない）
const COPY = ['index.html', 'images', 'audio', 'icons', 'airp', 'privacy.html', 'stage', 'fonts', 'services.js', 'vendor'];
if (platform === 'web') COPY.push('manifest.webmanifest', 'sw.js');

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
for (const f of COPY) {
  const src = path.join(root, f);
  if (fs.existsSync(src)) fs.cpSync(src, path.join(out, f), { recursive: true });
}

// config.js：サーバーのURLはそのまま使い、版と出し先を書き足す
let cfg = fs.readFileSync(path.join(root, 'config.js'), 'utf8').replace(/\s*window\.(EDITION|PLATFORM)=.*$/gm, '');
cfg += `\nwindow.EDITION='${edition}';\nwindow.PLATFORM='${platform}';\n`;
fs.writeFileSync(path.join(out, 'config.js'), cfg);

// ページ内のコードを読みにくくする
let html = fs.readFileSync(path.join(out, 'index.html'), 'utf8');
let obf = null, ts = null;
if (!args['no-obf']) {
  try { obf = (await import('javascript-obfuscator')).default; }
  catch {
    try { ts = (await import('typescript')).default; console.warn('⚠ javascript-obfuscator が入っていないので、コメントと説明を消すだけにします（npm install で入ります）'); }
    catch { console.warn('⚠ 読みにくくする道具が入っていないので、そのままコピーします（npm install で入ります）'); }
  }
}
let n = 0;
html = html.replace(/<script>([\s\S]*?)<\/script>/g, (m, code) => {
  n++;
  if (obf) {
    const r = obf.obfuscate(code, {
      compact: true,
      identifierNamesGenerator: 'hexadecimal',
      renameGlobals: false,          // HTMLの onclick から呼ぶ関数名は変えない
      stringArray: true,
      stringArrayThreshold: 0.5,
      controlFlowFlattening: false,  // 重くなるので使わない
      deadCodeInjection: false,
      selfDefending: false,
    });
    return '<script>' + r.getObfuscatedCode() + '</script>';
  }
  if (ts) {
    // 構文を正しく読んだうえで、コメントだけを消す（コードの動きは変えない）
    const r = ts.transpileModule(code, { compilerOptions: { target: ts.ScriptTarget.ESNext, module: ts.ModuleKind.None, removeComments: true, allowJs: true }, reportDiagnostics: false });
    return '<script>' + r.outputText + '</script>';
  }
  return m;
});
fs.writeFileSync(path.join(out, 'index.html'), html);

const size = dir => fs.readdirSync(dir, { withFileTypes: true }).reduce((a, e) => a + (e.isDirectory() ? size(path.join(dir, e.name)) : fs.statSync(path.join(dir, e.name)).size), 0);
console.log(`✅ ${out} に作りました（出し先: ${platform}、版: ${edition}、スクリプト ${n} 個、${(size(out) / 1048576).toFixed(1)}MB）`);
