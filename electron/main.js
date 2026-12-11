'use strict';
/* 치이카와 도트마을 — macOS 하단 상주 오버레이 */
const { app, BrowserWindow, ipcMain, screen, Menu, globalShortcut, Tray, nativeImage } = require('electron');
const path = require('path');
const os = require('os');
const fs = require('fs');
const fsp = fs.promises;

const STRIP_MIN = 200;
const STRIP_MAX = 520;
const STRIP_DEFAULT = 300;

let win = null;
let tray = null;
let ignoreMouse = true;

/* ---------------- settings ---------------- */
const settingsPath = () => path.join(app.getPath('userData'), 'settings.json');

function readSettings() {
  try { return JSON.parse(fs.readFileSync(settingsPath(), 'utf8')); } catch (e) { return {}; }
}
function writeSettings(patch) {
  const cur = Object.assign({}, readSettings(), patch);
  try { fs.mkdirSync(path.dirname(settingsPath()), { recursive: true }); fs.writeFileSync(settingsPath(), JSON.stringify(cur, null, 2)); } catch (e) { }
  return cur;
}

function stripHeight() {
  const h = Number(readSettings().stripHeight || STRIP_DEFAULT);
  return Math.max(STRIP_MIN, Math.min(STRIP_MAX, isFinite(h) ? h : STRIP_DEFAULT));
}

/* ---------------- window ---------------- */
function createWindow() {
  const display = screen.getPrimaryDisplay();
  const wa = display.workArea;
  const h = stripHeight();

  win = new BrowserWindow({
    x: wa.x,
    y: wa.y + wa.height - h,
    width: wa.width,
    height: h,
    transparent: true,
    frame: false,
    hasShadow: false,
    resizable: false,
    movable: false,
    minimizable: false,
    maximizable: false,
    fullscreenable: false,
    skipTaskbar: true,
    acceptFirstMouse: true,
    backgroundColor: '#00000000',
    title: '치이카와 도트마을',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
      backgroundThrottling: false
    }
  });

  win.setAlwaysOnTop(true, 'floating');
  win.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: false });
  win.loadFile(path.join(__dirname, '..', 'src', 'index.html'));
  win.once('ready-to-show', () => {
    win.showInactive();
    win.setIgnoreMouseEvents(true, { forward: true });
    ignoreMouse = true;
  });
  win.on('closed', () => { win = null; });

  reposition();
  screen.on('display-metrics-changed', reposition);
  screen.on('display-added', reposition);
  screen.on('display-removed', reposition);
}

function reposition() {
  if (!win) return;
  const wa = screen.getPrimaryDisplay().workArea;
  const b = win.getBounds();
  win.setBounds({ x: wa.x, y: wa.y + wa.height - b.height, width: wa.width, height: b.height });
}

function setStripHeight(h) {
  if (!win) return;
  h = Math.max(STRIP_MIN, Math.min(STRIP_MAX, Math.round(h)));
  const wa = screen.getPrimaryDisplay().workArea;
  writeSettings({ stripHeight: h });
  win.setBounds({ x: wa.x, y: wa.y + wa.height - h, width: wa.width, height: h });
}

/* ---------------- file scanning (safe, read only) ---------------- */
const FOLDERS = () => ([
  { key: 'downloads', label: '다운로드', dir: path.join(os.homedir(), 'Downloads') },
  { key: 'desktop', label: '데스크탑', dir: path.join(os.homedir(), 'Desktop') },
  { key: 'trash', label: '휴지통', dir: path.join(os.homedir(), '.Trash') }
]);

const EXT_CAT = (() => {
  const map = {};
  const doc = ['txt', 'doc', 'docx', 'pdf', 'xls', 'xlsx', 'ppt', 'pptx', 'hwp', 'hwpx', 'csv', 'md', 'rtf', 'key', 'pages', 'numbers', 'json'];
  const music = ['mp3', 'wav', 'flac', 'ogg', 'm4a', 'aac', 'aiff', 'alac', 'wma'];
  const video = ['mp4', 'mkv', 'mov', 'avi', 'webm', 'm4v', 'mpg', 'mpeg'];
  const image = ['jpg', 'jpeg', 'png', 'gif', 'heic', 'webp', 'tiff', 'bmp', 'svg'];
  doc.forEach(e => map[e] = 'doc');
  music.forEach(e => map[e] = 'music');
  video.forEach(e => map[e] = 'video');
  image.forEach(e => map[e] = 'image');
  return map;
})();

const SKIP = new Set(['.DS_Store', 'Icon\r', '.localized', '.Trashes']);

async function scanFolder(folder, limit) {
  const out = { key: folder.key, label: folder.label, path: folder.dir, files: [], count: 0, bytes: 0, byCat: {} };
  ['doc', 'music', 'video', 'image', 'other'].forEach(k => out.byCat[k] = { n: 0, bytes: 0 });
  let entries = [];
  try {
    const dirents = await fsp.readdir(folder.dir, { withFileTypes: true });
    entries = dirents.filter(d => d.isFile() && !SKIP.has(d.name));
  } catch (e) {
    out.error = e.code === 'ENOENT' ? '폴더가 없어요' : '폴더를 읽을 수 없어요 (접근 권한)';
    return out;
  }
  const stats = [];
  for (const d of entries.slice(0, limit)) {
    const full = path.join(folder.dir, d.name);
    try {
      const st = await fsp.stat(full);
      if (!st.isFile()) continue;
      stats.push({ name: d.name, path: full, size: st.size, mtime: st.mtimeMs });
    } catch (e) { }
  }
  stats.sort((a, b) => b.mtime - a.mtime);
  for (const s of stats) {
    const ext = (s.name.includes('.') ? s.name.split('.').pop() : '').toLowerCase();
    const cat = EXT_CAT[ext] || 'other';
    out.files.push({ name: s.name, path: s.path, ext, cat, size: s.size, mtime: s.mtime });
    out.byCat[cat].n++;
    out.byCat[cat].bytes += s.size;
    out.count++;
    out.bytes += s.size;
  }
  return out;
}

async function scanAll() {
  const list = [];
  for (const f of FOLDERS()) list.push(await scanFolder(f, 1200));
  return { folders: list, scannedAt: Date.now() };
}

/* only allow files directly inside the three known folders */
function isAllowed(p, onlyTrash) {
  let real;
  try { real = fs.realpathSync(p); } catch (e) { return false; }
  let st;
  try { st = fs.statSync(real); } catch (e) { return false; }
  if (!st.isFile()) return false;
  const homes = FOLDERS();
  for (const f of homes) {
    if (onlyTrash && f.key !== 'trash') continue;
    let base;
    try { base = fs.realpathSync(f.dir); } catch (e) { continue; }
    if (path.dirname(real) === base) return true;
  }
  return false;
}

async function moveToTrash(paths) {
  let moved = 0, failed = 0, bytes = 0;
  const errors = [];
  for (const p of paths) {
    if (!isAllowed(p, false)) { failed++; errors.push(path.basename(p)); continue; }
    try {
      const st = fs.statSync(p);
      await new Promise((resolve, reject) => {
        require('electron').shell.trashItem(p).then(resolve).catch(reject);
      });
      bytes += st.size;
      moved++;
    } catch (e) { failed++; errors.push(path.basename(p)); }
  }
  return { ok: moved > 0, moved, failed, bytes, errors: errors.slice(0, 5) };
}

async function purgeFiles(paths) {
  let moved = 0, failed = 0, bytes = 0;
  const errors = [];
  for (const p of paths) {
    if (!isAllowed(p, true)) { failed++; errors.push(path.basename(p)); continue; }
    try {
      const st = fs.statSync(p);
      await fsp.unlink(p);
      bytes += st.size;
      moved++;
    } catch (e) { failed++; errors.push(path.basename(p)); }
  }
  return { ok: moved > 0, moved, failed, bytes, errors: errors.slice(0, 5) };
}

/* ---------------- menu / tray ---------------- */
function showMenu() {
  if (!win) return;
  const h = stripHeight();
  const menu = Menu.buildFromTemplate([
    {
      label: '마을 크기', submenu: [
        { label: '작게 (220)', type: 'radio', checked: h === 220, click: () => setStripHeight(220) },
        { label: '보통 (300)', type: 'radio', checked: h === 300, click: () => setStripHeight(300) },
        { label: '크게 (380)', type: 'radio', checked: h === 380, click: () => setStripHeight(380) },
        { label: '아주 크게 (460)', type: 'radio', checked: h === 460, click: () => setStripHeight(460) }
      ]
    },
    { type: 'separator' },
    { label: '다시 읽기', click: () => win.webContents.reload() },
    { label: '마을 초기화…', click: () => win.webContents.send('town:reset') },
    { type: 'separator' },
    { label: '잠깐 숨기기 (⌘⌥T)', click: () => win.hide() },
    { label: '종료', click: () => app.quit() }
  ]);
  menu.popup({ window: win });
}

function toggleVisible() {
  if (!win) return;
  if (win.isVisible()) win.hide();
  else { win.showInactive(); win.setIgnoreMouseEvents(ignoreMouse, { forward: true }); }
}

/* ---------------- ipc ---------------- */
ipcMain.on('overlay:ignore', (e, ignore) => {
  if (!win) return;
  ignoreMouse = !!ignore;
  win.setIgnoreMouseEvents(!!ignore, { forward: true });
});

ipcMain.handle('overlay:height', (e, h) => {
  setStripHeight(h);
  return stripHeight();
});

ipcMain.handle('scan', async () => {
  try { return await scanAll(); }
  catch (e) { return { error: String(e && e.message || e), folders: [] }; }
});

ipcMain.handle('trash', async (e, paths) => {
  if (!Array.isArray(paths) || !paths.length) return { ok: false, error: '파일이 없어요' };
  const r = await moveToTrash(paths.slice(0, 2000));
  return r;
});

ipcMain.handle('purge', async (e, paths) => {
  if (!Array.isArray(paths) || !paths.length) return { ok: false, error: '파일이 없어요' };
  return await purgeFiles(paths.slice(0, 2000));
});

ipcMain.on('menu', () => showMenu());

ipcMain.handle('app:info', () => ({
  version: app.getVersion(),
  platform: process.platform,
  electron: process.versions.electron
}));

/* ---------------- lifecycle ---------------- */
app.whenReady().then(() => {
  createWindow();
  globalShortcut.register('CommandOrControl+Alt+T', toggleVisible);

  const iconPath = path.join(__dirname, '..', 'build', 'tray.png');
  try {
    if (fs.existsSync(iconPath)) {
      tray = new Tray(nativeImage.createFromPath(iconPath));
      tray.setToolTip('치이카와 도트마을');
      tray.on('click', toggleVisible);
      tray.setContextMenu(Menu.buildFromTemplate([
        { label: '보이기/숨기기', click: toggleVisible },
        { label: '마을 크기…', click: () => { win.showInactive(); showMenu(); } },
        { type: 'separator' },
        { label: '종료', click: () => app.quit() }
      ]));
    }
  } catch (e) { }

  app.on('activate', () => { if (!win) createWindow(); else win.showInactive(); });
});

app.on('window-all-closed', () => { /* 오버레이는 계속 상주 */ });

app.on('will-quit', () => { globalShortcut.unregisterAll(); });
