'use strict';
/* 高速テスト用の軽い DOM（ブラウザなしでゲームのコードをそのまま動かすための代用品）
   レイアウト・描画はしない。木構造・属性・style・class・セレクタ・イベント・MutationObserver だけ持つ */

const VOID = new Set(['area','base','br','col','embed','hr','img','input','link','meta','source','track','wbr','param','keygen']);
const RAW = new Set(['script','style','xmp','iframe','noembed','noframes','noscript']);
const RCDATA = new Set(['textarea','title']);
const P_CLOSERS = new Set(['address','article','aside','blockquote','details','dialog','div','dl','fieldset','figcaption','figure','footer','form','h1','h2','h3','h4','h5','h6','header','hgroup','hr','main','menu','nav','ol','p','pre','section','table','ul','summary']);
const ENT = {amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:' ',times:'×',divide:'÷',hellip:'…',mdash:'—',ndash:'–',laquo:'«',raquo:'»',copy:'©',reg:'®',middot:'·',bull:'•',larr:'←',rarr:'→',uarr:'↑',darr:'↓',harr:'↔',hearts:'♥',star:'☆',deg:'°',plusmn:'±',frac12:'½',yen:'¥',lsquo:'‘',rsquo:'’',ldquo:'“',rdquo:'”',ensp:' ',emsp:' ',thinsp:' ',zwj:'‍',zwnj:'‌',sect:'§',para:'¶',trade:'™',check:'✓',cross:'✗'};
function decodeEnt(s) {
  if (s.indexOf('&') < 0) return s;
  return s.replace(/&(#x[0-9a-fA-F]+|#[0-9]+|[a-zA-Z][a-zA-Z0-9]*);?/g, (m, e) => {
    if (e[0] === '#') { const n = e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10); try { return String.fromCodePoint(n); } catch (x) { return m; } }
    const v = ENT[e]; if (v === undefined) return m; return v;
  });
}
const camel = s => s.replace(/-([a-z])/g, (m, c) => c.toUpperCase());
const KB = new Map();
const kebab = s => { let r = KB.get(s); if (r === undefined) { r = s.startsWith('--') ? s : s.replace(/[A-Z]/g, c => '-' + c.toLowerCase()).replace(/^(webkit|moz|ms)-/, '-$1-'); KB.set(s, r); } return r; };

const QS = process.env.HL_QSTAT ? (global.__QS = {}) : null;
function makeDOM(win) {
  let mutQ = []; /* MutationObserver */
  const observers = [];
  function queueMut(rec) {
    for (const o of observers) {
      for (const [target, opt] of o._targets) {
        let n = rec.target, ok = false;
        if (n === target) ok = true; else if (opt.subtree) { for (let p = n.parentNode; p; p = p.parentNode) if (p === target) { ok = true; break; } }
        if (!ok) continue;
        if (rec.type === 'childList' && !opt.childList) continue;
        if (rec.type === 'attributes' && !(opt.attributes || opt.attributeFilter)) continue;
        if (rec.type === 'attributes' && opt.attributeFilter && !opt.attributeFilter.includes(rec.attributeName)) continue;
        if (rec.type === 'characterData' && !opt.characterData) continue;
        o._recs.push(rec);
        if (!o._sched) { o._sched = true; queueMicrotask(() => { o._sched = false; if (!o._recs.length) return; const r = o._recs; o._recs = []; try { o._cb(r, o); } catch (e) { win.__hlErr && win.__hlErr(e); } }); }
        break;
      }
    }
  }
  class MutationObserver {
    constructor(cb) { this._cb = cb; this._targets = new Map(); this._recs = []; this._sched = false; }
    observe(t, opt) { opt = Object.assign({}, opt || {}); if (opt.attributeFilter && opt.attributes === undefined) opt.attributes = true; this._targets.set(t, opt); if (!observers.includes(this)) observers.push(this); }
    disconnect() { this._targets.clear(); this._recs = []; const i = observers.indexOf(this); if (i >= 0) observers.splice(i, 1); }
    takeRecords() { const r = this._recs; this._recs = []; return r; }
  }
  const hasObs = () => observers.length > 0;
  const idIndex = new Map();
  const regId = (el, oldId, newId) => { if (oldId) { const S = idIndex.get(oldId); if (S) { S.delete(el); if (!S.size) idIndex.delete(oldId); } } if (newId) { let S = idIndex.get(newId); if (!S) idIndex.set(newId, S = new Set()); S.add(el); } };
  const styleEls = new Set();
  const clsIndex = new Map();
  const ocSet = new Set();
  let sweepN = 0;
  /* 外れた要素を索引から外す（つなぎ直されたら regTree で入れ直す）＝メモリが増え続けないように */
  function sweep() {
    for (const [k, S] of clsIndex) { for (const e of S) if (!e.isConnected) S.delete(e); if (!S.size) clsIndex.delete(k); }
    for (const [k, S] of idIndex) { for (const e of S) if (!e.isConnected) S.delete(e); if (!S.size) idIndex.delete(k); }
    for (const e of ocSet) if (!e.isConnected) ocSet.delete(e);
    for (const e of styleEls) if (!e.isConnected) styleEls.delete(e);
  }
  const clsOf = v => v ? v.trim().split(/[ \t\n\r\f]+/).filter(Boolean) : [];
  const regCls = (el, oldV, newV) => { if (oldV) for (const c of clsOf(oldV)) { const S = clsIndex.get(c); if (S) S.delete(el); } if (newV) for (const c of clsOf(newV)) { let S = clsIndex.get(c); if (!S) clsIndex.set(c, S = new Set()); S.add(el); } };
  const regTree = el => { const c = el._attrs.get('class'); if (c) regCls(el, null, c); if (el._attrs.has('onclick')) ocSet.add(el); const id = el._attrs.get('id'); if (id) regId(el, null, id); if (el.localName === 'style' || el.localName === 'link') styleEls.add(el); for (const k of el.childNodes) if (k.nodeType === 1) regTree(k); };

  class EventTarget {
    addEventListener(t, f, o) { if (!f) return; const cap = typeof o === 'boolean' ? o : !!(o && o.capture); const L = (this._ls || (this._ls = {}))[t] || (this._ls[t] = []); if (L.some(x => x.f === f && x.cap === cap)) return; L.push({ f, cap, once: !!(o && o.once) }); }
    removeEventListener(t, f, o) { const cap = typeof o === 'boolean' ? o : !!(o && o.capture); const L = this._ls && this._ls[t]; if (!L) return; const i = L.findIndex(x => x.f === f && x.cap === cap); if (i >= 0) L.splice(i, 1); }
    dispatchEvent(ev) { return dispatch(this, ev); }
  }
  class Event {
    constructor(type, o) { o = o || {}; this.type = type; this.bubbles = !!o.bubbles; this.cancelable = !!o.cancelable; this.defaultPrevented = false; this.target = null; this.currentTarget = null; this._stop = false; this._stopI = false; this.timeStamp = win.performance.now(); this.isTrusted = false; this.detail = o.detail; Object.assign(this, o); }
    preventDefault() { if (this.cancelable) this.defaultPrevented = true; }
    stopPropagation() { this._stop = true; }
    stopImmediatePropagation() { this._stop = true; this._stopI = true; }
    composedPath() { return this._path || []; }
  }
  function invoke(node, ev, capPhase, atTarget) {
    const L = node._ls && node._ls[ev.type];
    ev.currentTarget = node;
    /* インラインのハンドラ（onclick 属性 / .onclick プロパティ）は登録順の最初として扱う */
    if (!capPhase || atTarget) {
      const h = node['_on' + ev.type] !== undefined ? node['_on' + ev.type] : (node.nodeType === 1 ? inlineHandler(node, ev.type) : null);
      if (typeof h === 'function' && !(atTarget && capPhase)) {
        let r; try { r = h.call(node, ev); } catch (e) { reportErr(e); }
        if (r === false) ev.preventDefault();
        if (ev._stopI) return;
      }
    }
    if (!L) return;
    for (const l of L.slice()) {
      if (atTarget ? false : (l.cap !== capPhase)) continue;
      if (l.once) node.removeEventListener(ev.type, l.f, l.cap);
      try { if (typeof l.f === 'function') l.f.call(node, ev); else if (l.f && l.f.handleEvent) l.f.handleEvent(ev); } catch (e) { reportErr(e); }
      if (ev._stopI) return;
    }
  }
  function dispatch(target, ev) {
    ev.target = target;
    const path = [];
    for (let n = target.parentNode; n; n = n.parentNode) path.push(n);
    if (target.nodeType && (target === doc || path.includes(doc))) path.push(win);
    ev._path = [target, ...path];
    for (let i = path.length - 1; i >= 0 && !ev._stop; i--) invoke(path[i], ev, true, false);
    if (!ev._stop) {
      /* ターゲット：キャプチャ→バブル の順に全部 */
      const L = target._ls && target._ls[ev.type];
      ev.currentTarget = target;
      if (L) for (const l of L.slice()) { if (!l.cap) continue; if (l.once) target.removeEventListener(ev.type, l.f, true); try { typeof l.f === 'function' ? l.f.call(target, ev) : l.f.handleEvent(ev); } catch (e) { reportErr(e); } if (ev._stopI) break; }
      if (!ev._stopI) {
        const h = target['_on' + ev.type] !== undefined ? target['_on' + ev.type] : (target.nodeType === 1 ? inlineHandler(target, ev.type) : null);
        if (typeof h === 'function') { let r; try { r = h.call(target, ev); } catch (e) { reportErr(e); } if (r === false) ev.preventDefault(); }
        if (!ev._stopI && L) for (const l of L.slice()) { if (l.cap) continue; if (l.once) target.removeEventListener(ev.type, l.f, false); try { typeof l.f === 'function' ? l.f.call(target, ev) : l.f.handleEvent(ev); } catch (e) { reportErr(e); } if (ev._stopI) break; }
      }
    }
    if (ev.bubbles) for (let i = 0; i < path.length && !ev._stop; i++) invoke(path[i], ev, false, false);
    ev.currentTarget = null;
    return !ev.defaultPrevented;
  }
  function reportErr(e) { try { win.__hlErr && win.__hlErr(e); } catch (x) {} try { const L = win._ls && win._ls.error; if (L) for (const l of L) l.f.call(win, { error: e, message: String(e && e.message || e) }); } catch (x) {} }
  const handlerCache = new Map();
  function inlineHandler(el, type) {
    const code = el._attrs.get('on' + type);
    if (code == null) return null;
    let f = handlerCache.get(code);
    if (!f) {
      try { f = win.__mkHandler(code); } catch (e) { reportErr(e); f = () => {}; }
      handlerCache.set(code, f);
    }
    return f;
  }

  class Node extends EventTarget {
    constructor() { super(); this.parentNode = null; this.childNodes = []; }
    get ownerDocument() { return doc; }
    get firstChild() { return this.childNodes[0] || null; }
    get lastChild() { return this.childNodes[this.childNodes.length - 1] || null; }
    get parentElement() { const p = this.parentNode; return p && p.nodeType === 1 ? p : null; }
    get nextSibling() { const p = this.parentNode; if (!p) return null; const i = p.childNodes.indexOf(this); return p.childNodes[i + 1] || null; }
    get previousSibling() { const p = this.parentNode; if (!p) return null; const i = p.childNodes.indexOf(this); return i > 0 ? p.childNodes[i - 1] : null; }
    get isConnected() { let n = this; while (n.parentNode) n = n.parentNode; return n === doc; }
    hasChildNodes() { return this.childNodes.length > 0; }
    contains(o) { for (let n = o; n; n = n.parentNode) if (n === this) return true; return false; }
    getRootNode() { let n = this; while (n.parentNode) n = n.parentNode; return n; }
    appendChild(c) { return this.insertBefore(c, null); }
    insertBefore(c, ref) {
      if (c.nodeType === 11) { const kids = c.childNodes.slice(); for (const k of kids) this.insertBefore(k, ref); return c; }
      if (c.parentNode) c.parentNode._rm(c);
      let i = ref ? this.childNodes.indexOf(ref) : -1; if (i < 0) i = this.childNodes.length;
      this.childNodes.splice(i, 0, c); c.parentNode = this;
      if (c.nodeType === 1 && c.childNodes.length + 1 && this.isConnected) regTree(c);
      if (c.nodeType === 1 && c.localName === 'script' && win.__onScript) win.__onScript(c);
      if (hasObs()) queueMut({ type: 'childList', target: this, addedNodes: [c], removedNodes: [], previousSibling: this.childNodes[i - 1] || null, nextSibling: this.childNodes[i + 1] || null });
      doc._dirty();
      return c;
    }
    _rm(c, silent) { const i = this.childNodes.indexOf(c); if (i < 0) return; this.childNodes.splice(i, 1); c.parentNode = null; if (!silent && hasObs()) queueMut({ type: 'childList', target: this, addedNodes: [], removedNodes: [c], previousSibling: this.childNodes[i - 1] || null, nextSibling: this.childNodes[i] || null }); doc._dirty(); }
    removeChild(c) { this._rm(c); return c; }
    replaceChild(n, o) { this.insertBefore(n, o); this._rm(o); return o; }
    remove() { if (this.parentNode) this.parentNode._rm(this); }
    before(...ns) { const p = this.parentNode; if (!p) return; for (const n of ns) p.insertBefore(typeof n === 'string' ? doc.createTextNode(n) : n, this); }
    after(...ns) { const p = this.parentNode; if (!p) return; let ref = this.nextSibling; for (const n of ns) p.insertBefore(typeof n === 'string' ? doc.createTextNode(n) : n, ref); }
    replaceWith(...ns) { const p = this.parentNode; if (!p) return; this.before(...ns); this.remove(); }
    append(...ns) { for (const n of ns) this.appendChild(typeof n === 'string' ? doc.createTextNode(n) : n); }
    prepend(...ns) { const f = this.firstChild; for (const n of ns) this.insertBefore(typeof n === 'string' ? doc.createTextNode(n) : n, f); }
    replaceChildren(...ns) { this._clear(); this.append(...ns); }
    _clear() { const old = this.childNodes; if (!old.length) return; this.childNodes = []; for (const c of old) c.parentNode = null; if (hasObs()) queueMut({ type: 'childList', target: this, addedNodes: [], removedNodes: old, previousSibling: null, nextSibling: null }); doc._dirty(); }
    get textContent() { if (this.nodeType === 3 || this.nodeType === 8) return this.data; let s = ''; const w = n => { for (const c of n.childNodes) { if (c.nodeType === 3) s += c.data; else if (c.nodeType === 1 || c.nodeType === 11) w(c); } }; w(this); return s; }
    set textContent(v) { if (this.nodeType === 3 || this.nodeType === 8) { this.data = String(v); return; } this._clear(); v = v == null ? '' : String(v); if (v !== '') this.appendChild(doc.createTextNode(v)); }
    get children() { return this.childNodes.filter(c => c.nodeType === 1); }
    get childElementCount() { return this.children.length; }
    get firstElementChild() { return this.childNodes.find(c => c.nodeType === 1) || null; }
    get lastElementChild() { for (let i = this.childNodes.length - 1; i >= 0; i--) if (this.childNodes[i].nodeType === 1) return this.childNodes[i]; return null; }
    get nextElementSibling() { const p = this.parentNode; if (!p) return null; const a = p.childNodes; for (let i = a.indexOf(this) + 1; i < a.length; i++) if (a[i].nodeType === 1) return a[i]; return null; }
    get previousElementSibling() { const p = this.parentNode; if (!p) return null; const a = p.childNodes; for (let i = a.indexOf(this) - 1; i >= 0; i--) if (a[i].nodeType === 1) return a[i]; return null; }
    querySelector(s) { if (QS) { QS[s] = (QS[s] || 0) + 1; } const m = compile(s); if (m.id !== undefined && this === doc) return doc.getElementById(m.id); const C = qcGet(this, s, m); if (C && C.one !== undefined) { if (QS) QS['#hit1'] = (QS['#hit1'] || 0) + 1; return C.one; } if (m.ck && this === doc) { const cand = clsCands(m.ck, m); if (cand.length <= 1) { const r1 = cand[0] || null; if (C) C.one = r1; return r1; } } let r = null; walkEl(this, e => { if (m(e, this)) { r = e; return true; } }); if (C) C.one = r; return r; }
    querySelectorAll(s) { if (QS) { QS['ALL ' + s] = (QS['ALL ' + s] || 0) + 1; } const m = compile(s); const C = qcGet(this, s, m); if (C && C.all) { if (QS) QS['#hitA'] = (QS['#hitA'] || 0) + 1; return nodeList(C.all.slice()); } if (m.ck && this === doc) { const cand = clsCands(m.ck, m); if (cand.length <= 1) { if (C) C.all = cand.slice(); return nodeList(cand); } } if (m.oc && this === doc) { const r0 = ocAll(); if (C) C.all = r0.slice(); return nodeList(r0); } const r = []; walkEl(this, e => { if (m(e, this)) r.push(e); }); if (C) C.all = r.slice(); return nodeList(r); }
    getElementsByTagName(t) { t = t.toLowerCase(); const r = []; walkEl(this, e => { if (t === '*' || e.localName === t) r.push(e); }); return nodeList(r); }
    getElementsByClassName(c) { const cs = c.trim().split(/\s+/); const r = []; walkEl(this, e => { if (cs.every(x => e._cls().includes(x))) r.push(e); }); return nodeList(r); }
    cloneNode(deep) { const n = this._clone(); if (deep) for (const c of this.childNodes) n.appendChild(c.cloneNode(true)); return n; }
    normalize() {}
    get nodeValue() { return this.nodeType === 3 || this.nodeType === 8 ? this.data : null; }
    set nodeValue(v) { if (this.nodeType === 3 || this.nodeType === 8) this.data = String(v); }
  }
  /* 同じ DOM の状態での同じ検索は使い回す（DOM が変わるたびに捨てる） */
  const qc = new WeakMap(); let qcVer = -1;
  function qcGet(root, s, m) {
    if (m.dyn) return null;
    const v = m.sty ? doc._ver * 1e6 + doc._sver : doc._ver;
    let M = qc.get(root); if (!M) { M = new Map(); qc.set(root, M); }
    let e = M.get(s); if (!e || e.v !== v) { e = { v }; M.set(s, e); }
    return e;
  }
  function clsCands(k, m) { const S = clsIndex.get(k); const out = []; if (!S) return out; for (const e of S) { if (!e.isConnected) { S.delete(e); continue; } if (m(e, doc)) out.push(e); } return out; }
  let ordVer = -1, ord = null;
  function ocAll() {
    const L = []; for (const e of ocSet) { if (!e._attrs.has('onclick')) { ocSet.delete(e); continue; } if (!e.isConnected) { ocSet.delete(e); continue; } L.push(e); }
    if (L.length > 1) { if (ordVer !== doc._ver) { ord = new Map(); let k = 0; walkEl(doc, e => { if (e._attrs.has('onclick')) ord.set(e, k++); }); ordVer = doc._ver; } L.sort((a, b) => ord.get(a) - ord.get(b)); }
    return L;
  }
  function nodeList(a) { a.item = i => a[i] || null; return a; }
  function walkEl(root, f) { if (QS) { QS['#walk'] = (QS['#walk'] || 0) + 1; } const st = []; for (let i = root.childNodes.length - 1; i >= 0; i--) st.push(root.childNodes[i]); while (st.length) { const n = st.pop(); if (QS) QS['#visit'] = (QS['#visit'] || 0) + 1; if (n.nodeType !== 1) continue; if (f(n)) return true; const c = n.childNodes; for (let i = c.length - 1; i >= 0; i--) st.push(c[i]); } return false; }

  class CharacterData extends Node {
    constructor(d) { super(); this._d = String(d); }
    get data() { return this._d; }
    set data(v) { v = String(v); if (v === this._d) return; const old = this._d; this._d = v; if (hasObs()) queueMut({ type: 'characterData', target: this, oldValue: old }); }
    get length() { return this._d.length; }
  }
  class Text extends CharacterData { get nodeType() { return 3; } get nodeName() { return '#text'; } get wholeText() { return this._d; } _clone() { return new Text(this._d); } splitText(o) { const t = new Text(this._d.slice(o)); this.data = this._d.slice(0, o); this.after(t); return t; } }
  class Comment extends CharacterData { get nodeType() { return 8; } get nodeName() { return '#comment'; } _clone() { return new Comment(this._d); } }
  class DocumentFragment extends Node { get nodeType() { return 11; } get nodeName() { return '#document-fragment'; } _clone() { return new DocumentFragment(); } getElementById(id) { let r = null; walkEl(this, e => { if (e._attrs.get('id') === id) { r = e; return true; } }); return r; } }

  /* style（インラインスタイル） */
  function parseDecl(text) { const m = new Map(); if (!text) return m; for (const part of splitDecl(text)) { const i = part.indexOf(':'); if (i < 0) continue; let k = part.slice(0, i).trim(); let v = part.slice(i + 1).trim(); if (!k) continue; let imp = ''; const mm = v.match(/\s*!\s*important\s*$/i); if (mm) { imp = 'important'; v = v.slice(0, mm.index).trim(); } if (!k.startsWith('--')) k = k.toLowerCase(); if (v === '') continue; m.set(k, [v, imp]); } return m; }
  function splitDecl(t) { const r = []; let d = 0, q = null, s = 0; for (let i = 0; i < t.length; i++) { const c = t[i]; if (q) { if (c === q && t[i - 1] !== '\\') q = null; continue; } if (c === '"' || c === "'") q = c; else if (c === '(') d++; else if (c === ')') d--; else if (c === ';' && d <= 0) { r.push(t.slice(s, i)); s = i + 1; } } r.push(t.slice(s)); return r; }
  function normVal(k, v) {
    v = String(v).trim();
    if (k === 'opacity') { const n = parseFloat(v); if (/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?%?$/i.test(v)) return String(v.endsWith('%') ? Math.max(0, Math.min(1, n / 100)) : Math.max(0, Math.min(1, n))).replace(/^0\./, '0.'); return null; }
    return v;
  }
  function makeStyle(el) {
    const S = {
      _m: null,
      get _map() { if (!S._m) S._m = parseDecl(el._attrs.get('style')); return S._m; },
      _sync() { const t = [...S._map].map(([k, [v, i]]) => k + ': ' + v + (i ? ' !important' : '') + ';').join(' '); el._setAttrRaw('style', t, true); },
      getPropertyValue(k) { const e = S._map.get(k.startsWith('--') ? k : k.toLowerCase()); return e ? e[0] : ''; },
      getPropertyPriority(k) { const e = S._map.get(k); return e ? e[1] : ''; },
      setProperty(k, v, p) { if (!k.startsWith('--')) k = k.toLowerCase(); if (v == null || v === '') { S.removeProperty(k); return; } const nv = normVal(k, v); if (nv == null) return; S._map.set(k, [nv, p ? 'important' : '']); S._sync(); },
      removeProperty(k) { if (!k.startsWith('--')) k = k.toLowerCase(); const e = S._map.get(k); if (!e) return ''; S._map.delete(k); S._sync(); return e[0]; },
      get cssText() { return [...S._map].map(([k, [v, i]]) => k + ': ' + v + (i ? ' !important' : '') + ';').join(' '); },
      set cssText(t) { S._m = parseDecl(String(t)); S._sync(); },
      get length() { return S._map.size; },
      item(i) { return [...S._map.keys()][i] || ''; },
    };
    return new Proxy(S, {
      get(t, k) { if (typeof k !== 'string' || k in S) return S[k]; if (/^\d+$/.test(k)) return S.item(+k); return S.getPropertyValue(kebab(k)); },
      set(t, k, v) { if (k in S) { S[k] = v; return true; } if (typeof k !== 'string') return true; const kk = kebab(k); if (v == null || v === '') S.removeProperty(kk); else S.setProperty(kk, String(v), S.getPropertyPriority(kk) ? '' : ''); return true; },
      has(t, k) { return true; },
    });
  }

  class DOMTokenList {
    constructor(el) { this._el = el; }
    _get() { return this._el._cls(); }
    _set(a) { this._el.setAttribute('class', a.join(' ')); }
    get length() { return this._get().length; }
    get value() { return this._el.getAttribute('class') || ''; }
    item(i) { return this._get()[i] || null; }
    contains(c) { return this._get().includes(c); }
    add(...cs) { const a = this._get().slice(); let ch = false; for (const c of cs) if (!a.includes(c)) { a.push(c); ch = true; } if (ch || this._el._attrs.get('class') !== a.join(' ')) this._set(a); }
    remove(...cs) { const a = this._get(); const b = a.filter(c => !cs.includes(c)); if (b.length !== a.length || this._el._attrs.has('class')) { if (b.length !== a.length || this._el._attrs.get('class') !== b.join(' ')) this._set(b); } }
    toggle(c, f) { const has = this.contains(c); if (f === undefined) f = !has; if (f && !has) this.add(c); else if (!f && has) this.remove(c); return f; }
    replace(a, b) { const l = this._get(); const i = l.indexOf(a); if (i < 0) return false; const r = l.slice(); r[i] = b; this._set([...new Set(r)]); return true; }
    forEach(f) { this._get().forEach(f); }
    [Symbol.iterator]() { return this._get()[Symbol.iterator](); }
    toString() { return this.value; }
  }

  class Element extends Node {
    constructor(name, ns) { super(); this.localName = name; this._ns = ns || 'html'; this._attrs = new Map(); this._style = null; this._clsC = null; this._clsS = null; }
    get nodeType() { return 1; }
    get tagName() { return this._ns === 'html' ? this.localName.toUpperCase() : this.localName; }
    get nodeName() { return this.tagName; }
    get namespaceURI() { return this._ns === 'svg' ? 'http://www.w3.org/2000/svg' : 'http://www.w3.org/1999/xhtml'; }
    _cls() { const c = this._attrs.get('class'); if (c === this._clsS) return this._clsC; this._clsS = c; this._clsC = c ? c.trim().split(/[ \t\n\r\f]+/).filter(Boolean) : []; return this._clsC; }
    getAttribute(n) { n = this._ns === 'html' ? String(n).toLowerCase() : String(n); if (n === 'style' && this._style && this._style._m) { /* 同期済み */ } const v = this._attrs.get(n); return v === undefined ? null : v; }
    hasAttribute(n) { return this._attrs.has(this._ns === 'html' ? String(n).toLowerCase() : String(n)); }
    getAttributeNames() { return [...this._attrs.keys()]; }
    get attributes() { const a = [...this._attrs].map(([name, value]) => ({ name, value, nodeName: name, nodeValue: value })); a.getNamedItem = n => a.find(x => x.name === n) || null; return a; }
    setAttribute(n, v) { n = this._ns === 'html' ? String(n).toLowerCase() : String(n); v = String(v); this._setAttrRaw(n, v); }
    _setAttrRaw(n, v, fromStyle) {
      const old = this._attrs.get(n);
      this._attrs.set(n, v);
      if (n === 'style' && !fromStyle && this._style) this._style._m = null;
      if (n === 'id') regId(this, old, v); else if (n === 'class') regCls(this, old, v); else if (n === 'onclick') ocSet.add(this);
      if (n === 'style') doc._sver++; else doc._dirty();
      if (hasObs()) queueMut({ type: 'attributes', target: this, attributeName: n, oldValue: old === undefined ? null : old });
    }
    removeAttribute(n) { n = this._ns === 'html' ? String(n).toLowerCase() : String(n); if (!this._attrs.has(n)) return; const old = this._attrs.get(n); this._attrs.delete(n); if (n === 'id') regId(this, old, null); else if (n === 'class') regCls(this, old, null); if (n === 'style' && this._style) this._style._m = null; if (n === 'style') doc._sver++; else doc._dirty(); if (hasObs()) queueMut({ type: 'attributes', target: this, attributeName: n, oldValue: old }); }
    toggleAttribute(n, f) { const h = this.hasAttribute(n); if (f === undefined) f = !h; if (f && !h) this.setAttribute(n, ''); else if (!f && h) this.removeAttribute(n); return f; }
    get id() { return this._attrs.get('id') || ''; } set id(v) { this.setAttribute('id', v); }
    get className() { return this._attrs.get('class') || ''; } set className(v) { this.setAttribute('class', v); }
    get classList() { return this._cl || (this._cl = new DOMTokenList(this)); }
    get style() { return this._style || (this._style = makeStyle(this)); }
    set style(v) { this.style.cssText = v; }
    get dataset() {
      if (this._ds) return this._ds; const el = this;
      return this._ds = new Proxy({}, {
        get(t, k) { if (typeof k !== 'string') return undefined; const v = el.getAttribute('data-' + kebab(k)); return v === null ? undefined : v; },
        set(t, k, v) { el.setAttribute('data-' + kebab(k), v); return true; },
        deleteProperty(t, k) { el.removeAttribute('data-' + kebab(k)); return true; },
        has(t, k) { return el.hasAttribute('data-' + kebab(k)); },
        ownKeys() { return [...el._attrs.keys()].filter(a => a.startsWith('data-')).map(a => camel(a.slice(5))); },
        getOwnPropertyDescriptor(t, k) { const v = el.getAttribute('data-' + kebab(k)); return v === null ? undefined : { value: v, enumerable: true, configurable: true, writable: true }; },
      });
    }
    get hidden() { return this._attrs.has('hidden'); } set hidden(v) { this.toggleAttribute('hidden', !!v); }
    get title() { return this._attrs.get('title') || ''; } set title(v) { this.setAttribute('title', v); }
    get src() { return this._attrs.get('src') || ''; } set src(v) { this.setAttribute('src', v); if (this._onSrc) this._onSrc(); }
    get currentSrc() { return this.src; }
    get href() { return this._attrs.get('href') || ''; } set href(v) { this.setAttribute('href', v); }
    get alt() { return this._attrs.get('alt') || ''; } set alt(v) { this.setAttribute('alt', v); }
    get name() { return this._attrs.get('name') || ''; } set name(v) { this.setAttribute('name', v); }
    get type() { const t = this._attrs.get('type'); if (this.localName === 'button') return t || 'submit'; if (this.localName === 'input') return (t || 'text').toLowerCase(); return t || ''; } set type(v) { this.setAttribute('type', v); }
    get disabled() { return ['button','input','select','textarea','option','fieldset'].includes(this.localName) ? this._attrs.has('disabled') : undefined; }
    set disabled(v) { this.toggleAttribute('disabled', !!v); }
    get checked() { return this._chk !== undefined ? this._chk : this._attrs.has('checked'); } set checked(v) { this._chk = !!v; doc._dirty(); }
    get selected() { return this._sel !== undefined ? this._sel : this._attrs.has('selected'); } set selected(v) { this._sel = !!v; doc._dirty(); }
    get value() {
      if (this._val !== undefined) return this._val;
      if (this.localName === 'select') { const o = this.querySelectorAll('option'); const s = o.find(x => x.selected) || o[0]; return s ? s.value : ''; }
      if (this.localName === 'option') { const v = this._attrs.get('value'); return v != null ? v : this.textContent.trim(); }
      if (this.localName === 'textarea') return this.textContent;
      if (this.localName === 'input' && this.type === 'range') { const v = this._attrs.get('value'); return v != null ? v : '50'; }
      return this._attrs.get('value') || (this.localName === 'input' && (this.type === 'checkbox' || this.type === 'radio') ? 'on' : '');
    }
    set value(v) { if (this.localName === 'select') { this.querySelectorAll('option').forEach(o => { o._sel = o.value === String(v); }); return; } this._val = String(v); }
    get selectedIndex() { const o = this.querySelectorAll('option'); const i = o.findIndex(x => x.selected); return i < 0 ? (o.length ? 0 : -1) : i; }
    set selectedIndex(i) { this.querySelectorAll('option').forEach((o, j) => { o._sel = j === i; }); }
    get options() { return this.querySelectorAll('option'); }
    get files() { return []; }
    get tabIndex() { return +(this._attrs.get('tabindex') || -1); } set tabIndex(v) { this.setAttribute('tabindex', v); }
    get placeholder() { return this._attrs.get('placeholder') || ''; } set placeholder(v) { this.setAttribute('placeholder', v); }
    get htmlFor() { return this._attrs.get('for') || ''; }
    get lang() { return this._attrs.get('lang') || ''; }
    get dir() { return this._attrs.get('dir') || ''; }
    get draggable() { return this._attrs.get('draggable') === 'true'; } set draggable(v) { this.setAttribute('draggable', String(!!v)); }
    get contentEditable() { return this._attrs.get('contenteditable') || 'inherit'; }
    get isContentEditable() { return false; }
    get innerText() { return this.textContent; } set innerText(v) { this.textContent = v; }
    get outerText() { return this.textContent; }
    get innerHTML() { return serializeChildren(this); }
    set innerHTML(h) { this._clear(); const f = parseFragment(String(h == null ? '' : h), this); const kids = f.childNodes.slice(); f.childNodes = []; for (const k of kids) { k.parentNode = this; this.childNodes.push(k); } if (kids.length && hasObs()) queueMut({ type: 'childList', target: this, addedNodes: kids, removedNodes: [], previousSibling: null, nextSibling: null }); doc._dirty(); }
    get outerHTML() { return serialize(this); }
    set outerHTML(h) { const p = this.parentNode; if (!p) return; const f = parseFragment(String(h), p); p.insertBefore(f, this); this.remove(); }
    insertAdjacentHTML(pos, h) { const f = parseFragment(String(h), this); this._insAdj(pos, f); }
    insertAdjacentElement(pos, e) { this._insAdj(pos, e); return e; }
    insertAdjacentText(pos, t) { this._insAdj(pos, doc.createTextNode(t)); }
    _insAdj(pos, n) { pos = pos.toLowerCase(); if (pos === 'beforebegin') this.parentNode && this.parentNode.insertBefore(n, this); else if (pos === 'afterbegin') this.insertBefore(n, this.firstChild); else if (pos === 'beforeend') this.appendChild(n); else if (pos === 'afterend') this.parentNode && this.parentNode.insertBefore(n, this.nextSibling); }
    matches(s) {
      const m = compile(s);
      if (s.length < 120 || m.dyn) return m(this, null);
      const v = m.sty ? doc._ver * 1e6 + doc._sver : doc._ver;
      let C = this._mc; if (!C || C.v !== v) { C = this._mc = { v, m: new Map() }; }
      let r = C.m.get(s); if (r === undefined) { r = m(this, null); C.m.set(s, r); }
      return r;
    }
    webkitMatchesSelector(s) { return this.matches(s); }
    closest(s) { const m = compile(s); for (let n = this; n && n.nodeType === 1; n = n.parentNode) if (m(n, null)) return n; return null; }
    getElementById(id) { let r = null; walkEl(this, e => { if (e._attrs.get('id') === id) { r = e; return true; } }); return r; }
    _clone() { const e = doc.createElementNS(this._ns === 'svg' ? 'http://www.w3.org/2000/svg' : null, this.localName); for (const [k, v] of this._attrs) e._attrs.set(k, v); if (e._attrs.has('id')) regId(e, null, e._attrs.get('id')); if (e._attrs.has('class')) regCls(e, null, e._attrs.get('class')); if (e._attrs.has('onclick')) ocSet.add(e); return e; }
    click() { if (this.disabled) return; const ev = new MouseEvent('click', { bubbles: true, cancelable: true }); dispatch(this, ev); }
    focus() { doc._active = this; }
    blur() { if (doc._active === this) doc._active = null; }
    select() {}
    scrollIntoView() {}
    scrollTo() {} scrollBy() {}
    get scrollTop() { return this._st || 0; } set scrollTop(v) { this._st = 0; }
    get scrollLeft() { return this._sl || 0; } set scrollLeft(v) { this._sl = 0; }
    get scrollHeight() { return 0; } get scrollWidth() { return 0; }
    get offsetWidth() { return 0; } get offsetHeight() { return 0; } get offsetLeft() { return 0; } get offsetTop() { return 0; } get offsetParent() { return null; }
    get clientWidth() { return 0; } get clientHeight() { return 0; } get clientLeft() { return 0; } get clientTop() { return 0; }
    get naturalWidth() { return 0; } get naturalHeight() { return 0; } get complete() { return true; } get width() { return +(this._attrs.get('width') || 0); } set width(v) { this.setAttribute('width', v); } get height() { return +(this._attrs.get('height') || 0); } set height(v) { this.setAttribute('height', v); }
    getBoundingClientRect() { return { x: 0, y: 0, left: 0, top: 0, width: 0, height: 0, right: 0, bottom: 0, toJSON() { return this; } }; }
    getClientRects() { return []; }
    checkVisibility() { return false; }
    animate(kf, o) { return win.__realAnimate.call(this, kf, o); }
    getAnimations() { return []; }
    setPointerCapture() {} releasePointerCapture() {} hasPointerCapture() { return false; }
    attachShadow() { throw new Error('no shadow'); }
    getContext() { return win.__ctx2d(); }
    toDataURL() { return 'data:,'; } toBlob(cb) { setTimeout(() => cb(null), 0); }
    decode() { return Promise.resolve(); }
    play() { return Promise.resolve(); } pause() {} load() {}
    showModal() {} show() {} close() {}
    requestFullscreen() { return Promise.reject(new Error('no')); }
  }
  /* onXXX プロパティ */
  for (const t of ['click','load','error','input','change','pointerdown','pointerup','pointermove','pointerenter','pointerleave','pointercancel','mousedown','mouseup','mousemove','mouseenter','mouseleave','mouseover','mouseout','touchstart','touchend','touchmove','touchcancel','keydown','keyup','keypress','submit','scroll','wheel','focus','blur','animationend','transitionend','contextmenu','dblclick','message','resize','toggle','ended','canplay','loadeddata','play','pause'])
    for (const C of [Element]) Object.defineProperty(C.prototype, 'on' + t, { get() { return this['_on' + t] !== undefined ? this['_on' + t] : (this._attrs.has('on' + t) ? inlineHandler(this, t) : null); }, set(v) { this['_on' + t] = v; if (t === 'load' || t === 'error') this._loadCb && this._loadCb(); }, configurable: true });

  class HTMLElement extends Element {}
  class Document extends Node {
    constructor() { super(); this._active = null; this._ver = 0; this._sver = 0; }
    get nodeType() { return 9; } get nodeName() { return '#document'; }
    _dirty() { this._ver++; if (++sweepN > 20000) { sweepN = 0; sweep(); } }
    get documentElement() { return this.childNodes.find(c => c.nodeType === 1) || null; }
    get head() { const h = this.documentElement; return h && h.childNodes.find(c => c.localName === 'head') || null; }
    get body() { const h = this.documentElement; return h && h.childNodes.find(c => c.localName === 'body') || null; }
    get activeElement() { return this._active && this._active.isConnected ? this._active : this.body; }
    createElement(n) { return createEl(String(n).toLowerCase(), 'html'); }
    createElementNS(ns, n) { return createEl(ns === 'http://www.w3.org/2000/svg' ? n : String(n).toLowerCase(), ns === 'http://www.w3.org/2000/svg' ? 'svg' : 'html'); }
    createTextNode(t) { return new Text(t); }
    createComment(t) { return new Comment(t); }
    createDocumentFragment() { return new DocumentFragment(); }
    createRange() { return { selectNodeContents() {}, selectNode() {}, setStart() {}, setEnd() {}, collapse() {}, getBoundingClientRect() { return { x: 0, y: 0, left: 0, top: 0, width: 0, height: 0, right: 0, bottom: 0 }; }, getClientRects() { return []; }, createContextualFragment(h) { return parseFragment(h, doc.body); }, cloneContents() { return new DocumentFragment(); }, toString() { return ''; } }; }
    createEvent() { return new Event(''); }
    createTreeWalker(root, what, filter) {
      what = what == null ? 0xFFFFFFFF : what; const acc = n => { const bit = n.nodeType === 1 ? 1 : n.nodeType === 3 ? 4 : n.nodeType === 8 ? 128 : 0; if (!(what & bit)) return 3; if (!filter) return 1; const f = typeof filter === 'function' ? filter : filter.acceptNode; return f.call(filter, n); };
      const L = []; const w = n => { for (const c of n.childNodes) { const r = acc(c); if (r === 1) L.push(c); if (r !== 2) w(c); } }; w(root);
      let i = -1; return { root, currentNode: root, nextNode() { if (i + 1 >= L.length) return null; this.currentNode = L[++i]; return this.currentNode; }, previousNode() { if (i <= 0) return null; this.currentNode = L[--i]; return this.currentNode; } };
    }
    getElementById(id) {
      const S = idIndex.get(String(id)); if (!S) return null;
      let hit = null, cnt = 0; for (const e of S) { if (e.isConnected) { hit = e; cnt++; if (cnt > 1) break; } }
      if (cnt <= 1) return hit;
      let r = null; walkEl(this, e => { if (e._attrs.get('id') === id) { r = e; return true; } }); return r;
    }
    get styleSheets() { return win.__styleSheets(); }
    get readyState() { return win.__readyState || 'complete'; }
    get hidden() { return false; } get visibilityState() { return 'visible'; }
    get title() { const t = this.querySelector('title'); return t ? t.textContent : ''; } set title(v) {}
    get cookie() { return ''; } set cookie(v) {}
    get fonts() { return { ready: Promise.resolve(), load: () => Promise.resolve([]), check: () => true, add() {}, forEach() {}, status: 'loaded' }; }
    get defaultView() { return win; }
    get location() { return win.location; }
    get scrollingElement() { return this.documentElement; }
    get fullscreenElement() { return null; }
    hasFocus() { return true; }
    elementFromPoint() { return null; }
    elementsFromPoint() { return []; }
    exitFullscreen() { return Promise.resolve(); }
    execCommand() { return false; }
    getSelection() { return { removeAllRanges() {}, addRange() {}, toString() { return ''; } }; }
    open() {} close() {} write() {}
  }
  function createEl(name, ns) { const e = new HTMLElement(name, ns); if (name === 'style' || name === 'link') styleEls.add(e); if (name === 'img') { e._onSrc = () => win.__imgLoad(e); e._loadCb = () => { if (e._attrs.has('src')) win.__imgLoad(e); }; } return e; }
  class MouseEvent extends Event { constructor(t, o) { super(t, o); this.clientX = (o && o.clientX) || 0; this.clientY = (o && o.clientY) || 0; this.button = 0; this.buttons = 0; this.pointerType = (o && o.pointerType) || 'mouse'; this.relatedTarget = (o && o.relatedTarget) || null; } }
  class KeyboardEvent extends Event { constructor(t, o) { super(t, o); this.key = (o && o.key) || ''; this.code = (o && o.code) || ''; } }
  class CustomEvent extends Event {}

  /* ---------- HTML パーサ ---------- */
  function parseFragment(html, ctx) {
    const frag = new DocumentFragment();
    const ctxNs = ctx && ctx._ns === 'svg' && ctx.localName !== 'foreignObject' ? 'svg' : 'html';
    parseInto(frag, html, ctxNs, ctx ? ctx.localName : 'div');
    return frag;
  }
  const isWs = c => c === 32 || c === 10 || c === 9 || c === 13 || c === 12;
  const RE_END = /<\/([a-zA-Z][^\s/>]*)\s*>?/y, RE_START = /<([a-zA-Z][^\s/>]*)/y;
  function parseInto(root, html, ns0, ctxName) {
    const stack = [root]; const nsStack = [ns0];
    const top = () => stack[stack.length - 1];
    const curNs = () => nsStack[nsStack.length - 1];
    const push = (el, ns) => { top().childNodes.push(el); el.parentNode = top(); stack.push(el); nsStack.push(ns); };
    const addNode = n => { const t = top(); const last = t.childNodes[t.childNodes.length - 1]; if (n.nodeType === 3 && last && last.nodeType === 3) { last._d += n._d; return; } t.childNodes.push(n); n.parentNode = t; };
    const inScope = name => { for (let i = stack.length - 1; i > 0; i--) { if (stack[i].localName === name) return i; if (['table','td','th','html','template'].includes(stack[i].localName) && name !== stack[i].localName) { if (name === 'p' || name === 'li') return -1; } } return -1; };
    const closeTo = i => { while (stack.length > i) { stack.pop(); nsStack.pop(); } };
    let i = 0; const n = html.length;
    while (i < n) {
      const lt = html.indexOf('<', i);
      if (lt < 0) { addNode(new Text(decodeEnt(html.slice(i)))); break; }
      if (lt > i) addNode(new Text(decodeEnt(html.slice(i, lt))));
      i = lt;
      if (html.startsWith('<!--', i)) { const e = html.indexOf('-->', i + 4); const t = e < 0 ? html.slice(i + 4) : html.slice(i + 4, e); addNode(new Comment(t)); i = e < 0 ? n : e + 3; continue; }
      if (html[i + 1] === '!' || html[i + 1] === '?') { const e = html.indexOf('>', i); i = e < 0 ? n : e + 1; continue; }
      if (html[i + 1] === '/') {
        RE_END.lastIndex = i; const m = RE_END.exec(html);
        if (!m) { addNode(new Text('<')); i++; continue; }
        i += m[0].length; if (!m[0].endsWith('>')) { const e = html.indexOf('>', i); i = e < 0 ? n : e + 1; }
        let name = m[1]; const lname = name.toLowerCase();
        if (lname === 'p' && inScope('p') < 0) { addNode(createEl('p', 'html')); continue; }
        if (lname === 'br') { addNode(createEl('br', 'html')); continue; }
        for (let k = stack.length - 1; k > 0; k--) { const ln = stack[k]._ns === 'svg' ? stack[k].localName.toLowerCase() : stack[k].localName; if (ln === lname) { closeTo(k); break; } }
        continue;
      }
      RE_START.lastIndex = i; const m = RE_START.exec(html);
      if (!m) { addNode(new Text('<')); i++; continue; }
      let rawName = m[1]; i += m[0].length;
      /* 属性 */
      const attrs = []; let selfClose = false;
      while (i < n) {
        while (i < n && isWs(html.charCodeAt(i))) i++;
        if (html[i] === '>') { i++; break; }
        if (html[i] === '/' && html[i + 1] === '>') { selfClose = true; i += 2; break; }
        if (html[i] === '/') { i++; continue; }
        let s = i; while (i < n) { const cc = html.charCodeAt(i); if (isWs(cc) || cc === 47 || cc === 62 || cc === 61) break; i++; } if (i === s) { i++; continue; }
        const an = html.slice(s, i);
        while (i < n && isWs(html.charCodeAt(i))) i++;
        let av = '';
        if (html[i] === '=') { i++; while (i < n && isWs(html.charCodeAt(i))) i++; const q = html[i]; if (q === '"' || q === "'") { const e = html.indexOf(q, i + 1); av = html.slice(i + 1, e < 0 ? n : e); i = e < 0 ? n : e + 1; } else { s = i; while (i < n) { const cc = html.charCodeAt(i); if (isWs(cc) || cc === 62) break; i++; } av = html.slice(s, i); } av = decodeEnt(av); }
        attrs.push([an, av]);
      }
      let ns = curNs(); let name = rawName.toLowerCase();
      if (name === 'svg') ns = 'svg'; else if (name === 'math') ns = 'math';
      if (ns === 'svg' && name !== 'svg') name = SVG_CASE[name] || rawName;
      if (ns === 'html') {
        /* 暗黙の閉じタグ */
        if (P_CLOSERS.has(name) || name === 'li' || name === 'dd' || name === 'dt') { const k = inScope('p'); if (k > 0) closeTo(k); }
        if (name === 'li') { for (let k = stack.length - 1; k > 0; k--) { const ln = stack[k].localName; if (ln === 'li') { closeTo(k); break; } if (!['address','div','p'].includes(ln) && (P_CLOSERS.has(ln) || ['ul','ol','td','th','table','button'].includes(ln))) break; } }
        if (name === 'dd' || name === 'dt') { for (let k = stack.length - 1; k > 0; k--) { const ln = stack[k].localName; if (ln === 'dd' || ln === 'dt') { closeTo(k); break; } if (!['address','div','p'].includes(ln) && P_CLOSERS.has(ln)) break; } }
        if (name === 'option') { if (top().localName === 'option') closeTo(stack.length - 1); }
        if (name === 'optgroup') { if (top().localName === 'option') closeTo(stack.length - 1); if (top().localName === 'optgroup') closeTo(stack.length - 1); }
        if (name === 'tr') { for (let k = stack.length - 1; k > 0; k--) { const ln = stack[k].localName; if (ln === 'tr') { closeTo(k); break; } if (['table','tbody','thead','tfoot'].includes(ln)) break; } if (top().localName === 'table') { const tb = createEl('tbody', 'html'); push(tb, 'html'); } }
        if (name === 'td' || name === 'th') { for (let k = stack.length - 1; k > 0; k--) { const ln = stack[k].localName; if (ln === 'td' || ln === 'th') { closeTo(k); break; } if (['tr','table'].includes(ln)) break; } if (['table','tbody','thead','tfoot'].includes(top().localName)) { if (top().localName === 'table') push(createEl('tbody', 'html'), 'html'); push(createEl('tr', 'html'), 'html'); } }
        if (name === 'tbody' || name === 'thead' || name === 'tfoot') { for (let k = stack.length - 1; k > 0; k--) { const ln = stack[k].localName; if (['tbody','thead','tfoot'].includes(ln)) { closeTo(k); break; } if (ln === 'table') break; } }
        if ((name === 'button') && inScope('button') > 0) closeTo(inScope('button'));
        if (name === 'a') { const k = inScope('a'); if (k > 0) closeTo(k); }
      }
      const el = createEl(name, ns === 'html' ? 'html' : 'svg');
      for (const [an, av] of attrs) { const k = ns === 'html' ? an.toLowerCase() : (SVG_ATTR[an.toLowerCase()] || an); if (!el._attrs.has(k)) el._attrs.set(k, av); } if (el._attrs.has('id')) regId(el, null, el._attrs.get('id')); if (el._attrs.has('class')) regCls(el, null, el._attrs.get('class')); if (el._attrs.has('onclick')) ocSet.add(el);
      if (ns === 'html' && (RAW.has(name) || RCDATA.has(name))) {
        const re = new RegExp('</' + name + '\\s*>', 'i'); re.lastIndex = 0; const rest = html.slice(i); const mm = re.exec(rest);
        const txt = mm ? rest.slice(0, mm.index) : rest; i = mm ? i + mm.index + mm[0].length : n;
        addNode(el); if (txt) el.childNodes.push(Object.assign(new Text(RCDATA.has(name) ? decodeEnt(txt) : txt), { parentNode: el }));
        continue;
      }
      if ((ns === 'html' && VOID.has(name)) || (ns !== 'html' && selfClose)) { addNode(el); continue; }
      push(el, name === 'foreignObject' ? 'html' : (ns === 'html' ? 'html' : 'svg'));
    }
    /* parentNode を正しく */
    return root;
  }
  const SVG_CASE = {}; ['feColorMatrix','foreignObject','linearGradient','radialGradient','clipPath','textPath','feGaussianBlur','feOffset','feMerge','feMergeNode','feBlend','feComposite','feFlood','feTurbulence','feDisplacementMap','feComponentTransfer','feFuncA','feFuncR','feFuncG','feFuncB','feMorphology','feDropShadow','animateTransform','animateMotion'].forEach(x => SVG_CASE[x.toLowerCase()] = x);
  const SVG_ATTR = { viewbox: 'viewBox', preserveaspectratio: 'preserveAspectRatio', stddeviation: 'stdDeviation', gradientunits: 'gradientUnits', gradienttransform: 'gradientTransform', patternunits: 'patternUnits', stopcolor: 'stopColor', textlength: 'textLength', lengthadjust: 'lengthAdjust', basefrequency: 'baseFrequency', numoctaves: 'numOctaves', tablevalues: 'tableValues', attributename: 'attributeName', repeatcount: 'repeatCount', keytimes: 'keyTimes', keysplines: 'keySplines', calcmode: 'calcMode', markerwidth: 'markerWidth', markerheight: 'markerHeight', refx: 'refX', refy: 'refY', pathlength: 'pathLength', clippathunits: 'clipPathUnits', filterunits: 'filterUnits', primitiveunits: 'primitiveUnits' };

  /* ---------- シリアライズ ---------- */
  const escT = s => s.replace(/&/g, '&amp;').replace(/ /g, '&nbsp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const escA = s => s.replace(/&/g, '&amp;').replace(/ /g, '&nbsp;').replace(/"/g, '&quot;');
  function serialize(n) {
    if (n.nodeType === 3) { const p = n.parentNode; return p && p.nodeType === 1 && (RAW.has(p.localName)) ? n.data : escT(n.data); }
    if (n.nodeType === 8) return '<!--' + n.data + '-->';
    if (n.nodeType !== 1) return serializeChildren(n);
    let s = '<' + n.localName; for (const [k, v] of n._attrs) s += ' ' + k + '="' + escA(v) + '"'; s += '>';
    if (n._ns === 'html' && VOID.has(n.localName)) return s;
    return s + serializeChildren(n) + '</' + n.localName + '>';
  }
  function serializeChildren(n) { let s = ''; for (const c of n.childNodes) s += serialize(c); return s; }

  /* ---------- セレクタ ---------- */
  const selCache = new Map();
  function compile(sel) {
    sel = String(sel);
    let f = selCache.get(sel);
    if (f) return f;
    let fm;
    if ((fm = /^#([\w-]+)$/.exec(sel))) { const id = fm[1]; f = el => el._attrs.get('id') === id; f.id = id; selCache.set(sel, f); return f; }
    if ((fm = /^\.([\w-]+)$/.exec(sel))) { const c = fm[1]; f = el => { const a = el._attrs.get('class'); return a !== undefined && el._cls().includes(c); }; f.ck = c; selCache.set(sel, f); return f; }
    if ((fm = /^\[([\w-]+)\]$/.exec(sel))) { const a = fm[1].toLowerCase(); f = el => el._attrs.has(a); if (a === 'onclick') f.oc = true; if (a === 'style') f.sty = true; selCache.set(sel, f); return f; }
    if ((fm = /^([a-z][a-z0-9]*)$/.exec(sel))) { const t = fm[1]; f = el => el.localName === t && el._ns === 'html'; selCache.set(sel, f); return f; }
    const list = parseSelList(sel);
    if (!list) { const e = new win.DOMException("Failed to execute 'querySelector' on 'Document': '" + sel + "' is not a valid selector.", 'SyntaxError'); throw e; }
    if (list.length > 3) {
      const byId = new Map(), byCls = new Map(), byTag = new Map(), any = [];
      for (const c of list) { const r = c[c.length - 1]; if (r === ':scope' || r.pe) { if (!r.pe) any.push(c); continue; } if (r.id != null) { (byId.get(r.id) || byId.set(r.id, []).get(r.id)).push(c); } else if (r.cls.length) { (byCls.get(r.cls[0]) || byCls.set(r.cls[0], []).get(r.cls[0])).push(c); } else if (r.tag && r.tag !== '*') { (byTag.get(r.tag) || byTag.set(r.tag, []).get(r.tag)).push(c); } else any.push(c); }
      f = (el, scope) => {
        const id = el._attrs.get('id'); if (id !== undefined) { const L = byId.get(id); if (L) for (const c of L) if (matchComplex(c, el, scope)) return true; }
        if (byCls.size && el._attrs.has('class')) for (const k of el._cls()) { const L = byCls.get(k); if (L) for (const c of L) if (matchComplex(c, el, scope)) return true; }
        const L = byTag.get(el._ns === 'html' ? el.localName : el.localName.toLowerCase()); if (L) for (const c of L) if (matchComplex(c, el, scope)) return true;
        for (const c of any) if (matchComplex(c, el, scope)) return true;
        return false;
      };
    } else f = (el, scope) => { for (const c of list) if (matchComplex(c, el, scope)) return true; return false; };
    if (list.length === 1) { const r = list[0][list[0].length - 1]; if (r !== ':scope' && !r.pe && r.cls.length && !list[0].includes(':scope')) f.ck = r.cls[0]; }
    if (/style/.test(sel)) f.sty = true; if (/:(focus|empty|placeholder-shown|checked|scope)/.test(sel)) f.dyn = true;
    selCache.set(sel, f);
    return f;
  }
  /* 構文：complex = [compound, comb, compound, ...]  compound = {tag, id, cls[], attrs[], pseudos[], pe(疑似要素)} */
  function parseSelList(s) {
    const p = { s, i: 0 };
    const r = [];
    ws(p);
    if (p.i >= s.length) return null;
    while (p.i < s.length) {
      const c = parseComplex(p); if (!c) return null; r.push(c); ws(p);
      if (p.i >= s.length) break;
      if (s[p.i] !== ',') return null; p.i++; ws(p);
    }
    return r;
  }
  function ws(p) { while (p.i < p.s.length && /\s/.test(p.s[p.i])) p.i++; }
  function parseComplex(p, relative) {
    const parts = [];
    const s = p.s;
    if (relative) { ws(p); const c = s[p.i]; if (c === '>' || c === '+' || c === '~') { parts.push(':scope'); parts.push(c); p.i++; ws(p); } else { parts.push(':scope'); parts.push(' '); } }
    let cmp = parseCompound(p); if (!cmp) return null; parts.push(cmp);
    for (;;) {
      const st = p.i; let sawWs = false; while (p.i < s.length && /\s/.test(s[p.i])) { p.i++; sawWs = true; }
      const c = s[p.i];
      if (p.i >= s.length || c === ',' || c === ')') { p.i = st; ws(p); return parts; }
      let comb = ' ';
      if (c === '>' || c === '+' || c === '~') { comb = c; p.i++; ws(p); } else if (!sawWs) return null;
      cmp = parseCompound(p); if (!cmp) return null; parts.push(comb, cmp);
    }
  }
  const IDENT = /^-?(?:[_a-zA-Z -￿]|\\.)(?:[_a-zA-Z0-9 -￿-]|\\.)*|^--(?:[_a-zA-Z0-9 -￿-]|\\.)*/;
  function ident(p) { const m = IDENT.exec(p.s.slice(p.i)); if (!m) return null; p.i += m[0].length; return m[0].replace(/\\(.)/g, '$1'); }
  function parseCompound(p) {
    const s = p.s; const c = { tag: null, id: null, cls: [], attrs: [], ps: [], pe: false, n: 0 };
    if (s[p.i] === '*') { p.i++; c.tag = '*'; c.n++; }
    else { const t = ident(p); if (t) { c.tag = t.toLowerCase(); c.n++; } }
    for (;;) {
      const ch = s[p.i];
      if (ch === '#') { p.i++; const t = ident(p); if (!t && t !== '') return null; c.id = t; c.n++; }
      else if (ch === '.') { p.i++; const t = ident(p); if (!t) return null; c.cls.push(t); c.n++; }
      else if (ch === '[') {
        p.i++; ws(p); const an = ident(p); if (!an) return null; ws(p);
        let op = null, val = null, ci = false;
        const m = /^([~|^$*]?=)/.exec(s.slice(p.i));
        if (m) { op = m[1]; p.i += op.length; ws(p); const q = s[p.i]; if (q === '"' || q === "'") { let j = p.i + 1, v = ''; while (j < s.length && s[j] !== q) { if (s[j] === '\\') { v += s[j + 1]; j += 2; continue; } v += s[j]; j++; } if (j >= s.length) return null; val = v; p.i = j + 1; } else { val = ident(p); if (val == null) { const mm = /^[^\s\]]+/.exec(s.slice(p.i)); if (!mm) return null; val = mm[0]; p.i += val.length; } } ws(p); if (/^[iIsS]\b/.test(s.slice(p.i))) { ci = /[iI]/.test(s[p.i]); p.i++; ws(p); } }
        if (s[p.i] !== ']') return null; p.i++;
        c.attrs.push({ an: an.toLowerCase(), op, val, ci }); c.n++;
      }
      else if (ch === ':') {
        p.i++; let pe = false; if (s[p.i] === ':') { pe = true; p.i++; }
        const nm = ident(p); if (!nm) return null; const lnm = nm.toLowerCase();
        if (pe || ['before','after','first-line','first-letter'].includes(lnm)) {
          if (s[p.i] === '(') { const e = matchParen(s, p.i); if (e < 0) return null; p.i = e + 1; }
          if (!pe && !['before','after','first-line','first-letter'].includes(lnm)) return null;
          if (pe && !(/^(before|after|first-line|first-letter|marker|placeholder|selection|backdrop|file-selector-button|-webkit-[a-z-]+|-moz-[a-z-]+|part|slotted|cue|highlight|view-transition[a-z-]*|scroll-[a-z-]+|details-content)$/.test(lnm))) return null;
          c.pe = true; c.n++; continue;
        }
        let arg = null;
        if (s[p.i] === '(') { const e = matchParen(s, p.i); if (e < 0) return null; arg = s.slice(p.i + 1, e); p.i = e + 1; }
        const ps = { nm: lnm, arg };
        if (['not','is','where','matches','-webkit-any'].includes(lnm)) { if (arg == null) return null; const sub = parseSelList(arg); if (!sub) { if (lnm === 'is' || lnm === 'where') { ps.sub = []; } else return null; } else ps.sub = sub; }
        else if (lnm === 'has') { if (arg == null) return null; const pp = { s: arg, i: 0 }; const L = []; ws(pp); while (pp.i < arg.length) { const cx = parseComplex(pp, true); if (!cx) return null; L.push(cx); ws(pp); if (pp.i >= arg.length) break; if (arg[pp.i] !== ',') return null; pp.i++; } ps.sub = L; }
        else if (['nth-child','nth-last-child','nth-of-type','nth-last-of-type'].includes(lnm)) { if (arg == null) return null; const mm = /^\s*(.*?)(?:\s+of\s+(.*))?\s*$/i.exec(arg); const ab = parseNth(mm[1]); if (!ab) return null; ps.ab = ab; if (mm[2]) { ps.sub = parseSelList(mm[2]); if (!ps.sub) return null; } }
        else if (['first-child','last-child','only-child','first-of-type','last-of-type','only-of-type','empty','root','checked','disabled','enabled','hover','focus','active','focus-visible','focus-within','visited','link','any-link','target','scope','defined','required','optional','read-only','read-write','placeholder-shown','default','indeterminate','valid','invalid','fullscreen','modal','open','popover-open','autofill','-webkit-autofill','playing','paused','in-range','out-of-range','user-invalid','user-valid','blank','local-link','checked'].includes(lnm)) { if (arg != null) return null; }
        else if (lnm === 'lang' || lnm === 'dir' || lnm === 'state' || lnm === 'host' || lnm === 'host-context') {}
        else return null;
        c.ps.push(ps); c.n++;
      }
      else break;
    }
    if (!c.n) return null;
    return c;
  }
  function matchParen(s, i) { let d = 0, q = null; for (let j = i; j < s.length; j++) { const c = s[j]; if (q) { if (c === q) q = null; continue; } if (c === '"' || c === "'") q = c; else if (c === '(') d++; else if (c === ')') { d--; if (!d) return j; } } return -1; }
  function parseNth(t) { t = t.trim().toLowerCase().replace(/\s+/g, ''); if (t === 'odd') return [2, 1]; if (t === 'even') return [2, 0]; let m = /^([+-]?\d*)n([+-]\d+)?$/.exec(t); if (m) { const a = m[1] === '' || m[1] === '+' ? 1 : m[1] === '-' ? -1 : parseInt(m[1], 10); return [a, m[2] ? parseInt(m[2], 10) : 0]; } m = /^[+-]?\d+$/.exec(t); if (m) return [0, parseInt(t, 10)]; return null; }
  const nthOk = (ab, idx) => { const [a, b] = ab; if (a === 0) return idx === b; const k = (idx - b) / a; return k >= 0 && Number.isInteger(k); };
  function sibs(el) { const p = el.parentNode; return p ? p.childNodes.filter(x => x.nodeType === 1) : [el]; }
  function matchCompound(c, el, scope) {
    if (c === ':scope') return scope ? el === scope : el === doc.documentElement;
    if (c.pe) return false;
    if (c.tag && c.tag !== '*') { const ln = el._ns === 'html' ? el.localName : el.localName.toLowerCase(); if (ln !== c.tag) return false; }
    if (c.id != null && el._attrs.get('id') !== c.id) return false;
    if (c.cls.length) { const cl = el._cls(); for (const x of c.cls) if (!cl.includes(x)) return false; }
    for (const a of c.attrs) {
      let v = el._attrs.get(a.an); if (v === undefined) return false;
      if (a.op == null) continue;
      let w = a.val; if (a.ci) { v = v.toLowerCase(); w = w.toLowerCase(); }
      switch (a.op) {
        case '=': if (v !== w) return false; break;
        case '~=': if (!w || !v.split(/\s+/).includes(w)) return false; break;
        case '|=': if (!(v === w || v.startsWith(w + '-'))) return false; break;
        case '^=': if (!w || !v.startsWith(w)) return false; break;
        case '$=': if (!w || !v.endsWith(w)) return false; break;
        case '*=': if (!w || v.indexOf(w) < 0) return false; break;
      }
    }
    for (const ps of c.ps) {
      switch (ps.nm) {
        case 'not': if (ps.sub.some(x => matchComplex(x, el, scope))) return false; break;
        case 'is': case 'where': case 'matches': case '-webkit-any': if (!ps.sub.some(x => matchComplex(x, el, scope))) return false; break;
        case 'has': if (!ps.sub.some(x => hasMatch(x, el))) return false; break;
        case 'first-child': if (sibs(el)[0] !== el) return false; break;
        case 'last-child': { const s = sibs(el); if (s[s.length - 1] !== el) return false; break; }
        case 'only-child': if (sibs(el).length !== 1) return false; break;
        case 'nth-child': case 'nth-last-child': { let s = sibs(el); if (ps.sub) s = s.filter(x => ps.sub.some(y => matchComplex(y, x, scope))); if (ps.nm === 'nth-last-child') s = s.slice().reverse(); const k = s.indexOf(el); if (k < 0 || !nthOk(ps.ab, k + 1)) return false; break; }
        case 'nth-of-type': case 'nth-last-of-type': { let s = sibs(el).filter(x => x.localName === el.localName); if (ps.nm === 'nth-last-of-type') s = s.reverse(); if (!nthOk(ps.ab, s.indexOf(el) + 1)) return false; break; }
        case 'first-of-type': if (sibs(el).find(x => x.localName === el.localName) !== el) return false; break;
        case 'last-of-type': { const s = sibs(el).filter(x => x.localName === el.localName); if (s[s.length - 1] !== el) return false; break; }
        case 'only-of-type': if (sibs(el).filter(x => x.localName === el.localName).length !== 1) return false; break;
        case 'empty': if (el.childNodes.some(x => x.nodeType === 1 || (x.nodeType === 3 && x.data.length))) return false; break;
        case 'root': if (el !== doc.documentElement) return false; break;
        case 'scope': if (scope ? el !== scope : el !== doc.documentElement) return false; break;
        case 'checked': if (!((el.localName === 'input' && (el.type === 'checkbox' || el.type === 'radio') && el.checked) || (el.localName === 'option' && el.selected))) return false; break;
        case 'disabled': if (!(el.disabled === true)) return false; break;
        case 'enabled': if (!(el.disabled === false)) return false; break;
        case 'link': case 'any-link': if (!((el.localName === 'a' || el.localName === 'area') && el._attrs.has('href'))) return false; break;
        case 'defined': break;
        case 'optional': if (!(['input','select','textarea'].includes(el.localName) && !el._attrs.has('required'))) return false; break;
        case 'required': if (!(['input','select','textarea'].includes(el.localName) && el._attrs.has('required'))) return false; break;
        case 'read-write': if (!((el.localName === 'input' || el.localName === 'textarea') && !el._attrs.has('readonly') && !el._attrs.has('disabled'))) return false; break;
        case 'read-only': if ((el.localName === 'input' || el.localName === 'textarea') && !el._attrs.has('readonly') && !el._attrs.has('disabled')) return false; break;
        case 'open': if (!((el.localName === 'details' || el.localName === 'dialog') && el._attrs.has('open'))) return false; break;
        case 'placeholder-shown': if (!((el.localName === 'input' || el.localName === 'textarea') && el._attrs.has('placeholder') && el.value === '')) return false; break;
        case 'focus': case 'focus-visible': if (doc._active !== el) return false; break;
        case 'focus-within': if (!(doc._active && el.contains(doc._active))) return false; break;
        case 'lang': { let L = ''; for (let n = el; n && n.nodeType === 1; n = n.parentNode) if (n._attrs.has('lang')) { L = n._attrs.get('lang'); break; } const w = (ps.arg || '').trim().toLowerCase(); if (!(L.toLowerCase() === w || L.toLowerCase().startsWith(w + '-'))) return false; break; }
        case 'valid': case 'in-range': break;
        default: return false; /* hover/active/visited/target/invalid… は常に一致しない */
      }
    }
    return true;
  }
  function matchComplex(parts, el, scope) { return mc(parts, parts.length - 1, el, scope); }
  function mc(parts, k, el, scope) {
    if (!matchCompound(parts[k], el, scope)) return false;
    if (k === 0) return true;
    const comb = parts[k - 1];
    if (comb === '>') { const p = el.parentNode; return !!(p && p.nodeType === 1 && mc(parts, k - 2, p, scope)); }
    if (comb === ' ') { for (let p = el.parentNode; p && p.nodeType === 1; p = p.parentNode) if (mc(parts, k - 2, p, scope)) return true; return false; }
    if (comb === '+') { const p = el.previousElementSibling; return !!(p && mc(parts, k - 2, p, scope)); }
    if (comb === '~') { for (let p = el.previousElementSibling; p; p = p.previousElementSibling) if (mc(parts, k - 2, p, scope)) return true; return false; }
    return false;
  }
  function hasMatch(rel, el) {
    /* rel = [':scope', comb, compound, ...]  el を :scope として一致するものがあるか */
    const comb = rel[1];
    let cands = [];
    if (comb === ' ') { walkEl(el, e => { cands.push(e); }); }
    else if (comb === '>') cands = el.children;
    else if (comb === '+') { const n = el.nextElementSibling; cands = n ? [n] : []; }
    else if (comb === '~') { for (let n = el.nextElementSibling; n; n = n.nextElementSibling) cands.push(n); }
    const tail = rel.slice(2);
    for (const c of cands) {
      if (comb === ' ' || comb === '>') { if (tail.length === 1) { if (matchCompound(tail[0], c, el)) return true; } else { /* 子孫の中で複合 */ if (matchRelChain(rel, c, el)) return true; } }
      else if (matchRelChain(rel, c, el)) return true;
    }
    return false;
  }
  function matchRelChain(rel, c, scopeEl) { /* rel を el=scopeEl としてマッチ */ const parts = rel.slice(); parts[0] = { tag: null, id: null, cls: [], attrs: [], ps: [], pe: false, n: 1, _eq: scopeEl }; return mcRel(parts, parts.length - 1, c, scopeEl); }
  function mcRel(parts, k, el, sc) {
    const cp = parts[k];
    if (cp._eq) { if (el !== cp._eq) return false; } else if (!matchCompound(cp, el, null)) return false;
    if (k === 0) return true;
    const comb = parts[k - 1];
    if (comb === '>') { const p = el.parentNode; return !!(p && p.nodeType === 1 && mcRel(parts, k - 2, p, sc)); }
    if (comb === ' ') { for (let p = el.parentNode; p && p.nodeType === 1; p = p.parentNode) if (mcRel(parts, k - 2, p, sc)) return true; return false; }
    if (comb === '+') { const p = el.previousElementSibling; return !!(p && mcRel(parts, k - 2, p, sc)); }
    if (comb === '~') { for (let p = el.previousElementSibling; p; p = p.previousElementSibling) if (mcRel(parts, k - 2, p, sc)) return true; return false; }
    return false;
  }

  const doc = new Document();
  return { styleEls, doc, Node, Element, HTMLElement, Text, Comment, DocumentFragment, Document, Event, MouseEvent, KeyboardEvent, CustomEvent, EventTarget, MutationObserver, DOMTokenList, parseInto, parseFragment, createEl, compile, dispatch, decodeEnt, parseSelList };
}
module.exports = { makeDOM, decodeEnt };
