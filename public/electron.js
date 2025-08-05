const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const isDev = process.env.ELECTRON_IS_DEV === 'true';
const { initDatabase } = require('../src/services/database');

// Importar servicios
const userService = require('../src/services/userService');
const productService = require('../src/services/productService');
const tableService = require('../src/services/tableService');
const salesService = require('../src/services/salesService');
const printService = require('../src/services/printService');


let mainWindow;

function createWindow() {
  // Crear la ventana principal del navegador
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 1000,
    minHeight: 700,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    },
    icon: path.join(__dirname, 'icon.png'), // Agregar icono después
    show: false
  });

  // Cargar la aplicación React
  const startUrl = isDev 
    ? 'http://localhost:3000' 
    : `file://${path.join(__dirname, '../build/index.html')}`;
  
  mainWindow.loadURL(startUrl);

  // Mostrar la ventana cuando esté lista
  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
    
    // Abrir DevTools solo en desarrollo
    if (isDev) {
      mainWindow.webContents.openDevTools();
    }
  });

  // Evento cuando la ventana se cierra
  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// Este método se ejecuta cuando Electron ha terminado de inicializarse
app.whenReady().then(async () => {
  // Inicializar la base de datos
  try {
    await initDatabase();
    console.log('Base de datos inicializada correctamente');
  } catch (error) {
    console.error('Error al inicializar la base de datos:', error);
    dialog.showErrorBox('Error de Base de Datos', 
      'No se pudo inicializar la base de datos. La aplicación se cerrará.');
    app.quit();
    return;
  }

  createWindow();

  app.on('activate', () => {
    // En macOS es común recrear la ventana cuando se hace clic en el icono del dock
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

// Salir cuando todas las ventanas estén cerradas
app.on('window-all-closed', () => {
  // En macOS es común que las aplicaciones permanezcan activas incluso sin ventanas
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// --- Manejadores IPC para comunicación con el renderer ---

// General
ipcMain.handle('app-version', () => {
  return app.getVersion();
});

ipcMain.handle('show-message-box', async (event, options) => {
  const result = await dialog.showMessageBox(mainWindow, options);
  return result;
});

// UserService
ipcMain.handle('user:authenticate', async (event, email, password) => {
  return await userService.authenticate(email, password);
});
ipcMain.handle('user:getAllUsers', async () => {
  return await userService.getAllUsers();
});
ipcMain.handle('user:getUserById', async (event, id) => {
  return await userService.getUserById(id);
});
ipcMain.handle('user:createUser', async (event, userData) => {
  return await userService.createUser(userData);
});
ipcMain.handle('user:updateUser', async (event, id, userData) => {
  return await userService.updateUser(id, userData);
});
ipcMain.handle('user:changePassword', async (event, id, currentPassword, newPassword) => {
  return await userService.changePassword(id, currentPassword, newPassword);
});
ipcMain.handle('user:deleteUser', async (event, id) => {
  return await userService.deleteUser(id);
});

// ProductService
ipcMain.handle('product:getAllProducts', async () => {
  return await productService.getAllProducts();
});
ipcMain.handle('product:getProductById', async (event, id) => {
  return await productService.getProductById(id);
});
ipcMain.handle('product:createProduct', async (event, productData) => {
  return await productService.createProduct(productData);
});
ipcMain.handle('product:updateProduct', async (event, id, productData) => {
  return await productService.updateProduct(id, productData);
});
ipcMain.handle('product:deleteProduct', async (event, id) => {
  return await productService.deleteProduct(id);
});
ipcMain.handle('product:getProductsStats', async () => {
  return await productService.getProductsStats();
});

// TableService
ipcMain.handle('table:getAllTables', async () => {
  return await tableService.getAllTables();
});
ipcMain.handle('table:updateTablePositions', async (event, tables) => {
  return await tableService.updateTablePositions(tables);
});
ipcMain.handle('table:openOrder', async (event, tableId, userId) => {
  return await tableService.openTable(tableId, userId);
});
ipcMain.handle('table:closeOrder', async (event, tableId, cart, paymentMethod, tip) => {
  return await tableService.closeTable(tableId, cart, paymentMethod, tip);
});
ipcMain.handle('table:updateOrderStatus', async (event, tableId, cart) => {
  return await tableService.updateTableOrder(tableId, cart);
});
ipcMain.handle('table:printPreTicket', async (event, tableId) => {
  return await tableService.printBill(tableId);
});
ipcMain.handle('table:getTablesWithStatus', async () => {
  return await tableService.getAllTables(); // Ajustado para devolver todas las mesas
});
ipcMain.handle('table:createTable', async (event, tableData) => {
  return await tableService.createTable(tableData);
});
ipcMain.handle('table:updateTablePosition', async (event, tableId, x, y) => {
  return await tableService.updateTablePosition(tableId, x, y);
});
ipcMain.handle('table:deleteTable', async (event, tableId) => {
  return await tableService.deleteTable(tableId);
});
ipcMain.handle('table:updateTableDetails', async (event, tableId, details) => {
  return await tableService.updateTableDetails(tableId, details);
});

// SalesService
ipcMain.handle('sales:getDailyReport', async (event, date) => {
  return await salesService.getDailyReport(date);
});
ipcMain.handle('sales:getMonthlyReport', async (event, year, month) => {
  return await salesService.getMonthlyReport(year, month);
});
ipcMain.handle('sales:getAnnualReport', async (event, year) => {
  return await salesService.getAnnualReport(year);
});
ipcMain.handle('sales:getDateRangeReport', async (event, startDate, endDate) => {
  return await salesService.getDateRangeReport(startDate, endDate);
});


// PrintService
ipcMain.handle('print:testPrint', async (event, printerName) => {
  return await printService.testPrint(printerName);
});
ipcMain.handle('print:getPrinters', async () => {
  return await printService.getPrinters();
});


// Manejar errores no capturados
process.on('uncaughtException', (error) => {
  console.error('Error no capturado:', error);
  dialog.showErrorBox('Error Crítico', 
    'Ha ocurrido un error inesperado. La aplicación podría necesitar reiniciarse.\n\n' + error.message);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Promesa rechazada no manejada:', reason);
});
