const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  // General
  getAppVersion: () => ipcRenderer.invoke('app-version'),
  showMessageBox: (options) => ipcRenderer.invoke('show-message-box', options),

  // UserService
  user: {
    authenticate: (email, password) => ipcRenderer.invoke('user:authenticate', email, password),
    getAllUsers: () => ipcRenderer.invoke('user:getAllUsers'),
    getUserById: (id) => ipcRenderer.invoke('user:getUserById', id),
    createUser: (userData) => ipcRenderer.invoke('user:createUser', userData),
    updateUser: (id, userData) => ipcRenderer.invoke('user:updateUser', id, userData),
    changePassword: (id, currentPassword, newPassword) => ipcRenderer.invoke('user:changePassword', id, currentPassword, newPassword),
    deleteUser: (id) => ipcRenderer.invoke('user:deleteUser', id),
  },

  // ProductService
  product: {
    getAllProducts: () => ipcRenderer.invoke('product:getAllProducts'),
    getProductById: (id) => ipcRenderer.invoke('product:getProductById', id),
    createProduct: (productData) => ipcRenderer.invoke('product:createProduct', productData),
    updateProduct: (id, productData) => ipcRenderer.invoke('product:updateProduct', id, productData),
    deleteProduct: (id) => ipcRenderer.invoke('product:deleteProduct', id),
    getProductsStats: () => ipcRenderer.invoke('product:getProductsStats'),
  },

  // TableService
  table: {
    getAllTables: () => ipcRenderer.invoke('table:getAllTables'),
    updateTablePositions: (tables) => ipcRenderer.invoke('table:updateTablePositions', tables),
    openOrder: (tableId, userId) => ipcRenderer.invoke('table:openOrder', tableId, userId),
    closeOrder: (tableId, cart, paymentMethod, tip) => ipcRenderer.invoke('table:closeOrder', tableId, cart, paymentMethod, tip),
    updateOrderStatus: (tableId, cart) => ipcRenderer.invoke('table:updateOrderStatus', tableId, cart),
    printPreTicket: (tableId) => ipcRenderer.invoke('table:printPreTicket', tableId),
    getTablesWithStatus: () => ipcRenderer.invoke('table:getTablesWithStatus'),
    createTable: (tableData) => ipcRenderer.invoke('table:createTable', tableData),
    updateTablePosition: (tableId, x, y) => ipcRenderer.invoke('table:updateTablePosition', tableId, x, y),
    deleteTable: (tableId) => ipcRenderer.invoke('table:deleteTable', tableId),
    updateTableDetails: (tableId, details) => ipcRenderer.invoke('table:updateTableDetails', tableId, details),
  },

  // SalesService
  sales: {
    getDailyReport: (date) => ipcRenderer.invoke('sales:getDailyReport', date),
    getMonthlyReport: (year, month) => ipcRenderer.invoke('sales:getMonthlyReport', year, month),
    getAnnualReport: (year) => ipcRenderer.invoke('sales:getAnnualReport', year),
    getDateRangeReport: (startDate, endDate) => ipcRenderer.invoke('sales:getDateRangeReport', startDate, endDate),
  },

  // PrintService
  print: {
    testPrint: (printerName) => ipcRenderer.invoke('print:testPrint', printerName),
    getPrinters: () => ipcRenderer.invoke('print:getPrinters'),
  }
});
