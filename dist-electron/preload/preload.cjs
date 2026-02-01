"use strict";
const electron = require("electron");
electron.contextBridge.exposeInMainWorld("electronAPI", {
  // Window controls
  minimizeWindow: () => electron.ipcRenderer.invoke("window-minimize"),
  maximizeWindow: () => electron.ipcRenderer.invoke("window-maximize"),
  closeWindow: () => electron.ipcRenderer.invoke("window-close"),
  isMaximized: () => electron.ipcRenderer.invoke("window-is-maximized"),
  onWindowStateChange: (callback) => {
    electron.ipcRenderer.on("window-state-changed", (_, isMaximized) => callback(isMaximized));
  }
});
