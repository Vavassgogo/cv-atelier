// Narrow, explicit bridge between the page and the main process.
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  compile: (job) => ipcRenderer.invoke('compile', job),
  info: () => ipcRenderer.invoke('app:info'),
  saveProject: (payload) => ipcRenderer.invoke('project:save', payload),
  openProject: (filePath) => ipcRenderer.invoke('project:open', filePath),
  exportFile: (payload) => ipcRenderer.invoke('export:file', payload),
  pickPhoto: () => ipcRenderer.invoke('photo:pick'),
  showFile: (p) => ipcRenderer.invoke('show:file', p),
  openExternal: (url) => ipcRenderer.invoke('open:external', url),
  setDirty: (v) => ipcRenderer.send('dirty', v),
  on: (channel, fn) => {
    if (!['menu', 'open-file', 'engine:progress'].includes(channel)) return;
    ipcRenderer.on(channel, (_e, data) => fn(data));
  },
});
