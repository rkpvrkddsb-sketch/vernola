// Tells the page it runs as the Vernola desktop app and exposes the updater.
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('VERNOLA_DESKTOP', {
  platform: process.platform,
  store: process.mas ? 'mac-app-store' : (process.windowsStore ? 'microsoft-store' : ''),
  net: (url, opts) => ipcRenderer.invoke('ai:net', url, opts),
  updates: {
    get: () => ipcRenderer.invoke('upd:get'),
    check: () => ipcRenderer.invoke('upd:check'),
    setAuto: (on) => ipcRenderer.invoke('upd:setAuto', !!on),
    install: () => ipcRenderer.invoke('upd:install'),
    download: () => ipcRenderer.invoke('upd:download'),
    on: (cb) => { const f = (e, s) => cb(s); ipcRenderer.on('vernola:upd', f); return () => ipcRenderer.removeListener('vernola:upd', f); }
  }
});
