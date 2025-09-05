const { contextBridge } = require("electron");

// Expose safe APIs from Electron to your frontend
contextBridge.exposeInMainWorld("api", {
  ping: () => "pong",
});
