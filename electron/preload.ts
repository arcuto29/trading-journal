import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('electronAPI', {
  // Window controls
  minimize: () => ipcRenderer.send('window:minimize'),
  maximize: () => ipcRenderer.send('window:maximize'),
  close: () => ipcRenderer.send('window:close'),

  // Database
  dbRun: (sql: string, ...params: any[]) => ipcRenderer.invoke('db:run', sql, params),
  dbGet: (sql: string, ...params: any[]) => ipcRenderer.invoke('db:get', sql, params),
  dbAll: (sql: string, ...params: any[]) => ipcRenderer.invoke('db:all', sql, params),

  // File system (export)
  saveDialog: (options: any) => ipcRenderer.invoke('dialog:save', options),
  writeFile: (path: string, data: string) => ipcRenderer.invoke('fs:write', path, data),
})
