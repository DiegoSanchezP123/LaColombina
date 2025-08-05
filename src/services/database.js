const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

class Database {
  constructor() {
    this.db = null;
    this.dbPath = path.join(process.env.HOME || process.env.USERPROFILE, 'colombina_pos.db');
  }

  async init() {
    return new Promise((resolve, reject) => {
      this.db = new sqlite3.Database(this.dbPath, (err) => {
        if (err) {
          console.error('Error opening database:', err);
          reject(err);
        } else {
          console.log('Connected to SQLite database');
          this.createTables()
            .then(() => this.createDefaultData())
            .then(() => resolve())
            .catch(reject);
        }
      });
    });
  }

  async createTables() {
    const tables = [
      // Tabla de usuarios
      `CREATE TABLE IF NOT EXISTS usuarios (
        id TEXT PRIMARY KEY,
        nombre TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        role TEXT NOT NULL CHECK (role IN ('garzon', 'admin')),
        activo INTEGER DEFAULT 1,
        fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP
      )`,

      // Tabla de productos
      `CREATE TABLE IF NOT EXISTS productos (
        id TEXT PRIMARY KEY,
        nombre TEXT NOT NULL,
        precio REAL NOT NULL CHECK (precio > 0),
        categoria TEXT NOT NULL CHECK (categoria IN ('cocina', 'barra')),
        tiempo_preparacion_estimado INTEGER DEFAULT 10,
        activo INTEGER DEFAULT 1,
        fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP
      )`,

      // Tabla de mesas
      `CREATE TABLE IF NOT EXISTS mesas (
        id TEXT PRIMARY KEY,
        identificador TEXT UNIQUE NOT NULL,
        zona TEXT NOT NULL CHECK (zona IN ('salon', 'terraza', 'balcon')),
        numero_en_zona INTEGER NOT NULL,
        posicion_x INTEGER DEFAULT 0,
        posicion_y INTEGER DEFAULT 0,
        estado TEXT DEFAULT 'disponible' CHECK (estado IN ('disponible', 'ocupada', 'cuenta_impresa')),
        hora_apertura_pedido DATETIME NULL,
        pedido_actual_detalle TEXT NULL,
        usuario_id TEXT NULL,
        fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (usuario_id) REFERENCES usuarios (id),
        UNIQUE (zona, numero_en_zona)
      )`,

      // Tabla de ventas (registro histórico)
      `CREATE TABLE IF NOT EXISTS ventas (
        id TEXT PRIMARY KEY,
        mesa_identificador TEXT NOT NULL,
        usuario_id TEXT NOT NULL,
        total REAL NOT NULL CHECK (total >= 0),
        fecha_apertura DATETIME NOT NULL,
        fecha_cierre DATETIME DEFAULT CURRENT_TIMESTAMP,
        detalle_pedido TEXT NOT NULL,
        metodo_pago TEXT DEFAULT 'efectivo',
        propina REAL DEFAULT 0,
        FOREIGN KEY (usuario_id) REFERENCES usuarios (id)
      )`,

      // Tabla de configuración del sistema
      `CREATE TABLE IF NOT EXISTS configuracion (
        clave TEXT PRIMARY KEY,
        valor TEXT NOT NULL,
        descripcion TEXT,
        fecha_modificacion DATETIME DEFAULT CURRENT_TIMESTAMP
      )`
    ];

    for (const tableSQL of tables) {
      await this.runQuery(tableSQL);
    }
  }

  async createDefaultData() {
    // Verificar si ya existe el usuario admin
    const existingAdmin = await this.getQuery(
      'SELECT id FROM usuarios WHERE email = ?', 
      ['admin@colombina.com']
    );

    if (!existingAdmin) {
      // Crear usuario administrador por defecto
      const hashedPassword = await bcrypt.hash('admin123', 10);
      await this.runQuery(
        `INSERT INTO usuarios (id, nombre, email, password, role) 
         VALUES (?, ?, ?, ?, ?)`,
        [uuidv4(), 'Administrador', 'admin@colombina.com', hashedPassword, 'admin']
      );

      // Crear usuario garzón por defecto
      const hashedPasswordGarzon = await bcrypt.hash('garzon123', 10);
      await this.runQuery(
        `INSERT INTO usuarios (id, nombre, email, password, role) 
         VALUES (?, ?, ?, ?, ?)`,
        [uuidv4(), 'Garzón Demo', 'garzon@colombina.com', hashedPasswordGarzon, 'garzon']
      );
    }

    // Crear productos de ejemplo si no existen
    const existingProducts = await this.getQuery('SELECT COUNT(*) as count FROM productos');
    if (existingProducts.count === 0) {
      const defaultProducts = [
        { id: uuidv4(), nombre: 'Café Americano', precio: 2500, categoria: 'barra', tiempo: 5 },
        { id: uuidv4(), nombre: 'Cappuccino', precio: 3500, categoria: 'barra', tiempo: 7 },
        { id: uuidv4(), nombre: 'Hamburguesa Clásica', precio: 15000, categoria: 'cocina', tiempo: 15 },
        { id: uuidv4(), nombre: 'Pizza Margherita', precio: 18000, categoria: 'cocina', tiempo: 20 },
        { id: uuidv4(), nombre: 'Ensalada César', precio: 12000, categoria: 'cocina', tiempo: 10 },
        { id: uuidv4(), nombre: 'Mojito', precio: 8000, categoria: 'barra', tiempo: 5 },
        { id: uuidv4(), nombre: 'Cerveza Nacional', precio: 4000, categoria: 'barra', tiempo: 2 },
        { id: uuidv4(), nombre: 'Pasta Carbonara', precio: 16000, categoria: 'cocina', tiempo: 18 }
      ];

      for (const product of defaultProducts) {
        await this.runQuery(
          `INSERT INTO productos (id, nombre, precio, categoria, tiempo_preparacion_estimado) 
           VALUES (?, ?, ?, ?, ?)`,
          [product.id, product.nombre, product.precio, product.categoria, product.tiempo]
        );
      }
    }

    // Crear mesas de ejemplo si no existen
    const existingTables = await this.getQuery('SELECT COUNT(*) as count FROM mesas');
    if (existingTables.count === 0) {
      const defaultTables = [
        // Salón
        { zona: 'salon', numeros: [1, 2, 3, 4, 5, 6, 7, 8] },
        // Terraza
        { zona: 'terraza', numeros: [1, 2, 3, 4, 5] },
        // Balcón
        { zona: 'balcon', numeros: [1, 2, 3] }
      ];

      for (const zoneData of defaultTables) {
        for (let i = 0; i < zoneData.numeros.length; i++) {
          const numero = zoneData.numeros[i];
          const identificador = `${zoneData.zona.charAt(0).toUpperCase()}${numero}`;
          
          await this.runQuery(
            `INSERT INTO mesas (id, identificador, zona, numero_en_zona, posicion_x, posicion_y) 
             VALUES (?, ?, ?, ?, ?, ?)`,
            [
              uuidv4(), 
              identificador, 
              zoneData.zona, 
              numero,
              (i % 4) * 150 + 50,  // Distribución en grid
              Math.floor(i / 4) * 120 + 50
            ]
          );
        }
      }
    }

    // Configuración por defecto
    const defaultConfig = [
      { clave: 'tiempo_limite_verde', valor: '15', descripcion: 'Tiempo en minutos para estado verde' },
      { clave: 'tiempo_limite_amarillo', valor: '25', descripcion: 'Tiempo en minutos para estado amarillo' },
      { clave: 'impresora_cocina', valor: '', descripcion: 'Nombre de la impresora de cocina' },
      { clave: 'impresora_barra', valor: '', descripcion: 'Nombre de la impresora de barra' },
      { clave: 'impresora_voucher', valor: '', descripcion: 'Nombre de la impresora de vouchers' }
    ];

    for (const config of defaultConfig) {
      await this.runQuery(
        `INSERT OR IGNORE INTO configuracion (clave, valor, descripcion) 
         VALUES (?, ?, ?)`,
        [config.clave, config.valor, config.descripcion]
      );
    }
  }

  runQuery(sql, params = []) {
    return new Promise((resolve, reject) => {
      this.db.run(sql, params, function(err) {
        if (err) {
          console.error('Error executing query:', err);
          reject(err);
        } else {
          resolve({ lastID: this.lastID, changes: this.changes });
        }
      });
    });
  }

  getQuery(sql, params = []) {
    return new Promise((resolve, reject) => {
      this.db.get(sql, params, (err, row) => {
        if (err) {
          console.error('Error executing get query:', err);
          reject(err);
        } else {
          resolve(row);
        }
      });
    });
  }

  allQuery(sql, params = []) {
    return new Promise((resolve, reject) => {
      this.db.all(sql, params, (err, rows) => {
        if (err) {
          console.error('Error executing all query:', err);
          reject(err);
        } else {
          resolve(rows);
        }
      });
    });
  }

  close() {
    return new Promise((resolve, reject) => {
      if (this.db) {
        this.db.close((err) => {
          if (err) {
            console.error('Error closing database:', err);
            reject(err);
          } else {
            console.log('Database connection closed');
            resolve();
          }
        });
      } else {
        resolve();
      }
    });
  }
}

// Instancia singleton de la base de datos
const database = new Database();

// Función para inicializar la base de datos
const initDatabase = async () => {
  await database.init();
  return database;
};

module.exports = { database, initDatabase };