// Puente seguro entre la ventana del editor y el sistema (abrir y guardar archivos)
const { contextBridge, ipcRenderer, webUtils } = require('electron');

// rutas de los archivos que se sueltan en la ventana: se leen aquí, porque un File no cruza el puente
let dropPaths = [];
window.addEventListener('drop', e => {
  try { dropPaths = [...((e.dataTransfer && e.dataTransfer.files) || [])].map(f => { try { return webUtils.getPathForFile(f) || ''; } catch (er) { return ''; } }); } catch (er) { dropPaths = []; }
}, true);

contextBridge.exposeInMainWorld('pliego', {
  desktop: true,
  openDialog: () => ipcRenderer.invoke('open-dialog'),
  saveFile: (opts) => ipcRenderer.invoke('save-file', opts),
  savePdfFile: (payload) => ipcRenderer.invoke('pliego:save-pdf-file', payload),
  unlockPdfFile: (payload) => ipcRenderer.invoke('pliego:unlock-pdf-file', payload),
  readFile: (p) => ipcRenderer.invoke('pliego:read-file', p),
  // ruta en disco de un archivo arrastrado a la ventana (para que «Guardar» escriba en el mismo archivo)
  dropPaths: () => dropPaths.slice(),
  pickWordlist: () => ipcRenderer.invoke('pliego:pick-wordlist'),
  writeFile: (path, data) => ipcRenderer.invoke('write-file', { path, data }),
  reveal: (path) => ipcRenderer.invoke('reveal', path),
  onOpenFiles: (cb) => ipcRenderer.on('open-files', (_e, files) => cb(files)),
  ready: () => ipcRenderer.send('renderer-ready'),
  getPrinters: (refresh) => ipcRenderer.invoke('pliego:get-printers', !!refresh),
  silentPrint: (options) => ipcRenderer.invoke('pliego:silent-print', options),
  onPrintJob: (cb) => ipcRenderer.on('print-job', (_e, bytes, layout) => cb(bytes, layout)),
  printWindowReady: () => ipcRenderer.send('print-window-ready'),
  printRendered: () => ipcRenderer.send('print-rendered')
});
