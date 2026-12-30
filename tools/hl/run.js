'use strict';
/* ブラウザなしで index.html のゲームをそのまま動かす（高速テスト用）
   使い方: node run.js <html> --chars war,mage --n 1 [--seed 11] [--all-cards] [--out res.json]  */
const fs = require('fs'), path = require('path'), vm = require('vm');
const { performance: perf } = require('perf_hooks');
const { makeDOM } = require('./dom.js');
const { parseSheet, mediaMatches, normMedia } = require('./css.js');
const REF = JSON.parse(fs.readFileSync(path.join(__dirname, 'chrome_ref.json'), 'utf8'));

/* ファリシオ・ファリシオリングの「うっかり」は手札が出て0.45秒後に起きる。自動プレイはそれより早く押すことがあり、約2割が起きずに消えていた。
   人は0.45秒では押さないので、テストでは起きる時間まで待ってから押す（ゲームは変えない） */
const HUMAN = `{const o=turnStart;turnStart=function(){const r=o.apply(this,arguments);try{if(window.AI&&AI.on&&B&&B.hand&&!B.over&&(G.ch=='far'||A('fari')))AI.nextAt=Math.max(AI.nextAt||0,Date.now()+500)}catch(e){}return r}}`;

function noopProxy() { const f = function () { return P; }; const P = new Proxy(f, { get(t, k) { if (k === Symbol.toPrimitive) return () => 0; if (k === 'then') return undefined; if (k === 'currentTime' || k === 'value' || k === 'length' || k === 'sampleRate') return 0; if (k === 'state') return 'running'; return P; }, set() { return true; }, apply() { return P; }, construct() { return P; } }); return P; }

function boot(htmlFile, opt) {
  opt = opt || {};
  const W = {}; /* window（vm の global になる） */
  const D = makeDOM(W);
  const doc = D.doc;
  const errs = [];
  W.__hlErr = e => { errs.push(String(e && e.stack || e).slice(0, 400)); };

  /* ---------- タイマー（本物） ---------- */
  let tid = 0; const T = new Map();
  const realST = (f, d, ...a) => { const id = ++tid; const h = setTimeout(() => { T.delete(id); try { typeof f === 'function' ? f(...a) : vm.runInContext(String(f), ctx); } catch (e) { W.__hlErr(e); } }, Math.max(0, +d || 0)); T.set(id, h); return id; };
  const realCT = id => { const h = T.get(id); if (h) { clearTimeout(h); T.delete(id); } };
  const realSI = (f, d, ...a) => { const id = ++tid; const h = setInterval(() => { try { f(...a); } catch (e) { W.__hlErr(e); } }, Math.max(1, +d || 0)); T.set(id, h); return id; };
  const realCI = id => { const h = T.get(id); if (h) { clearInterval(h); T.delete(id); } };
  W.setTimeout = realST; W.clearTimeout = realCT; W.setInterval = realSI; W.clearInterval = realCI;
  W.requestAnimationFrame = f => realST(() => f(perf.now()), 16);
  W.cancelAnimationFrame = realCT;
  W.queueMicrotask = queueMicrotask;
  W.requestIdleCallback = f => realST(() => f({ didTimeout: false, timeRemaining: () => 10 }), 1);
  W.cancelIdleCallback = realCT;

  /* ---------- window の中身 ---------- */
  const href = 'http://localhost:8766/' + path.basename(htmlFile);
  const U = new URL(href);
  W.location = { href, origin: U.origin, protocol: U.protocol, host: U.host, hostname: U.hostname, port: U.port, pathname: U.pathname, search: '', hash: '', reload() {}, replace() {}, assign() {}, toString() { return href; } };
  W.history = { length: 1, state: null, pushState() {}, replaceState() {}, back() {}, forward() {}, go() {} };
  W.navigator = { userAgent: REF.ua, language: REF.lang, languages: REF.langs, platform: REF.plat, hardwareConcurrency: REF.hc, maxTouchPoints: REF.mtp, vendor: REF.vendor, onLine: true, cookieEnabled: true, webdriver: true, userAgentData: undefined, connection: undefined, deviceMemory: 8, doNotTrack: null, pdfViewerEnabled: true, sendBeacon: () => true, getGamepads: () => [] };
  W.screen = { width: 1280, height: 720, availWidth: 1280, availHeight: 720, colorDepth: 24, pixelDepth: 24, orientation: { type: 'landscape-primary', angle: 0, addEventListener() {}, removeEventListener() {}, lock: () => Promise.reject(new Error('no')) } };
  W.innerWidth = 1280; W.innerHeight = 720; W.outerWidth = 1280; W.outerHeight = 720; W.devicePixelRatio = 1; W.scrollX = 0; W.scrollY = 0; W.pageXOffset = 0; W.pageYOffset = 0;
  W.scrollTo = () => {}; W.scrollBy = () => {}; W.scroll = () => {};
  W.alert = () => {}; W.confirm = () => false; W.prompt = () => null; W.open = () => null; W.print = () => {}; W.focus = () => {}; W.blur = () => {}; W.stop = () => {}; W.close = () => {};
  W.isSecureContext = true; W.origin = U.origin; W.name = ''; W.closed = false; W.frames = W; W.length = 0;
  W.visualViewport = undefined;
  W.matchMedia = q => { const s = String(q); const k = normMedia(s); const m = Object.prototype.hasOwnProperty.call(REF.med, s) ? REF.med[s] : mediaMatches(k, 1280, 720); return { matches: m, media: s, onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent() { return true; } }; };
  W.getComputedStyle = (el) => {
    const st = el && el.style;
    return new Proxy({}, { get(t, k) {
      if (k === 'getPropertyValue') return p => { const v = st ? st.getPropertyValue(p) : ''; return v || ''; };
      if (typeof k !== 'string') return undefined;
      const v = st ? st[k] : '';
      if (v) return v;
      switch (k) { case 'display': return el && el.localName === 'div' ? 'block' : 'inline'; case 'visibility': return 'visible'; case 'opacity': return '1'; case 'fontSize': return '16px'; case 'backgroundImage': case 'filter': case 'transform': return 'none'; case 'overflowX': case 'overflowY': case 'overflow': return 'visible'; case 'scale': return 'none'; case 'paddingLeft': case 'paddingRight': case 'paddingTop': case 'paddingBottom': return '0px'; case 'position': return 'static'; default: return ''; }
    } });
  };
  W.CSS = { supports: () => true, escape: s => String(s).replace(/([^\w-])/g, '\\$1') };
  W.fetch = () => Promise.reject(new TypeError('Failed to fetch'));
  W.AudioContext = function () { return noopProxy(); }; W.webkitAudioContext = W.AudioContext;
  W.Audio = function () { const e = doc.createElement('audio'); return e; };
  W.Image = function (w, h) { const e = doc.createElement('img'); if (w) e.setAttribute('width', w); if (h) e.setAttribute('height', h); return e; };
  W.Option = function (t, v) { const e = doc.createElement('option'); if (t) e.textContent = t; if (v != null) e.setAttribute('value', v); return e; };
  W.__imgLoad = el => { const src = el.getAttribute('src'); if (!src) return; setTimeout(() => { if (el.getAttribute('src') !== src) return; const ev = new D.Event('load'); D.dispatch(el, ev); }, 0); };
  W.__ctx2d = () => noopProxy();
  W.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
  W.IntersectionObserver = class { observe() {} unobserve() {} disconnect() {} takeRecords() { return []; } };
  /* localStorage */
  class Storage { constructor() { Object.defineProperty(this, '_m', { value: new Map(), enumerable: false }); } getItem(k) { k = String(k); return this._m.has(k) ? this._m.get(k) : null; } setItem(k, v) { this._m.set(String(k), String(v)); } removeItem(k) { this._m.delete(String(k)); } clear() { this._m.clear(); } key(i) { return [...this._m.keys()][i] ?? null; } get length() { return this._m.size; } }
  W.Storage = Storage; W.localStorage = new Storage(); W.sessionStorage = new Storage();
  if (opt.storage) for (const [k, v] of Object.entries(opt.storage)) W.localStorage._m.set(k, v);
  W.performance = { now: () => perf.now(), timeOrigin: perf.timeOrigin, mark() {}, measure() {}, getEntriesByType: () => [], getEntriesByName: () => [], clearMarks() {}, clearMeasures() {}, memory: { usedJSHeapSize: 0, totalJSHeapSize: 0, jsHeapSizeLimit: 0 } };
  const ports = [];
  W.MessageChannel = class { constructor() { const m = new MessageChannel(); ports.push(m.port1, m.port2); this.port1 = m.port1; this.port2 = m.port2; } };
  for (const k of ['URL', 'URLSearchParams', 'AbortController', 'AbortSignal', 'Blob', 'File', 'Response', 'Request', 'Headers', 'FormData', 'TextEncoder', 'TextDecoder', 'CompressionStream', 'DecompressionStream', 'ReadableStream', 'WritableStream', 'TransformStream', 'MessagePort', 'BroadcastChannel', 'DOMException', 'atob', 'btoa', 'crypto', 'structuredClone', 'WebAssembly']) if (globalThis[k] !== undefined) W[k] = globalThis[k];
  W.FileReader = class { readAsText() {} readAsDataURL() {} readAsArrayBuffer() {} };
  W.Notification = undefined;
  /* DOM のクラス */
  W.document = doc;
  W.Node = D.Node; W.Element = D.Element; W.HTMLElement = D.HTMLElement; W.Text = D.Text; W.Comment = D.Comment; W.DocumentFragment = D.DocumentFragment; W.Document = D.Document; W.EventTarget = D.EventTarget;
  for (const k of ['HTMLImageElement', 'HTMLCanvasElement', 'HTMLButtonElement', 'HTMLInputElement', 'HTMLDivElement', 'HTMLSpanElement', 'HTMLAudioElement', 'HTMLMediaElement', 'HTMLStyleElement', 'HTMLSelectElement', 'HTMLTextAreaElement', 'HTMLAnchorElement', 'SVGElement']) W[k] = D.HTMLElement;
  W.Event = D.Event; W.MouseEvent = D.MouseEvent; W.PointerEvent = D.MouseEvent; W.TouchEvent = D.MouseEvent; W.KeyboardEvent = D.KeyboardEvent; W.CustomEvent = D.CustomEvent; W.FocusEvent = D.Event; W.UIEvent = D.Event; W.WheelEvent = D.MouseEvent; W.ErrorEvent = D.Event; W.PromiseRejectionEvent = D.Event;
  W.MutationObserver = D.MutationObserver;
  W.NodeFilter = { SHOW_ALL: 0xFFFFFFFF, SHOW_ELEMENT: 1, SHOW_TEXT: 4, SHOW_COMMENT: 128, FILTER_ACCEPT: 1, FILTER_REJECT: 2, FILTER_SKIP: 3 };
  const ET = new D.EventTarget();
  W.addEventListener = (t, f, o) => ET.addEventListener.call(W, t, f, o);
  W.removeEventListener = (t, f, o) => ET.removeEventListener.call(W, t, f, o);
  W.dispatchEvent = ev => { ev.target = W; const L = W._ls && W._ls[ev.type]; if (typeof W['on' + ev.type] === 'function') { try { W['on' + ev.type](ev); } catch (e) { W.__hlErr(e); } } if (L) for (const l of L.slice()) { try { l.f.call(W, ev); } catch (e) { W.__hlErr(e); } } return !ev.defaultPrevented; };
  W.postMessage = () => {};
  /* アニメーション（本物の時間で終わる） */
  W.__realAnimate = function (kf, o) {
    const d = (typeof o === 'number' ? o : ((o && o.duration) || 0) + ((o && o.delay) || 0)) || 0; let res; const fin = new Promise(r => res = r); const el = this;
    const a = { onfinish: null, oncancel: null, playState: 'running', finished: fin, ready: Promise.resolve(), currentTime: 0, effect: { getComputedTiming: () => ({ progress: 0 }) }, cancel() { this.playState = 'idle'; realCT(t); }, finish() {}, play() {}, pause() {}, reverse() {}, addEventListener(n, f) { if (n === 'finish') this._f = f; }, removeEventListener() {}, commitStyles() {}, persist() {}, updatePlaybackRate() {} };
    const t = realST(() => { a.playState = 'finished'; try { a.onfinish && a.onfinish({}); } catch (e) { W.__hlErr(e); } try { a._f && a._f({}); } catch (e) {} res(a); }, d);
    try { const fill = o && typeof o === 'object' ? o.fill : null; const last = Array.isArray(kf) ? kf[kf.length - 1] : null; if (last && (fill === 'forwards' || fill === 'both')) for (const k in last) if (k !== 'offset' && k !== 'easing' && k !== 'composite') el.style[k] = last[k]; } catch (e) {}
    return a;
  };

  /* ---------- styleSheets ---------- */
  const sheetCache = new WeakMap();
  const selOk = s => { try { return !!D.parseSelList(s); } catch (e) { return false; } };
  let ssSig = null, ssOut = null; const linkSheet = new WeakMap();
  W.__styleSheets = () => {
    const con = []; for (const e of D.styleEls) if (e.isConnected && (e.localName === 'style' || /\bstylesheet\b/i.test(e.getAttribute('rel') || ''))) con.push(e);
    const sig = con; let same = ssSig && ssSig.length === con.length; if (same) for (let i = 0; i < con.length; i++) if (!ssSig.includes(con[i])) { same = false; break; }
    if (!same) {
      const out = [];
      const walk = n => { for (const c of n.childNodes) { if (c.nodeType !== 1) continue; if (c.localName === 'style' || c.localName === 'link') { if (con.includes(c)) out.push(c); } if (c.childNodes.length) walk(c); } };
      walk(doc); ssSig = con; ssOut = out;
    }
    return ssOut.map(c => c.localName === 'style' ? sheetOf(c) : (linkSheet.get(c) || (linkSheet.set(c, { ownerNode: c, href: c.getAttribute('href'), get cssRules() { const e = new Error("Failed to read the 'cssRules' property from 'CSSStyleSheet': Cannot access rules"); e.name = 'SecurityError'; throw e; } }), linkSheet.get(c))));
  };
  function sheetOf(el) { let c = sheetCache.get(el); const txt = el.textContent; if (!c || c.txt !== txt) { c = { txt, sheet: { ownerNode: el, href: null, cssRules: parseSheet(txt, selOk), media: { mediaText: '' } } }; sheetCache.set(el, c); } return c.sheet; }

  /* <script src> の読み込み（ファイルがあれば実行して load、なければ error） */
  W.__onScript = el => {
    const src = el.getAttribute('src'); if (!src || el._ran || !el.isConnected) return; el._ran = 1;
    const f = path.join(path.dirname(htmlFile), src.split('?')[0]);
    setTimeout(() => {
      let ok = false;
      if (!/^https?:/.test(src) && fs.existsSync(f)) { try { vm.runInContext(fs.readFileSync(f, 'utf8'), ctx, { filename: src }); ok = true; } catch (e) { W.__hlErr(e); } }
      D.dispatch(el, new D.Event(ok ? 'load' : 'error'));
    }, 0);
  };
  /* インラインのイベント属性（onclick="..."）を関数にする */
  W.__mkHandler = null;

  /* ---------- vm ---------- */
  const ctx = vm.createContext(W, { name: 'game' });
  vm.runInContext('globalThis.window=globalThis;globalThis.self=globalThis;globalThis.top=globalThis;globalThis.parent=globalThis;globalThis.globalThis=globalThis;', ctx);
  W.__mkHandler = vm.runInContext('(function(code){return new Function("event","with(document){with(this){"+code+"\\n}}")})', ctx);

  /* ---------- HTML ---------- */
  const html = fs.readFileSync(htmlFile, 'utf8');
  const si = html.indexOf('<script>'), se = html.indexOf('</script>', si);
  const pre = html.slice(0, si), mainJs = html.slice(si + 8, se), post = html.slice(se + 9);
  const htmlEl = doc.createElement('html'); htmlEl.setAttribute('lang', 'ja');
  const head = doc.createElement('head'), body = doc.createElement('body');
  doc.appendChild(htmlEl); htmlEl.appendChild(head); htmlEl.appendChild(body);
  const frag = D.parseFragment(pre.replace(/^\s*<!doctype[^>]*>/i, '').replace(/<\/?(html|head|body)[^>]*>/gi, ''), body);
  const HEADTAGS = new Set(['meta', 'title', 'link', 'script', 'style', 'base', 'noscript', 'template']);
  let inBody = false;
  for (const n of frag.childNodes.slice()) {
    if (!inBody && (n.nodeType === 3 && !n.data.trim())) { continue; }
    if (!inBody && n.nodeType === 1 && HEADTAGS.has(n.localName)) { head.appendChild(n); continue; }
    if (!inBody && n.nodeType === 8) { head.appendChild(n); continue; }
    inBody = true; body.appendChild(n);
  }
  const scriptEl = doc.createElement('script'); scriptEl.appendChild(doc.createTextNode(mainJs)); body.appendChild(scriptEl);
  if (opt.norp) W.__norp = 1;
  W.__readyState = 'loading';
  /* config.js */
  const cfg = path.join(path.dirname(htmlFile), 'config.js');
  if (fs.existsSync(cfg)) { try { vm.runInContext(fs.readFileSync(cfg, 'utf8'), ctx, { filename: 'config.js' }); } catch (e) { W.__hlErr(e); } }
  try { vm.runInContext(mainJs, ctx, { filename: 'index.html' }); } catch (e) { W.__hlErr(e); }
  if (post.trim()) { const f2 = D.parseFragment(post.replace(/<\/(body|html)>/gi, ''), body); body.appendChild(f2); }
  W.__readyState = 'interactive';
  D.dispatch(doc, new D.Event('DOMContentLoaded', { bubbles: true }));
  W.__readyState = 'complete';
  setTimeout(() => { W.dispatchEvent(new D.Event('load')); W.dispatchEvent(new D.Event('pageshow')); }, 0);
  const dispose = () => { for (const h of T.values()) { clearTimeout(h); clearInterval(h); } T.clear(); for (const p of ports) { try { p.onmessage = null; p.close(); } catch (e) {} } ports.length = 0; W.__disposed = 1; };
  return { W, D, doc, ctx, errs, dispose, run: code => vm.runInContext(code, ctx) };
}

// Limit retained DOM and VM state during long command-line simulations.
function batch(htmlFile, chars, n, seed, out, args) {
  const {spawnSync} = require('node:child_process');
  const dir = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'mf-sim-'));
  const file = path.join(dir, 'part.json');
  const result = {vt:0, ms:0, errs:[], res:[], bootMs:0, simMs:0, hlErrs:[], mem:null};
  try {
    for (let i=0; i<chars.length*n; i+=3) {
      const group = Array.from({length:Math.min(3,chars.length*n-i)}, (_,j)=>chars[(i+j)%chars.length]);
      const command = [__filename,htmlFile,'--chars',group.join(','),'--n','1','--out',file,
        ...args.filter(x=>x==='--all-cards'||x==='--all-acc'||x==='--all-slots'||x==='--norp')];
      if (seed!=null) command.push('--seed',String(seed));
      if (i) command.push('--carry',file);
      const child=spawnSync(process.execPath,command,{stdio:'inherit',timeout:600000});
      if (child.error || child.status!==0) throw child.error || Error('Simulation failed at '+i);
      const part=JSON.parse(fs.readFileSync(file,'utf8'));
      if(part.res.length!==group.length) throw Error('Incomplete simulation at '+i);
      for(const key of ['vt','ms','bootMs','simMs']) result[key]+=part[key];
      for(const key of ['res','errs','hlErrs']) result[key].push(...part[key]);
      result.mem=part.mem;
      if(seed!=null) seed=part.nextSeed;
    }
    if(out) fs.writeFileSync(out,JSON.stringify(result));
    console.log('Completed', result.res.length, 'runs, errors', result.errs.length+result.hlErrs.length);
  } finally { fs.rmSync(dir,{recursive:true,force:true}); }
}

async function main() {
  const a = process.argv.slice(2);
  const arg = (k, d) => { const i = a.indexOf('--' + k); return i >= 0 ? a[i + 1] : d; };
  const htmlFile = a[0];
  const chars = arg('chars', 'war').split(',');
  const n = +arg('n', 1);
  const seed = arg('seed', null);
  const out = arg('out', null);
  if(!Number.isSafeInteger(n)||n<1) throw Error('Invalid repeat count');
  if(chars.length*n>3) return batch(htmlFile,chars,n,seed,out,a);
  const carry=arg('carry',null);
  const mem=carry && JSON.parse(fs.readFileSync(carry,'utf8')).mem;
  const t0 = perf.now();
  const B = boot(htmlFile, { storage:mem?{hs_ai:mem}:{}, norp: a.includes('--norp') });
  const { W, run } = B;
  await new Promise((res, rej) => { const t = setInterval(() => { try { if (run("[...document.querySelectorAll('button')].some(x=>x.textContent.includes('冒険に出る'))")) { clearInterval(t); res(); } } catch (e) { } }, 20); setTimeout(() => { clearInterval(t); rej(new Error('title timeout')); }, 120000); });
  const tReady = perf.now();
  // Compare unlock pools without changing equipment or simulating a victory.
  if (a.includes('--all-cards')) {
    run(`SV.cd=Object.keys(CARDS).filter(k=>{
      const c=CARDS[k];
      return !c.nr&&!SPC[k]&&!c.sp&&!c.bsp&&c.t!=='evade'&&(c.tier||1)<99;
    })`);
  }
  if (a.includes('--all-acc')) run(`SV.ac=Object.keys(ACC)`);
  if (a.includes('--all-slots')) run(`SV.slr=1;SV.sln=1`); // 指輪②・首飾り②の枠も解放
  // 自動プレイの重みを変えて比べる：HLAI='{"zv":"f"}' node run.js ...
  run(HUMAN);
  if (process.env.HLAI) run(`Object.assign(AI.P,${process.env.HLAI})`);
  run(`document.querySelectorAll('#nmd').forEach(x=>x.remove());SV.ch=Object.keys(CH);` + (seed != null ? `Math.random=(()=>{let s=${+seed};window.__simSeed=()=>s;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}})();` : '') + `simStart(${JSON.stringify(chars)},${n})`);
  await new Promise(res => { const t = setInterval(() => { if (!run('FSIM.on')) { clearInterval(t); res(); } }, 50); });
  const tEnd = perf.now();
  const r = run("JSON.stringify({vt:FSIM.vt,ms:FSIM.doneAt-FSIM.t0,errs:FSIM.errs,res:FSIM.res.map(x=>({ch:x.ch,f:x.f,win:x.win,vsec:x.vsec,lv:x.h&&x.h.lv,gold:x.h&&x.h.gold,hp:x.h&&x.h.hp,deck:x.h&&x.h.deck&&x.h.deck.join(','),acc:x.h&&x.h.acc,sp:x.sp,plan:x.plan,kn:x.h&&x.h.kn,stuck:x.stuck,fsp:x.fsp,h:x.h&&{win:x.h.win,kn:x.h.kn,hf:x.h.f,spl:x.h.spl}}))})");
  const R = JSON.parse(r);
  R.bootMs = tReady - t0; R.simMs = tEnd - tReady; R.hlErrs = B.errs.slice(0, 20); R.mem = W.localStorage.getItem('hs_ai');
  if (carry || chars.length===3) R.nextSeed=run("window.__simSeed?.()");
  if (out) fs.writeFileSync(out, JSON.stringify(R));
  console.log('boot', Math.round(R.bootMs), 'ms sim', Math.round(R.simMs), 'ms  x', Math.round(R.vt / R.simMs), ' floors', R.res.map(x => x.ch + ':' + x.f).join(' '), ' fsimErrs', R.errs.length, ' hlErrs', B.errs.length);
  if (B.errs.length) console.log(B.errs.slice(0, 5).join('\n---\n'));
  if (R.errs.length) console.log(R.errs.slice(0, 5).join('\n---\n'));
  console.log('heapMB', Math.round(process.memoryUsage().heapUsed / 1e6));
  if (global.__QS) console.log(Object.entries(global.__QS).sort((a,b)=>b[1]-a[1]).slice(0,30));
  process.exit(0);
}
if (require.main === module) main().catch(e => { console.error(e); process.exit(1); });
module.exports = { boot, HUMAN };
