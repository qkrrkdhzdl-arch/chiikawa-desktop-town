'use strict';
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('chiikawa', {
  isElectron: true,
  platform: process.platform,
  scan: () => ipcRenderer.invoke('scan'),
  trash: (paths) => ipcRenderer.invoke('trash', paths),
  purge: (paths) => ipcRenderer.invoke('purge', paths),
  setIgnore: (ignore) => ipcRenderer.send('overlay:ignore', !!ignore),
  setHeight: (h) => ipcRenderer.invoke('overlay:height', h),
  openMenu: () => ipcRenderer.send('menu'),
  info: () => ipcRenderer.invoke('app:info'),
  onReset: (cb) => ipcRenderer.on('town:reset', () => cb())
});
