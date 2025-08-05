const { database } = require('./database');
const { format, startOfDay, endOfDay, startOfMonth, endOfMonth } = require('date-fns');

class SalesService {
  // Obtener todas las ventas
  async getAllSales(page = 1, limit = 50) {
    try {
      const offset = (page - 1) * limit;
      
      const sales = await database.allQuery(
        `SELECT v.*, u.nombre as usuario_nombre 
         FROM ventas v 
         JOIN usuarios u ON v.usuario_id = u.id 
         ORDER BY v.fecha_cierre DESC 
         LIMIT ? OFFSET ?`,
        [limit, offset]
      );
      
      return sales.map(sale => ({
        ...sale,
        detalle_pedido: JSON.parse(sale.detalle_pedido)
      }));
    } catch (error) {
      throw new Error(`Error al obtener ventas: ${error.message}`);
    }
  }

  // Obtener venta por ID
  async getSaleById(id) {
    try {
      const sale = await database.getQuery(
        `SELECT v.*, u.nombre as usuario_nombre 
         FROM ventas v 
         JOIN usuarios u ON v.usuario_id = u.id 
         WHERE v.id = ?`,
        [id]
      );
      
      if (sale) {
        sale.detalle_pedido = JSON.parse(sale.detalle_pedido);
      }
      
      return sale;
    } catch (error) {
      throw new Error(`Error al obtener venta: ${error.message}`);
    }
  }

  // Obtener ventas por rango de fechas
  async getSalesByDateRange(startDate, endDate) {
    try {
      const sales = await database.allQuery(
        `SELECT v.*, u.nombre as usuario_nombre 
         FROM ventas v 
         JOIN usuarios u ON v.usuario_id = u.id 
         WHERE DATE(v.fecha_cierre) BETWEEN DATE(?) AND DATE(?) 
         ORDER BY v.fecha_cierre DESC`,
        [startDate, endDate]
      );
      
      return sales.map(sale => ({
        ...sale,
        detalle_pedido: JSON.parse(sale.detalle_pedido)
      }));
    } catch (error) {
      throw new Error(`Error al obtener ventas por fecha: ${error.message}`);
    }
  }

  // Obtener ventas del día actual
  async getTodaySales() {
    try {
      const today = format(new Date(), 'yyyy-MM-dd');
      return await this.getSalesByDateRange(today, today);
    } catch (error) {
      throw new Error(`Error al obtener ventas del día: ${error.message}`);
    }
  }

  // Obtener ventas del mes actual
  async getThisMonthSales() {
    try {
      const now = new Date();
      const startDate = format(startOfMonth(now), 'yyyy-MM-dd');
      const endDate = format(endOfMonth(now), 'yyyy-MM-dd');
      
      return await this.getSalesByDateRange(startDate, endDate);
    } catch (error) {
      throw new Error(`Error al obtener ventas del mes: ${error.message}`);
    }
  }

  // Obtener ventas por usuario
  async getSalesByUser(userId, startDate, endDate) {
    try {
      let query = `
        SELECT v.*, u.nombre as usuario_nombre 
        FROM ventas v 
        JOIN usuarios u ON v.usuario_id = u.id 
        WHERE v.usuario_id = ?
      `;
      let params = [userId];

      if (startDate && endDate) {
        query += ' AND DATE(v.fecha_cierre) BETWEEN DATE(?) AND DATE(?)';
        params.push(startDate, endDate);
      }

      query += ' ORDER BY v.fecha_cierre DESC';

      const sales = await database.allQuery(query, params);
      
      return sales.map(sale => ({
        ...sale,
        detalle_pedido: JSON.parse(sale.detalle_pedido)
      }));
    } catch (error) {
      throw new Error(`Error al obtener ventas por usuario: ${error.message}`);
    }
  }

  // Obtener ventas por mesa
  async getSalesByTable(mesaIdentificador, startDate, endDate) {
    try {
      let query = `
        SELECT v.*, u.nombre as usuario_nombre 
        FROM ventas v 
        JOIN usuarios u ON v.usuario_id = u.id 
        WHERE v.mesa_identificador = ?
      `;
      let params = [mesaIdentificador];

      if (startDate && endDate) {
        query += ' AND DATE(v.fecha_cierre) BETWEEN DATE(?) AND DATE(?)';
        params.push(startDate, endDate);
      }

      query += ' ORDER BY v.fecha_cierre DESC';

      const sales = await database.allQuery(query, params);
      
      return sales.map(sale => ({
        ...sale,
        detalle_pedido: JSON.parse(sale.detalle_pedido)
      }));
    } catch (error) {
      throw new Error(`Error al obtener ventas por mesa: ${error.message}`);
    }
  }

  // Reportes y estadísticas

  // Resumen de ventas diarias
  async getDailySalesReport(date) {
    try {
      const targetDate = date || format(new Date(), 'yyyy-MM-dd');
      
      const summary = await database.getQuery(`
        SELECT 
          COUNT(*) as total_ventas,
          SUM(total) as total_ingresos,
          SUM(propina) as total_propinas,
          AVG(total) as venta_promedio,
          MIN(total) as venta_minima,
          MAX(total) as venta_maxima
        FROM ventas 
        WHERE DATE(fecha_cierre) = DATE(?)
      `, [targetDate]);

      const salesByUser = await database.allQuery(`
        SELECT 
          u.nombre,
          COUNT(*) as cantidad_ventas,
          SUM(v.total) as total_ventas,
          SUM(v.propina) as total_propinas
        FROM ventas v
        JOIN usuarios u ON v.usuario_id = u.id
        WHERE DATE(v.fecha_cierre) = DATE(?)
        GROUP BY v.usuario_id, u.nombre
        ORDER BY total_ventas DESC
      `, [targetDate]);

      const salesByTable = await database.allQuery(`
        SELECT 
          mesa_identificador,
          COUNT(*) as cantidad_ventas,
          SUM(total) as total_ventas
        FROM ventas 
        WHERE DATE(fecha_cierre) = DATE(?)
        GROUP BY mesa_identificador
        ORDER BY total_ventas DESC
      `, [targetDate]);

      return {
        fecha: targetDate,
        resumen: summary,
        porUsuario: salesByUser,
        porMesa: salesByTable
      };
    } catch (error) {
      throw new Error(`Error al generar reporte diario: ${error.message}`);
    }
  }

  // Resumen de ventas mensuales
  async getMonthlySalesReport(year, month) {
    try {
      const targetDate = `${year}-${month.toString().padStart(2, '0')}`;
      
      const summary = await database.getQuery(`
        SELECT 
          COUNT(*) as total_ventas,
          SUM(total) as total_ingresos,
          SUM(propina) as total_propinas,
          AVG(total) as venta_promedio
        FROM ventas 
        WHERE strftime('%Y-%m', fecha_cierre) = ?
      `, [targetDate]);

      const dailySales = await database.allQuery(`
        SELECT 
          DATE(fecha_cierre) as fecha,
          COUNT(*) as cantidad_ventas,
          SUM(total) as total_ventas,
          SUM(propina) as total_propinas
        FROM ventas 
        WHERE strftime('%Y-%m', fecha_cierre) = ?
        GROUP BY DATE(fecha_cierre)
        ORDER BY fecha
      `, [targetDate]);

      return {
        periodo: targetDate,
        resumen: summary,
        ventasDiarias: dailySales
      };
    } catch (error) {
      throw new Error(`Error al generar reporte mensual: ${error.message}`);
    }
  }

  // Productos más vendidos
  async getTopSellingProducts(startDate, endDate, limit = 10) {
    try {
      // Esta función requiere analizar el JSON de detalle_pedido
      // Por ahora simulamos la funcionalidad
      const sales = await this.getSalesByDateRange(startDate, endDate);
      
      const productSales = {};
      
      sales.forEach(sale => {
        sale.detalle_pedido.forEach(item => {
          if (!productSales[item.id]) {
            productSales[item.id] = {
              id: item.id,
              nombre: item.nombre,
              precio: item.precio,
              categoria: item.categoria,
              cantidad_vendida: 0,
              total_ingresos: 0
            };
          }
          
          productSales[item.id].cantidad_vendida += item.cantidad;
          productSales[item.id].total_ingresos += item.precio * item.cantidad;
        });
      });

      return Object.values(productSales)
        .sort((a, b) => b.cantidad_vendida - a.cantidad_vendida)
        .slice(0, limit);
    } catch (error) {
      throw new Error(`Error al obtener productos más vendidos: ${error.message}`);
    }
  }

  // Horas pico de ventas
  async getPeakHours(startDate, endDate) {
    try {
      const hourlyStats = await database.allQuery(`
        SELECT 
          strftime('%H', fecha_cierre) as hora,
          COUNT(*) as cantidad_ventas,
          SUM(total) as total_ventas,
          AVG(total) as venta_promedio
        FROM ventas 
        WHERE DATE(fecha_cierre) BETWEEN DATE(?) AND DATE(?)
        GROUP BY strftime('%H', fecha_cierre)
        ORDER BY cantidad_ventas DESC
      `, [startDate, endDate]);

      return hourlyStats;
    } catch (error) {
      throw new Error(`Error al obtener horas pico: ${error.message}`);
    }
  }

  // Método de pago más usado
  async getPaymentMethodStats(startDate, endDate) {
    try {
      const paymentStats = await database.allQuery(`
        SELECT 
          metodo_pago,
          COUNT(*) as cantidad_ventas,
          SUM(total) as total_ventas,
          AVG(total) as venta_promedio
        FROM ventas 
        WHERE DATE(fecha_cierre) BETWEEN DATE(?) AND DATE(?)
        GROUP BY metodo_pago
        ORDER BY cantidad_ventas DESC
      `, [startDate, endDate]);

      return paymentStats;
    } catch (error) {
      throw new Error(`Error al obtener estadísticas de métodos de pago: ${error.message}`);
    }
  }

  // Tiempo promedio de servicio
  async getAverageServiceTime(startDate, endDate) {
    try {
      const serviceStats = await database.allQuery(`
        SELECT 
          AVG((julianday(fecha_cierre) - julianday(fecha_apertura)) * 24 * 60) as tiempo_promedio_minutos,
          MIN((julianday(fecha_cierre) - julianday(fecha_apertura)) * 24 * 60) as tiempo_minimo_minutos,
          MAX((julianday(fecha_cierre) - julianday(fecha_apertura)) * 24 * 60) as tiempo_maximo_minutos
        FROM ventas 
        WHERE DATE(fecha_cierre) BETWEEN DATE(?) AND DATE(?)
        AND fecha_apertura IS NOT NULL
      `, [startDate, endDate]);

      return serviceStats[0];
    } catch (error) {
      throw new Error(`Error al calcular tiempo promedio de servicio: ${error.message}`);
    }
  }

  // Exportar datos para backup o análisis
  async exportSalesData(startDate, endDate, format = 'json') {
    try {
      const sales = await this.getSalesByDateRange(startDate, endDate);
      
      if (format === 'csv') {
        // Convertir a CSV básico
        const headers = ['ID', 'Mesa', 'Usuario', 'Total', 'Propina', 'Método de Pago', 'Fecha Cierre'];
        const csvData = [
          headers.join(','),
          ...sales.map(sale => [
            sale.id,
            sale.mesa_identificador,
            sale.usuario_nombre,
            sale.total,
            sale.propina,
            sale.metodo_pago,
            sale.fecha_cierre
          ].join(','))
        ].join('\n');
        
        return csvData;
      }
      
      return sales; // JSON por defecto
    } catch (error) {
      throw new Error(`Error al exportar datos de ventas: ${error.message}`);
    }
  }
}

module.exports = new SalesService();