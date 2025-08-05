const { ThermalPrinter, PrinterTypes, CharacterSet, BreakLine } = require('node-thermal-printer');
const { format } = require('date-fns');
const { database } = require('./database');

class PrintService {
  constructor() {
    this.printers = {
      cocina: null,
      barra: null,
      voucher: null
    };
    this.isInitialized = false;
  }

  async initialize() {
    try {
      // Obtener configuración de impresoras desde la base de datos
      const config = await this.getConfig();
      
      // Configurar impresoras si están definidas
      if (config.impresora_cocina) {
        this.printers.cocina = new ThermalPrinter({
          type: PrinterTypes.EPSON,
          interface: `printer:${config.impresora_cocina}`,
          characterSet: CharacterSet.PC858_MULTILINGUAL,
          removeSpecialCharacters: false,
          lineCharacter: "-",
          breakLine: BreakLine.WORD,
          options: {
            timeout: 5000
          }
        });
      }

      if (config.impresora_barra) {
        this.printers.barra = new ThermalPrinter({
          type: PrinterTypes.EPSON,
          interface: `printer:${config.impresora_barra}`,
          characterSet: CharacterSet.PC858_MULTILINGUAL,
          removeSpecialCharacters: false,
          lineCharacter: "-",
          breakLine: BreakLine.WORD,
          options: {
            timeout: 5000
          }
        });
      }

      if (config.impresora_voucher) {
        this.printers.voucher = new ThermalPrinter({
          type: PrinterTypes.EPSON,
          interface: `printer:${config.impresora_voucher}`,
          characterSet: CharacterSet.PC858_MULTILINGUAL,
          removeSpecialCharacters: false,
          lineCharacter: "-",
          breakLine: BreakLine.WORD,
          options: {
            timeout: 5000
          }
        });
      }

      this.isInitialized = true;
      console.log('Servicio de impresión inicializado correctamente');
    } catch (error) {
      console.error('Error al inicializar servicio de impresión:', error);
      this.isInitialized = false;
    }
  }

  async getConfig() {
    try {
      const configs = await database.allQuery(
        'SELECT clave, valor FROM configuracion WHERE clave LIKE "impresora_%"'
      );
      
      const configObj = {};
      configs.forEach(config => {
        configObj[config.clave] = config.valor;
      });
      
      return configObj;
    } catch (error) {
      console.error('Error al obtener configuración de impresoras:', error);
      return {};
    }
  }

  async printKitchenOrder(mesa, productos, usuario, isReprint = false) {
    try {
      if (!this.printers.cocina) {
        throw new Error('Impresora de cocina no configurada');
      }

      const printer = this.printers.cocina;
      const now = new Date();

      // Filtrar solo productos de cocina
      const kitchenProducts = productos.filter(p => p.categoria === 'cocina');
      
      if (kitchenProducts.length === 0) {
        return { success: true, message: 'No hay productos de cocina para imprimir' };
      }

      printer.clear();
      
      // Header
      printer.alignCenter();
      printer.setTextDoubleHeight();
      printer.println('COMANDA COCINA');
      printer.setTextNormal();
      if (isReprint) {
        printer.println('*** REIMPRESION ***');
      }
      printer.println('='.repeat(32));
      printer.newLine();

      // Información de la mesa
      printer.alignLeft();
      printer.setTextDoubleWidth();
      printer.println(`MESA: ${mesa.identificador}`);
      printer.setTextNormal();
      printer.println(`Garzon: ${usuario.nombre}`);
      printer.println(`Fecha: ${format(now, 'dd/MM/yyyy HH:mm:ss')}`);
      printer.println('-'.repeat(32));
      printer.newLine();

      // Productos
      printer.setTextDoubleHeight();
      printer.println('PRODUCTOS:');
      printer.setTextNormal();
      printer.newLine();

      kitchenProducts.forEach(producto => {
        printer.setTextDoubleWidth();
        printer.println(`${producto.cantidad}x ${producto.nombre}`);
        printer.setTextNormal();
        if (producto.observaciones) {
          printer.println(`Obs: ${producto.observaciones}`);
        }
        printer.newLine();
      });

      printer.println('-'.repeat(32));
      printer.println(`Total productos: ${kitchenProducts.reduce((sum, p) => sum + p.cantidad, 0)}`);
      printer.newLine();
      
      // Footer
      printer.alignCenter();
      printer.println('¡Buen servicio!');
      printer.newLine();
      printer.newLine();
      printer.cut();

      const isConnected = await printer.isPrinterConnected();
      if (!isConnected) {
        throw new Error('Impresora de cocina no conectada');
      }

      await printer.execute();
      
      return { 
        success: true, 
        message: `Comanda de cocina impresa para mesa ${mesa.identificador}`,
        productsCount: kitchenProducts.length
      };

    } catch (error) {
      console.error('Error al imprimir comanda de cocina:', error);
      throw new Error(`Error de impresión: ${error.message}`);
    }
  }

  async printBarOrder(mesa, productos, usuario, isReprint = false) {
    try {
      if (!this.printers.barra) {
        throw new Error('Impresora de barra no configurada');
      }

      const printer = this.printers.barra;
      const now = new Date();

      // Filtrar solo productos de barra
      const barProducts = productos.filter(p => p.categoria === 'barra');
      
      if (barProducts.length === 0) {
        return { success: true, message: 'No hay productos de barra para imprimir' };
      }

      printer.clear();
      
      // Header
      printer.alignCenter();
      printer.setTextDoubleHeight();
      printer.println('COMANDA BARRA');
      printer.setTextNormal();
      if (isReprint) {
        printer.println('*** REIMPRESION ***');
      }
      printer.println('='.repeat(32));
      printer.newLine();

      // Información de la mesa
      printer.alignLeft();
      printer.setTextDoubleWidth();
      printer.println(`MESA: ${mesa.identificador}`);
      printer.setTextNormal();
      printer.println(`Garzon: ${usuario.nombre}`);
      printer.println(`Fecha: ${format(now, 'dd/MM/yyyy HH:mm:ss')}`);
      printer.println('-'.repeat(32));
      printer.newLine();

      // Productos
      printer.setTextDoubleHeight();
      printer.println('BEBIDAS:');
      printer.setTextNormal();
      printer.newLine();

      barProducts.forEach(producto => {
        printer.setTextDoubleWidth();
        printer.println(`${producto.cantidad}x ${producto.nombre}`);
        printer.setTextNormal();
        if (producto.observaciones) {
          printer.println(`Obs: ${producto.observaciones}`);
        }
        printer.newLine();
      });

      printer.println('-'.repeat(32));
      printer.println(`Total bebidas: ${barProducts.reduce((sum, p) => sum + p.cantidad, 0)}`);
      printer.newLine();
      
      // Footer
      printer.alignCenter();
      printer.println('¡Buen servicio!');
      printer.newLine();
      printer.newLine();
      printer.cut();

      const isConnected = await printer.isPrinterConnected();
      if (!isConnected) {
        throw new Error('Impresora de barra no conectada');
      }

      await printer.execute();
      
      return { 
        success: true, 
        message: `Comanda de barra impresa para mesa ${mesa.identificador}`,
        productsCount: barProducts.length
      };

    } catch (error) {
      console.error('Error al imprimir comanda de barra:', error);
      throw new Error(`Error de impresión: ${error.message}`);
    }
  }

  async printCustomerBill(mesa, productos, usuario, propina = 0) {
    try {
      if (!this.printers.voucher) {
        throw new Error('Impresora de vouchers no configurada');
      }

      const printer = this.printers.voucher;
      const now = new Date();
      const subtotal = productos.reduce((sum, p) => sum + (p.precio * p.cantidad), 0);
      const total = subtotal + propina;

      printer.clear();
      
      // Header empresarial
      printer.alignCenter();
      printer.setTextDoubleHeight();
      printer.println('RESTAURANTE COLOMBINA');
      printer.setTextNormal();
      printer.println('NIT: 123.456.789-0');
      printer.println('Carrera 10 #20-30');
      printer.println('Tel: (601) 123-4567');
      printer.println('='.repeat(48));
      printer.newLine();

      // Información de la venta
      printer.alignLeft();
      printer.println(`Fecha: ${format(now, 'dd/MM/yyyy HH:mm:ss')}`);
      printer.println(`Mesa: ${mesa.identificador}`);
      printer.println(`Atendido por: ${usuario.nombre}`);
      if (mesa.hora_apertura_pedido) {
        const openTime = new Date(mesa.hora_apertura_pedido);
        const duration = Math.floor((now - openTime) / (1000 * 60));
        printer.println(`Tiempo de servicio: ${duration} min`);
      }
      printer.println('-'.repeat(48));
      printer.newLine();

      // Detalle de productos
      printer.println('DETALLE:');
      printer.println('-'.repeat(48));
      
      productos.forEach(producto => {
        const lineTotal = producto.precio * producto.cantidad;
        
        // Nombre del producto
        printer.println(producto.nombre);
        
        // Cantidad, precio unitario y total
        const line = `${producto.cantidad} x ${this.formatCurrency(producto.precio)} = ${this.formatCurrency(lineTotal)}`;
        printer.println(line);
        printer.newLine();
      });

      printer.println('-'.repeat(48));
      
      // Totales
      printer.alignRight();
      printer.println(`SUBTOTAL: ${this.formatCurrency(subtotal)}`);
      
      if (propina > 0) {
        printer.println(`PROPINA: ${this.formatCurrency(propina)}`);
        printer.println('-'.repeat(20));
      }
      
      printer.setTextDoubleHeight();
      printer.println(`TOTAL: ${this.formatCurrency(total)}`);
      printer.setTextNormal();
      printer.newLine();

      // Información adicional
      printer.alignCenter();
      printer.println('¡Gracias por su visita!');
      printer.println('Vuelva pronto');
      printer.newLine();
      printer.println('Sistema Colombina POS v2.0');
      printer.newLine();
      printer.newLine();
      printer.cut();

      const isConnected = await printer.isPrinterConnected();
      if (!isConnected) {
        throw new Error('Impresora de vouchers no conectada');
      }

      await printer.execute();
      
      return { 
        success: true, 
        message: `Voucher impreso para mesa ${mesa.identificador}`,
        total: total
      };

    } catch (error) {
      console.error('Error al imprimir voucher:', error);
      throw new Error(`Error de impresión: ${error.message}`);
    }
  }

  async printOrderUpdate(mesa, productosNuevos, usuario) {
    try {
      // Imprimir productos nuevos en cocina y barra según corresponda
      const results = [];

      const kitchenResult = await this.printKitchenOrder(mesa, productosNuevos, usuario);
      if (kitchenResult.productsCount > 0) {
        results.push(kitchenResult);
      }

      const barResult = await this.printBarOrder(mesa, productosNuevos, usuario);
      if (barResult.productsCount > 0) {
        results.push(barResult);
      }

      return {
        success: true,
        results: results,
        message: `Comandas actualizadas para mesa ${mesa.identificador}`
      };

    } catch (error) {
      console.error('Error al imprimir actualización de pedido:', error);
      throw error;
    }
  }

  formatCurrency(amount) {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0
    }).format(amount);
  }

  async testPrinter(printerType) {
    try {
      const printer = this.printers[printerType];
      
      if (!printer) {
        throw new Error(`Impresora ${printerType} no configurada`);
      }

      printer.clear();
      printer.alignCenter();
      printer.setTextDoubleHeight();
      printer.println('PRUEBA DE IMPRESION');
      printer.setTextNormal();
      printer.println('='.repeat(32));
      printer.newLine();
      printer.alignLeft();
      printer.println(`Impresora: ${printerType.toUpperCase()}`);
      printer.println(`Fecha: ${format(new Date(), 'dd/MM/yyyy HH:mm:ss')}`);
      printer.newLine();
      printer.alignCenter();
      printer.println('Prueba exitosa!');
      printer.newLine();
      printer.newLine();
      printer.cut();

      const isConnected = await printer.isPrinterConnected();
      if (!isConnected) {
        throw new Error(`Impresora ${printerType} no conectada`);
      }

      await printer.execute();
      
      return { 
        success: true, 
        message: `Prueba de impresión exitosa en ${printerType}` 
      };

    } catch (error) {
      console.error(`Error en prueba de impresora ${printerType}:`, error);
      throw error;
    }
  }

  async updatePrinterConfig(printerType, printerName) {
    try {
      const configKey = `impresora_${printerType}`;
      
      await database.runQuery(
        'INSERT OR REPLACE INTO configuracion (clave, valor) VALUES (?, ?)',
        [configKey, printerName]
      );

      // Reinicializar el servicio con la nueva configuración
      await this.initialize();

      return { 
        success: true, 
        message: `Configuración de impresora ${printerType} actualizada` 
      };

    } catch (error) {
      console.error('Error al actualizar configuración de impresora:', error);
      throw error;
    }
  }

  async getAvailablePrinters() {
    try {
      // En un entorno real, esto consultaría las impresoras disponibles del sistema
      // Por ahora, devolvemos una lista de ejemplo
      return [
        { name: 'EPSON TM-T88V (Cocina)', type: 'thermal' },
        { name: 'EPSON TM-T88V (Barra)', type: 'thermal' },
        { name: 'EPSON TM-T88V (Voucher)', type: 'thermal' },
        { name: 'Microsoft Print to PDF', type: 'pdf' }
      ];
    } catch (error) {
      console.error('Error al obtener impresoras disponibles:', error);
      return [];
    }
  }

  getStatus() {
    return {
      initialized: this.isInitialized,
      printers: {
        cocina: !!this.printers.cocina,
        barra: !!this.printers.barra,
        voucher: !!this.printers.voucher
      }
    };
  }
}

// Instancia singleton
const printService = new PrintService();

module.exports = printService;