// Vernola by J13 — desktop shell (Electron)
const { app, BrowserWindow, shell, Menu, session, dialog, ipcMain, net } = require('electron');
const path = require('path');
const fs = require('fs');

if (!app.requestSingleInstanceLock()) { app.quit(); }

const pkg = require('./package.json');
const RELEASES = pkg.releasesUrl || '';
const SITE = 'https://rkpvrkddsb-sketch.github.io/vernola/';
const USER = app.getPath('userData');
const readJSON = (f, d) => { try { return JSON.parse(fs.readFileSync(path.join(USER, f), 'utf8')); } catch (e) { return d; } };
const writeJSON = (f, v) => { try { fs.writeFileSync(path.join(USER, f), JSON.stringify(v)); } catch (e) {} };

let win = null;

/* ---------- window ---------- */
const saveState = (w) => { if (!w.isMinimized()) writeJSON('window.json', { ...w.getNormalBounds(), max: w.isMaximized() }); };
function create() {
  const st = readJSON('window.json', {});
  win = new BrowserWindow({
    width: st.width || 1360, height: st.height || 860, x: st.x, y: st.y,
    minWidth: 760, minHeight: 520,
    title: 'Vernola',
    backgroundColor: '#23253a',
    show: false,
    autoHideMenuBar: process.platform !== 'darwin',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true, nodeIntegration: false, sandbox: true, spellcheck: true
    }
  });
  if (st.max) win.maximize();
  win.once('ready-to-show', () => win.show());
  ['resize', 'move', 'close'].forEach(ev => win.on(ev, () => saveState(win)));
  win.loadFile(path.join(__dirname, 'app', 'index.html'));
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https?:/.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('file:')) { e.preventDefault(); if (/^https?:/.test(url)) shell.openExternal(url); } });
}

/* ---------- updates ---------- */
let updater = null;
try { updater = require('electron-updater').autoUpdater; } catch (e) { updater = null; }
const settings = Object.assign({ autoUpdate: true }, readJSON('settings.json', {}));
// macOS installs updates only for signed apps; until signing, Mac users download the new .dmg.
const canInstall = process.platform !== 'darwin' || !!pkg.macSigned;
const STORE = !!process.windowsStore || !!process.mas;
if (STORE) updater = null;
const upd = { store: STORE, status: STORE ? 'store' : (app.isPackaged && updater ? 'idle' : 'dev'), version: null, progress: 0, current: app.getVersion(), canInstall, auto: false };
const push = (patch) => { Object.assign(upd, patch); if (win && !win.isDestroyed()) win.webContents.send('vernola:upd', { ...upd }); };
let manual = false, timer = null;

function check(isManual) {
  if (STORE) { push({ status: 'store' }); return; }
  if (!updater || !app.isPackaged) { push({ status: 'dev' }); return; }
  if (upd.status === 'downloading' || upd.status === 'ready') { push({}); return; }
  manual = !!isManual;
  updater.autoDownload = canInstall && settings.autoUpdate;
  push({ auto: !manual });
  updater.checkForUpdates().catch(() => push({ status: 'error' }));
}
function schedule() {
  clearInterval(timer); timer = null;
  if (!settings.autoUpdate || STORE) return;
  setTimeout(() => check(false), 8000);
  timer = setInterval(() => check(false), 4 * 60 * 60 * 1000);
}
if (updater) {
  updater.autoInstallOnAppQuit = true;
  updater.on('checking-for-update', () => push({ status: 'checking' }));
  updater.on('update-not-available', () => push({ status: 'latest' }));
  updater.on('update-available', (i) => push({ status: updater.autoDownload ? 'available' : 'found', version: i.version }));
  updater.on('download-progress', (p) => push({ status: 'downloading', progress: p.percent }));
  updater.on('update-downloaded', (i) => push({ status: 'ready', version: i.version }));
  updater.on('error', () => push({ status: 'error' }));
}
ipcMain.handle('upd:get', () => ({ state: { ...upd }, settings }));
ipcMain.handle('upd:check', () => { check(true); });
ipcMain.handle('upd:setAuto', (e, on) => { settings.autoUpdate = !!on; writeJSON('settings.json', settings); if (updater) updater.autoInstallOnAppQuit = !!on || upd.status === 'ready'; schedule(); });
ipcMain.handle('upd:install', () => { if (updater && upd.status === 'ready') setImmediate(() => updater.quitAndInstall()); });
ipcMain.handle('upd:download', () => {
  if (canInstall && updater && upd.status === 'found') { push({ status: 'downloading', progress: 0 }); updater.downloadUpdate().catch(() => push({ status: 'error' })); }
  else if (RELEASES) shell.openExternal(RELEASES);
});

/* ---------- AI requests (from the main process: no browser CORS limits) ---------- */
ipcMain.handle('ai:net', async (e, url, opts) => {
  try {
    const u = new URL(String(url));
    const local = ['localhost', '127.0.0.1', '[::1]'].includes(u.hostname);
    if (u.protocol !== 'https:' && !(u.protocol === 'http:' && local)) return { error: 'blocked_url' };
    const o = opts || {};
    const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 180000);
    const r = await net.fetch(u.toString(), { method: o.method || 'POST', headers: o.headers || {}, body: o.body, signal: ctl.signal });
    const body = await r.text(); clearTimeout(t);
    return { status: r.status, body };
  } catch (err) { return { error: String(err && err.message || err) }; }
});

/* ---------- app ---------- */
app.whenReady().then(() => {
  session.defaultSession.setPermissionRequestHandler((wc, perm, cb) => cb(['media', 'clipboard-read', 'clipboard-sanitized-write', 'fullscreen'].includes(perm)));
  session.defaultSession.on('will-download', (e, item) => {
    const p = dialog.showSaveDialogSync(win, { defaultPath: path.join(app.getPath('downloads'), item.getFilename()) });
    if (p) item.setSavePath(p); else item.cancel();
  });
  const mac = process.platform === 'darwin';
  const checkItem = STORE ? { label: 'Updates come from the Store', enabled: false } : { label: 'Check for Updates…', click: () => { check(true); if (win) win.webContents.send('vernola:open-updates'); } };
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    ...(mac ? [{ label: app.name, submenu: [{ role: 'about' }, checkItem, { type: 'separator' }, { role: 'hide' }, { role: 'hideOthers' }, { role: 'unhide' }, { type: 'separator' }, { role: 'quit' }] }] : []),
    { role: 'fileMenu' }, { role: 'editMenu' },
    { label: 'View', submenu: [{ role: 'reload' }, { role: 'togglefullscreen' }, { type: 'separator' }, { role: 'resetZoom' }, { role: 'zoomIn' }, { role: 'zoomOut' }, { type: 'separator' }, { role: 'toggleDevTools' }] },
    { role: 'windowMenu' },
    { role: 'help', submenu: [...(mac ? [] : [checkItem, { type: 'separator' }]), { label: 'Vernola website', click: () => shell.openExternal(SITE) }, { label: 'Privacy Policy', click: () => shell.openExternal(SITE + 'privacy.html') }, { label: 'Terms of Use', click: () => shell.openExternal(SITE + 'terms.html') }, { type: 'separator' }, { label: 'Discord', click: () => shell.openExternal('https://discord.gg/R2mBFDvVU') }] }
  ]));
  create();
  schedule();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) create(); });
});
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
