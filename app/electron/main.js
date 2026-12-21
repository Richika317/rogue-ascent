// Steam（PC）版：www のゲームを1つのウィンドウで動かす
// file:// で開くと保存やキャッシュが効かないので、app:// という専用のアドレスで配る
const { app, BrowserWindow, protocol, net, Menu } = require('electron');
const path = require('node:path');
const fs = require('node:fs');
const { Readable } = require('node:stream');
const { pathToFileURL } = require('node:url');

protocol.registerSchemesAsPrivileged([
  { scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true } },
]);

function createWindow() {
  const win = new BrowserWindow({
    width: 1280, height: 720, minWidth: 960, minHeight: 540,
    backgroundColor: '#0f1722', autoHideMenuBar: true,
    icon: path.join(__dirname, '..', 'www', 'icons', 'icon-512.png'),
    webPreferences: { contextIsolation: true, sandbox: true },
  });
  win.loadURL('app://game/index.html');
  // F11 で全画面の切り替え
  win.webContents.on('before-input-event', (e, input) => {
    if (input.type === 'keyDown' && input.key === 'F11') { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); }
  });
  // ゲームの外へのリンクは開かない
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
}

app.whenReady().then(() => {
  const root = path.join(__dirname, '..', 'www');
  protocol.handle('app', req => {
    const p = decodeURIComponent(new URL(req.url).pathname);
    const file = path.normalize(path.join(root, p));
    const rel = path.relative(root, file);
    if (rel.startsWith('..'+path.sep) || rel==='..' || path.isAbsolute(rel)) return new Response('forbidden', { status: 403 });
    if (/\.(mp4|webm)$/i.test(file)) {
      // Chromium's native video element uses byte ranges for seeking and orientation changes.
      let info; try { info=fs.statSync(file); } catch { return new Response('not found',{status:404}); }
      if (!info.isFile()) return new Response('not found',{status:404});
      const size=info.size, range=req.headers.get('range');
      let start=0,end=size-1,status=200;
      const headers={'Content-Type':/\.mp4$/i.test(file)?'video/mp4':'video/webm','Accept-Ranges':'bytes'};
      if (range) {
        const m=/^bytes=(\d*)-(\d*)$/.exec(range);
        if (!m || (!m[1]&&!m[2])) return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}});
        if (!m[1]) { start=Math.max(0,size-Number(m[2])); }
        else { start=Number(m[1]); if(m[2])end=Math.min(end,Number(m[2])); }
        if (!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start<0||start>end||start>=size) return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}});
        status=206; headers['Content-Range']='bytes '+start+'-'+end+'/'+size;
      }
      headers['Content-Length']=String(end-start+1);
      return new Response(req.method==='HEAD'?null:Readable.toWeb(fs.createReadStream(file,{start,end})),{status,headers});
    }
    return net.fetch(pathToFileURL(file).toString());
  });
  Menu.setApplicationMenu(null);
  createWindow();
});
app.on('window-all-closed', () => app.quit());
