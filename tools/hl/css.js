'use strict';
/* <style> の中身を、document.styleSheets の cssRules と同じ形に読む（AI の「見えているか」判定に使う分だけ） */
function stripComments(t) { return t.replace(/\/\*[\s\S]*?\*\//g, ''); }
function findBlockEnd(t, i) { /* t[i] === '{' */ let d = 0, q = null; for (let j = i; j < t.length; j++) { const c = t[j]; if (q) { if (c === '\\') { j++; continue; } if (c === q) q = null; continue; } if (c === '"' || c === "'") q = c; else if (c === '{') d++; else if (c === '}') { d--; if (!d) return j; } } return t.length; }
function parseDecls(body) {
  /* 同じルール内：!important が後の通常宣言に勝つ。値がおかしいものは捨てる */
  const out = {}, imp = {};
  let d = 0, q = null, s = 0; const parts = [];
  for (let i = 0; i < body.length; i++) { const c = body[i]; if (q) { if (c === q) q = null; continue; } if (c === '"' || c === "'") q = c; else if (c === '(') d++; else if (c === ')') d--; else if (c === ';' && d <= 0) { parts.push(body.slice(s, i)); s = i + 1; } }
  parts.push(body.slice(s));
  for (const p of parts) {
    const i = p.indexOf(':'); if (i < 0) continue;
    const k = p.slice(0, i).trim().toLowerCase(); let v = p.slice(i + 1).trim();
    let im = false; const m = v.match(/\s*!\s*important\s*$/i); if (m) { im = true; v = v.slice(0, m.index).trim(); }
    if (!v) continue;
    if (k === 'display' && !/^(none|block|inline|inline-block|flex|inline-flex|grid|inline-grid|contents|table|table-row|table-cell|table-row-group|table-header-group|table-footer-group|table-column|table-column-group|table-caption|list-item|flow-root|inherit|initial|unset|revert|revert-layer|-webkit-box|-webkit-inline-box|ruby|ruby-text|block flow|inline flow|block flex|inline flex|block grid|inline grid|var\(.*\))$/i.test(v)) continue;
    if (k === 'visibility' && !/^(visible|hidden|collapse|inherit|initial|unset|revert|revert-layer|var\(.*\))$/i.test(v)) continue;
    if (k === 'opacity') { if (/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(v)) { v = String(Math.max(0, Math.min(1, parseFloat(v)))); } else if (/^[-+]?(\d+\.?\d*|\.\d+)%$/.test(v)) { v = String(Math.max(0, Math.min(1, parseFloat(v) / 100))); } else if (!/^(inherit|initial|unset|revert|var\(.*\)|calc\(.*\))$/i.test(v)) continue; }
    if (imp[k] && !im) continue;
    out[k] = v.toLowerCase() === v ? v : (k === 'display' || k === 'visibility' ? v.toLowerCase() : v); if (im) imp[k] = true;
  }
  return out;
}
function parseRules(t, selOk) {
  const rules = []; let i = 0; const n = t.length;
  while (i < n) {
    while (i < n && /[\s;]/.test(t[i])) i++;
    if (i >= n) break;
    if (t[i] === '}') { i++; continue; }
    if (t[i] === '@') {
      const br = t.indexOf('{', i), sc = t.indexOf(';', i);
      if (sc >= 0 && (br < 0 || sc < br)) { /* @import / @charset / @layer a,b; */ const txt = t.slice(i, sc).trim(); rules.push({ type: /^@import/i.test(txt) ? 3 : /^@layer/i.test(txt) ? 0 : 2, cssText: txt + ';' }); i = sc + 1; continue; }
      if (br < 0) break;
      const head = t.slice(i, br).trim(); const end = findBlockEnd(t, br); const inner = t.slice(br + 1, end); i = end + 1;
      const name = (/^@([\w-]+)/.exec(head) || [])[1] || ''; const prelude = head.slice(name.length + 1).trim();
      const lname = name.toLowerCase();
      if (lname === 'media') { const L = parseRules(inner, selOk); const media = prelude.replace(/\s+/g, ' '); rules.push({ type: 4, conditionText: normMedia(media), media: { mediaText: normMedia(media) }, cssRules: L, cssText: head + '{…}' }); }
      else if (lname === 'supports') rules.push({ type: 12, conditionText: prelude, cssRules: parseRules(inner, selOk), cssText: head + '{…}' });
      else if (lname === 'layer' || lname === 'scope') rules.push({ type: 0, cssText: head + ' {…}', cssRules: parseRules(inner, selOk) });
      else if (lname === 'container') rules.push({ type: 0, cssText: head + ' {…}', cssRules: parseRules(inner, selOk) });
      else if (/keyframes$/.test(lname)) rules.push({ type: 7, name: prelude, cssText: head + '{…}' });
      else if (lname === 'font-face') rules.push({ type: 5, cssText: head + '{…}' });
      else if (lname === 'page') rules.push({ type: 6, cssText: head + '{…}' });
      else if (lname === 'property') rules.push({ type: 0, cssText: head + '{…}' });
      continue;
    }
    const br = t.indexOf('{', i); if (br < 0) break;
    const sel = t.slice(i, br).trim(); const end = findBlockEnd(t, br); const body = t.slice(br + 1, end); i = end + 1;
    /* ネストされたルール（CSS nesting）は使っていない前提 */
    if (!selOk(sel)) continue;
    const st = parseDecls(body);
    rules.push({ type: 1, selectorText: sel.replace(/\s+/g, ' '), style: { display: st.display || '', visibility: st.visibility || '', opacity: st.opacity || '', getPropertyValue(k) { return st[k] || ''; } }, cssText: sel + ' {…}' });
  }
  return rules;
}
function normMedia(m) { return m.replace(/\(\s*/g, '(').replace(/\s*\)/g, ')').replace(/\s*:\s*/g, ': ').replace(/\s+/g, ' ').trim(); }
function parseSheet(text, selOk) { return parseRules(stripComments(text), selOk); }

/* matchMedia：幅1280×高さ720の横長・マウス操作 として判定 */
function mediaMatches(q, W, H) {
  q = String(q || '').trim().toLowerCase(); if (!q || q === 'all' || q === 'screen') return true;
  return q.split(',').some(part => {
    part = part.trim(); let neg = false;
    if (/^not\s/.test(part)) { neg = true; part = part.slice(4).trim(); }
    part = part.replace(/^only\s+/, '');
    const terms = part.split(/\s+and\s+/);
    let ok = true;
    for (let t of terms) {
      t = t.trim();
      if (t === 'screen' || t === 'all') continue;
      if (t === 'print' || t === 'speech') { ok = false; continue; }
      const m = /^\(\s*([\w-]+)\s*(?::\s*(.+?))?\s*\)$/.exec(t);
      if (!m) { ok = false; continue; }
      const f = m[1], v = (m[2] || '').trim();
      const px = x => { const mm = /^([\d.]+)(px|em|rem)?$/.exec(x); return mm ? parseFloat(mm[1]) * (mm[2] === 'em' || mm[2] === 'rem' ? 16 : 1) : NaN; };
      const ar = x => { const mm = /^([\d.]+)\s*\/\s*([\d.]+)$/.exec(x); return mm ? parseFloat(mm[1]) / parseFloat(mm[2]) : parseFloat(x); };
      let r;
      switch (f) {
        case 'max-width': r = W <= px(v); break; case 'min-width': r = W >= px(v); break;
        case 'max-height': r = H <= px(v); break; case 'min-height': r = H >= px(v); break;
        case 'width': r = W === px(v); break; case 'height': r = H === px(v); break;
        case 'orientation': r = v === (H > W ? 'portrait' : 'landscape'); break;
        case 'min-aspect-ratio': r = W / H >= ar(v); break; case 'max-aspect-ratio': r = W / H <= ar(v); break;
        case 'aspect-ratio': r = Math.abs(W / H - ar(v)) < 1e-9; break;
        case 'hover': case 'any-hover': r = v === '' || v === 'hover'; break;
        case 'pointer': case 'any-pointer': r = v === '' || v === 'fine'; break;
        case 'display-mode': r = v === 'browser'; break;
        case 'prefers-reduced-motion': r = v === 'no-preference'; break;
        case 'prefers-color-scheme': r = v === 'light'; break;
        case 'prefers-contrast': r = v === 'no-preference'; break;
        case 'resolution': case 'min-resolution': r = true; break;
        case 'max-resolution': r = true; break;
        case '-webkit-min-device-pixel-ratio': case 'min-resolution': r = 1 >= parseFloat(v); break;
        case '-webkit-max-device-pixel-ratio': r = 1 <= parseFloat(v); break;
        case 'color': r = true; break;
        case 'scripting': r = v === 'enabled'; break;
        case 'update': r = v === 'fast'; break;
        default: r = false;
      }
      if (!r) ok = false;
    }
    return neg ? !ok : ok;
  });
}
module.exports = { parseSheet, mediaMatches, normMedia };
