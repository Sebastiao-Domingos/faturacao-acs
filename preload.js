const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  // Empresa
  getEmpresa: () => ipcRenderer.invoke('get-empresa'),
  saveEmpresa: (data) => ipcRenderer.invoke('save-empresa', data),

  // Clientes
  getClientes: (search) => ipcRenderer.invoke('get-clientes', search),
  saveCliente: (data) => ipcRenderer.invoke('save-cliente', data),
  deleteCliente: (id) => ipcRenderer.invoke('delete-cliente', id),

  // Serviços
  getServicos: (search) => ipcRenderer.invoke('get-servicos', search),
  saveServico: (data) => ipcRenderer.invoke('save-servico', data),
  deleteServico: (id) => ipcRenderer.invoke('delete-servico', id),

  // Faturas
  getFaturas: (filters) => ipcRenderer.invoke('get-faturas', filters),
  getFatura: (id) => ipcRenderer.invoke('get-fatura', id),
  saveFatura: (data) => ipcRenderer.invoke('save-fatura', data),
  updateEstadoFatura: (data) => ipcRenderer.invoke('update-estado-fatura', data),
  deleteFatura: (id) => ipcRenderer.invoke('delete-fatura', id),

  // Dashboard
  getDashboard: () => ipcRenderer.invoke('get-dashboard'),

  // Window
  minimize: () => ipcRenderer.send('window-minimize'),
  maximize: () => ipcRenderer.send('window-maximize'),
  close: () => ipcRenderer.send('window-close'),
});
