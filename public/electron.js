const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const isDev = require('electron-is-dev');
const { initDatabase } = require('../src/services/database');

let mainWindow;

function createWindow() {
  // Crear la ventana principal del navegador
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 1000,
    minHeight: 700,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
      enableRemoteModule: true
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

// Eventos IPC para comunicación con el renderer
ipcMain.handle('app-version', () => {
  return app.getVersion();
});

ipcMain.handle('show-message-box', async (event, options) => {
  const result = await dialog.showMessageBox(mainWindow, options);
  return result;
});

// Manejar errores no capturados
process.on('uncaughtException', (error) => {
  console.error('Error no capturado:', error);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Promesa rechazada no manejada:', reason);
});