'use strict';
/* ブラウザなしの周回テスト（simbal.py と同じ形の結果ファイル・途中から再開できる）
   node bal.js OUT N [NW] [キャラ,キャラ…] [--html path]  */
const fs = require('fs'), path = require('path'), { fork } = require('child_process');
const { performance: perf } = require('perf_hooks');
const args = process.argv.slice(2);
const hi = args.indexOf('--html'); var HTML = '/home/claude/work/test2/simrun.html'; if (hi >= 0) { HTML = args[hi + 1]; args.splice(hi, 2); }
const BATCH = +(process.env.HL_BATCH || 8), REBOOT = 1;
const MAP = `FSIM.res.map(x=>{const h=x.h||{};return{ch:x.ch,fsp:x.fsp,sp:x.sp,f:x.f,win:x.win||h.win||0,lv:x.lv,plan:x.plan,vsec:x.vsec,kn:h.kn,hf:h.f,spl:h.spl,stuck:x.stuck}})`;

if (process.env.HL_CHILD) {
  HTML = process.env.HL_HTML || HTML;
  const { boot } = require('./run.js');
  let B = null, nb = 0, store = null;
  const ready = () => new Promise((res, rej) => { const t = setInterval(() => { try { if (B.run("[...document.querySelectorAll('button')].some(x=>x.textContent.includes('冒険に出る'))")) { clearInterval(t); res(); } } catch (e) {} }, 10); setTimeout(() => { clearInterval(t); rej(new Error('title timeout')); }, 120000); });
  async function doBatch(batch) {
    if (true) { if (B) { store = Object.fromEntries(B.W.localStorage._m); try { B.run('try{FSIM.on=0}catch(e){}'); } catch (e) {} B.dispose(); B = null; } B = boot(HTML, { storage: store, norp: !process.env.HL_RP }); await ready(); B.run("document.querySelectorAll('#nmd').forEach(x=>x.remove());SV.ch=Object.keys(CH);"); if (process.env.HL_INIT) B.run(process.env.HL_INIT); }
    nb++;
    B.run(`simStart(${JSON.stringify(batch)},1)`);
    await new Promise(res => { const t = setInterval(() => { if (!B.run('FSIM.on')) { clearInterval(t); res(); } }, 5); });
    const r = JSON.parse(B.run(`JSON.stringify({res:${MAP},errs:FSIM.errs})`));
    r.errs = r.errs.concat(B.errs.splice(0)); r.mem = B.W.localStorage.getItem('hs_ai');
    if (process.env.HL_MEM) { global.gc && global.gc(); const mu = process.memoryUsage(); r.heap = Math.round(mu.heapUsed / 1e6) + '/' + Math.round(mu.heapTotal / 1e6) + ' ext ' + Math.round(mu.external / 1e6) + ' ab ' + Math.round(mu.arrayBuffers / 1e6); r.rss = Math.round(mu.rss / 1e6); }
    return r;
  }
  let NB = 0; process.on('message', async m => { if (m.batch) { try { const r = await doBatch(m.batch); r.last = ++NB >= 8; process.send({ r }, () => { if (r.last) process.exit(0); }); } catch (e) { process.send({ err: String(e && e.stack || e), batch: m.batch }); } } else if (m.quit) process.exit(0); });
  process.send({ hello: 1 });
} else {
  const OUT = args[0], N = +args[1], NW = +(args[2] || 2), CH = args[3] ? args[3].split(',') : null;
  const T0 = perf.now();
  const out = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : { res: [], errs: [], mem: {} };
  const save = () => { fs.writeFileSync(OUT + '.tmp', JSON.stringify(out)); fs.renameSync(OUT + '.tmp', OUT); };
  /* キャラ一覧はゲームから取る */
  let combos = CH;
  if (!combos) { const { boot } = require('./run.js'); const B = boot(HTML, {}); combos = JSON.parse(B.run('JSON.stringify(Object.keys(CH))')); }
  const done = {}; for (const r of out.res) { const k = r.ch + (r.fsp ? '|' + r.fsp : ''); done[k] = (done[k] || 0) + 1; }
  const Q = []; for (let i = 0; i < N; i++) for (const c of combos) { if ((done[c] || 0) > i) continue; Q.push(c); }
  console.log('combos', combos.length, 'queue', Q.length);
  let alive = 0;
  const spawn = w => {
    alive++;
    const ch = fork(__filename, [], { env: { ...process.env, HL_CHILD: '1', HL_HTML: HTML }, execArgv: ['--max-old-space-size=2500'].concat(process.env.HL_MEM ? ['--expose-gc'] : []) });
    let cur = null, n = 0;
    const next = () => { if (!Q.length) { ch.send({ quit: 1 }); return; } cur = Q.splice(0, BATCH); ch.send({ batch: cur }); };
    ch.on('message', m => {
      if (m.hello) return next();
      if (m.err) { console.log(w, 'crash', m.err.slice(0, 200)); Q.unshift(...m.batch); return next(); }
      out.res.push(...m.r.res); out.errs.push(...m.r.errs); out.mem[w + '_' + Math.floor(n / 15) + '_' + Math.round(T0)] = m.r.mem; n++; save();
      console.log(w, Math.round((perf.now() - T0) / 1000), 's done', out.res.length, 'left', Q.length, m.r.heap ? 'heap ' + m.r.heap + ' rss ' + m.r.rss : '');
      cur = null; if (m.r.last) return; next();
    });
    ch.on('exit', code => { if (cur) { Q.unshift(...cur); console.log(w, 'exit', code); } alive--; if (Q.length) spawn(w); else if (alive === 0) { save(); console.log('ALLDONE', out.res.length); process.exit(0); } });
  };
  for (let w = 0; w < NW; w++) spawn(w);
}
