var SHEET_NAME = 'docs';
var CHUNK = 45000;
var CHUNKS = 6;
var PATH_OK = /^(runs\/[A-Za-z0-9_-]{1,80}|players\/[A-Za-z0-9_-]{1,60}|likes\/[A-Za-z0-9_-]{1,60}|data\/users\/[A-Za-z0-9_-]{1,60}\/save|replays\/[A-Za-z0-9_-]{1,120}|aimem\/[A-Za-z0-9_-]{1,60})$/;
var LIST_OK = { runs: 1, players: 1, likes: 1, aimem: 1 };
// リプレイとAIの学習は大きいので、別のシートに分けて保存する（一覧の読み込みが重くならないように）
var OWN_SHEET = { replays: 'replays', aimem: 'aimem' };
// Googleログイン用のクライアントID
var GCID = '99263510227-2uol0fbvllbei7ijin1i0kusjvp6qhpd.apps.googleusercontent.com';

function sheet_(name) {
  name = name || SHEET_NAME;
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var s = ss.getSheetByName(name);
  if (!s) { s = ss.insertSheet(name); s.appendRow(['path', 'col', 't']); }
  return s;
}
function colOf_(p) { return p.indexOf('data/users/') === 0 ? 'save' : p.split('/')[0]; }
function sheetFor_(col) { return sheet_(OWN_SHEET[col] || SHEET_NAME); }
function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function join_(row) { var j = ''; for (var i = 3; i < row.length; i++) j += row[i] === '' ? '' : String(row[i]); return j; }

function doGet(e) {
  var q = (e && e.parameter) || {};
  var o = get_(q);
  var cb = q.callback;
  if (cb && /^[A-Za-z0-9_.]{1,60}$/.test(cb)) {
    return ContentService.createTextOutput(cb + '(' + JSON.stringify(o) + ')').setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return out_(o);
}

function get_(q) {
  try {
    if (q.a === 'glogin') return glogin_(q);
    if (q.a === 'get') {
      if (!PATH_OK.test(q.p || '')) return { ok: false, err: 'bad_path' };
      var s = sheetFor_(colOf_(q.p));
      var f = s.createTextFinder(q.p).matchEntireCell(true).findNext();
      if (!f || f.getColumn() !== 1) return { ok: true, d: null };
      var row = s.getRange(f.getRow(), 1, 1, 3 + CHUNKS).getValues()[0];
      return { ok: true, d: JSON.parse(join_(row) || 'null') };
    }
    if (q.a === 'list') {
      var c = q.col || q.c;
      if (!LIST_OK[c]) return { ok: false, err: 'bad_col' };
      var s2 = sheetFor_(c);
      var n = Math.min(1000, Math.max(1, +q.n || 1000));
      var last = s2.getLastRow();
      if (last < 2) return { ok: true, docs: [] };
      var vals = s2.getRange(2, 1, last - 1, 3 + CHUNKS).getValues(), rows = [];
      for (var i = 0; i < vals.length; i++) if (vals[i][1] === c) rows.push(vals[i]);
      rows.sort(function (a, b) { return (+b[2] || 0) - (+a[2] || 0); });
      rows = rows.slice(0, n);
      var docs = rows.map(function (r) {
        var d = null; try { d = JSON.parse(join_(r)); } catch (x) {}
        return { id: String(r[0]).substring(c.length + 1), d: d };
      }).filter(function (x) { return x.d; });
      return { ok: true, docs: docs };
    }
    return { ok: true, hello: 'rogue-ascent' };
  } catch (err) { return { ok: false, err: String(err) }; }
}

// Googleログイン：Googleのしるしを確かめて、「Googleアカウント＝セーブのID」を glink シートに記録する
function glogin_(q) {
  var r = UrlFetchApp.fetch('https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(q.tok || ''), { muteHttpExceptions: true });
  if (r.getResponseCode() != 200) return { ok: false, err: 'bad_token' };
  var t = JSON.parse(r.getContentText());
  if (t.aud != GCID) return { ok: false, err: 'bad_aud' };
  if (t.iss != 'accounts.google.com' && t.iss != 'https://accounts.google.com') return { ok: false, err: 'bad_iss' };
  if (+t.exp * 1000 < Date.now()) return { ok: false, err: 'expired' };
  var key = 'g_' + t.sub, s = sheet_('glink');
  var find = function () {
    var f = s.createTextFinder(key).matchEntireCell(true).findNext();
    return (f && f.getColumn() === 1) ? String(s.getRange(f.getRow(), 2).getValue()) : '';
  };
  var uid = find(), isNew = false;
  if (!uid) {
    if (!/^u_[a-z0-9]{6,40}$/.test(q.uid || '')) return { ok: false, err: 'bad_uid' };
    var lock = LockService.getScriptLock();
    lock.waitLock(20000);
    try {
      uid = find();
      if (!uid) { uid = q.uid; s.appendRow([key, uid, Date.now()]); isNew = true; }
    } finally { try { lock.releaseLock(); } catch (x) {} }
  }
  return { ok: true, uid: uid, isNew: isNew, email: t.email || '' };
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    var b = JSON.parse(e.postData.contents);
    if (b.a !== 'set' || !PATH_OK.test(b.p || '')) return out_({ ok: false, err: 'bad_request' });
    // ありえない踏破（10分未満のクリア）は受け付けない（自動テストの記録が入らないように）
    if (/^runs\//.test(b.p) && b.d && +b.d.win === 1 && +b.d.ct > 0 && +b.d.ct < 600) return out_({ ok: false, err: 'bad_run' });
    var json = JSON.stringify(b.d);
    if (json.length > CHUNK * CHUNKS) return out_({ ok: false, err: 'too_large' });
    var c = colOf_(b.p), s = sheetFor_(c), t = (b.d && +b.d.t) || Date.now();
    var parts = [];
    for (var i = 0; i < CHUNKS; i++) parts.push(json.substr(i * CHUNK, CHUNK));
    var rowVals = [b.p, c, t].concat(parts);
    var f = s.createTextFinder(b.p).matchEntireCell(true).findNext();
    if (f && f.getColumn() === 1) s.getRange(f.getRow(), 1, 1, rowVals.length).setValues([rowVals]);
    else s.appendRow(rowVals);
    return out_({ ok: true });
  } catch (err) { return out_({ ok: false, err: String(err) }); }
  finally { try { lock.releaseLock(); } catch (x) {} }
}

// 貼り替えたあと、上のメニューでこれを選んで「実行」を1回押す（許可の画面が出たら許可する）
function authorize() {
  sheet_();
  sheet_('replays');
  sheet_('aimem');
  sheet_('glink');
  UrlFetchApp.fetch('https://oauth2.googleapis.com/tokeninfo?id_token=x', { muteHttpExceptions: true });
}

// ===== 管理用：記録を消す =====
// 消したい「みんなの履歴」の記録の id を下に並べ、上のメニューで deleteRuns を選んで「実行」を押す。
// その記録と、同じ人のプレイヤー情報（players）・リプレイ（replays）もいっしょに消える。
// エディタから実行するだけなので、デプロイし直さなくても動く。外から呼ぶことはできない。
var DELETE_IDS = [
  'mxu2emdp_u_5z3i5nh5dbbx',
  'mxu23uce_u_byk4gb4f0okr',
  'mxu19pbf_u_dsursgfotxhs',
  'mxtrhlv9_u_ois9ldt8gkky',
  'mxtqv4ge_u_2um11fpttje5',
  'mxtq2f83_u_002x3o46t11t'
];
function deleteRuns() {
  var targets = {};
  DELETE_IDS.forEach(function (id) {
    targets['runs/' + id] = 1;
    targets['replays/' + id] = 1;
    targets['players/' + id.split('_').slice(1).join('_')] = 1;
  });
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  var n = 0;
  try {
    [SHEET_NAME, 'replays'].forEach(function (name) {
      var s = sheet_(name), last = s.getLastRow();
      if (last < 2) return;
      var paths = s.getRange(2, 1, last - 1, 1).getValues();
      for (var i = paths.length - 1; i >= 0; i--) {
        if (targets[String(paths[i][0])]) { s.deleteRow(i + 2); n++; }
      }
    });
  } finally { try { lock.releaseLock(); } catch (x) {} }
  Logger.log(n + ' 行を消しました');
}

// 管理用：名前が NAME のプレイヤー情報（players）をまとめて消す。エディタで deleteTestPlayers を選んで「実行」。
// 自動テストが作った「Test」のプレイヤーが数百件あったため（2026/12/19）。
function deleteTestPlayers() {
  var NAME = 'Test';
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  var n = 0;
  try {
    var s = sheet_(), last = s.getLastRow();
    if (last < 2) return;
    var vals = s.getRange(2, 1, last - 1, 3 + CHUNKS).getValues();
    for (var i = vals.length - 1; i >= 0; i--) {
      if (vals[i][1] !== 'players') continue;
      var d = null; try { d = JSON.parse(join_(vals[i])); } catch (x) {}
      if (d && d.name === NAME) { s.deleteRow(i + 2); n++; }
    }
  } finally { try { lock.releaseLock(); } catch (x) {} }
  Logger.log(n + ' 件のプレイヤーを消しました');
}
