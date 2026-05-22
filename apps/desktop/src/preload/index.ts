import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electronAPI', {
  saveFile: (fileName: string, data: Buffer) =>
    ipcRenderer.invoke('save-file', { fileName, data }),
  printPage: () => ipcRenderer.invoke('print-page'),
  getAppVersion: () => ipcRenderer.invoke('get-app-version'),
  onNavigate: (callback: (path: string) => void) => {
    ipcRenderer.on('navigate', (_event, path) => callback(path));
  },
});
