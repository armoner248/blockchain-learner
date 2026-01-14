const { contextBridge } = require('electron');

// Expose any needed APIs
contextBridge.exposeInMainWorld('electronAPI', {
  platform: process.platform,
});

