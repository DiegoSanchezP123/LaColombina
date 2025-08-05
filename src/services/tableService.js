const { database } = require('./database');
const { v4: uuidv4 } = require('uuid');
const { format, differenceInMinutes } = require('date-fns');

class TableService {
  // Obtener todas las mesas
  async getAllTables() {
    try {
      const tables = await database.allQuery(
        `SELECT m.*, u.nombre as usuario_nombre 
         FROM mesas m 
         LEFT JOIN usuarios u ON m.usuario_id = u.id 
         ORDER BY m.zona, m.numero_en_zona`
      );
      
      return tables.map(table => ({
        ...table,
        pedido_actual_detalle: table.pedido_actual_detalle ? 
          JSON.parse(table.pedido_actual_detalle) : null
      }));
    } catch (error) {
      throw new Error(`Error al obtener mesas: ${error.message}`);
    }
  }

  // Obtener mesas por zona
  async getTablesByZone(zona) {
    try {
      const tables = await database.allQuery(
        `SELECT m.*, u.nombre as usuario_nombre 
         FROM mesas m 
         LEFT JOIN usuarios u ON m.usuario_id = u.id 
         WHERE m.zona = ? 
         ORDER BY m.numero_en_zona`,
        [zona]
      );
      
      return tables.map(table => ({
        ...table,
        pedido_actual_detalle: table.pedido_actual_detalle ? 
          JSON.parse(table.pedido_actual_detalle) : null
      }));
    } catch (error) {
      throw new Error(`Error al obtener mesas de la zona: ${error.message}`);
    }
  }

  // Obtener mesa por ID
  async getTableById(id) {
    try {
      const table = await database.getQuery(
        `SELECT m.*, u.nombre as usuario_nombre 
         FROM mesas m 
         LEFT JOIN usuarios u ON m.usuario_id = u.id 
         WHERE m.id = ?`,
        [id]
      );
      
      if (table && table.pedido_actual_detalle) {
        table.pedido_actual_detalle = JSON.parse(table.pedido_actual_detalle);
      }
      
      return table;
    } catch (error) {
      throw new Error(`Error al obtener mesa: ${error.message}`);
    }
  }

  // Crear nueva mesa
  async createTable(tableData) {
    try {
      const { zona, numero_en_zona, posicion_x = 0, posicion_y = 0 } = tableData;
      
      // Verificar que no exista otra mesa con el mismo número en la zona
      const existingTable = await database.getQuery(
        'SELECT id FROM mesas WHERE zona = ? AND numero_en_zona = ?',
        [zona, numero_en_zona]
      );

      if (existingTable) {
        throw new Error(`Ya existe una mesa ${numero_en_zona} en ${zona}`);
      }

      const identificador = `${zona.charAt(0).toUpperCase()}${numero_en_zona}`;
      const tableId = uuidv4();
      
      await database.runQuery(
        `INSERT INTO mesas (id, identificador, zona, numero_en_zona, posicion_x, posicion_y) 
         VALUES (?, ?, ?, ?, ?, ?)`,
        [tableId, identificador, zona, numero_en_zona, posicion_x, posicion_y]
      );

      return await this.getTableById(tableId);
    } catch (error) {
      throw new Error(`Error al crear mesa: ${error.message}`);
    }
  }

  // Actualizar posición de mesa (para el editor de planos)
  async updateTablePosition(id, posicion_x, posicion_y) {
    try {
      await database.runQuery(
        'UPDATE mesas SET posicion_x = ?, posicion_y = ? WHERE id = ?',
        [posicion_x, posicion_y, id]
      );
      
      return await this.getTableById(id);
    } catch (error) {
      throw new Error(`Error al actualizar posición de mesa: ${error.message}`);
    }
  }

  // Actualizar detalles de mesa (número, zona)
  async updateTableDetails(id, details) {
    try {
      const { zona, numero_en_zona } = details;

      // Verificar que la mesa no esté ocupada
      const currentTable = await this.getTableById(id);
      if (currentTable.estado !== 'disponible') {
        throw new Error('Solo se pueden editar mesas disponibles.');
      }

      // Verificar que el nuevo número no exista en la nueva zona
      const existingTable = await database.getQuery(
        'SELECT id FROM mesas WHERE zona = ? AND numero_en_zona = ? AND id != ?',
        [zona, numero_en_zona, id]
      );

      if (existingTable) {
        throw new Error(`Ya existe una mesa con el número ${numero_en_zona} en la zona ${zona}.`);
      }

      const identificador = `${zona.charAt(0).toUpperCase()}${numero_en_zona}`;
      
      await database.runQuery(
        'UPDATE mesas SET zona = ?, numero_en_zona = ?, identificador = ? WHERE id = ?',
        [zona, numero_en_zona, identificador, id]
      );
      
      return await this.getTableById(id);
    } catch (error) {
      throw new Error(`Error al actualizar detalles de la mesa: ${error.message}`);
    }
  }

  // Abrir mesa (iniciar pedido)
  async openTable(id, usuarioId) {
    try {
      const table = await this.getTableById(id);
      
      if (!table) {
        throw new Error('Mesa no encontrada');
      }

      if (table.estado !== 'disponible') {
        throw new Error('La mesa no está disponible');
      }

      const now = new Date().toISOString();
      
      await database.runQuery(
        `UPDATE mesas SET 
         estado = 'ocupada', 
         hora_apertura_pedido = ?, 
         usuario_id = ?, 
         pedido_actual_detalle = '[]' 
         WHERE id = ?`,
        [now, usuarioId, id]
      );

      return await this.getTableById(id);
    } catch (error) {
      throw new Error(`Error al abrir mesa: ${error.message}`);
    }
  }

  // Actualizar pedido de mesa
  async updateTableOrder(id, pedidoDetalle) {
    try {
      const table = await this.getTableById(id);
      
      if (!table) {
        throw new Error('Mesa no encontrada');
      }

      if (table.estado === 'disponible') {
        throw new Error('La mesa debe estar abierta para actualizar el pedido');
      }

      await database.runQuery(
        'UPDATE mesas SET pedido_actual_detalle = ? WHERE id = ?',
        [JSON.stringify(pedidoDetalle), id]
      );

      return await this.getTableById(id);
    } catch (error) {
      throw new Error(`Error al actualizar pedido: ${error.message}`);
    }
  }

  // Imprimir cuenta (cambiar estado a cuenta_impresa)
  async printBill(id) {
    try {
      const table = await this.getTableById(id);
      
      if (!table) {
        throw new Error('Mesa no encontrada');
      }

      if (table.estado !== 'ocupada') {
        throw new Error('La mesa debe estar ocupada para imprimir la cuenta');
      }

      await database.runQuery(
        'UPDATE mesas SET estado = ? WHERE id = ?',
        ['cuenta_impresa', id]
      );

      return await this.getTableById(id);
    } catch (error) {
      throw new Error(`Error al imprimir cuenta: ${error.message}`);
    }
  }

  // Reabrir mesa (de cuenta_impresa a ocupada)
  async reopenTable(id) {
    try {
      const table = await this.getTableById(id);
      
      if (!table) {
        throw new Error('Mesa no encontrada');
      }

      if (table.estado !== 'cuenta_impresa') {
        throw new Error('Solo se pueden reabrir mesas con cuenta impresa');
      }

      await database.runQuery(
        'UPDATE mesas SET estado = ? WHERE id = ?',
        ['ocupada', id]
      );

      return await this.getTableById(id);
    } catch (error) {
      throw new Error(`Error al reabrir mesa: ${error.message}`);
    }
  }

  // Cerrar mesa (guardar venta y limpiar mesa)
  async closeTable(id, metodoPago = 'efectivo', propina = 0) {
    try {
      const table = await this.getTableById(id);
      
      if (!table) {
        throw new Error('Mesa no encontrada');
      }

      if (table.estado === 'disponible') {
        throw new Error('La mesa ya está disponible');
      }

      // Calcular total del pedido
      const pedido = table.pedido_actual_detalle || [];
      const total = pedido.reduce((sum, item) => sum + (item.precio * item.cantidad), 0);

      // Guardar venta en histórico
      const ventaId = uuidv4();
      await database.runQuery(
        `INSERT INTO ventas 
         (id, mesa_identificador, usuario_id, total, fecha_apertura, detalle_pedido, metodo_pago, propina) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          ventaId,
          table.identificador,
          table.usuario_id,
          total,
          table.hora_apertura_pedido,
          JSON.stringify(pedido),
          metodoPago,
          propina
        ]
      );

      // Limpiar y cerrar mesa
      await database.runQuery(
        `UPDATE mesas SET 
         estado = 'disponible', 
         hora_apertura_pedido = NULL, 
         pedido_actual_detalle = NULL, 
         usuario_id = NULL 
         WHERE id = ?`,
        [id]
      );

      return { 
        ventaId, 
        total: total + propina, 
        table: await this.getTableById(id) 
      };
    } catch (error) {
      throw new Error(`Error al cerrar mesa: ${error.message}`);
    }
  }

  // Eliminar mesa
  async deleteTable(id) {
    try {
      const table = await this.getTableById(id);
      
      if (!table) {
        throw new Error('Mesa no encontrada');
      }

      if (table.estado !== 'disponible') {
        throw new Error('No se puede eliminar una mesa ocupada');
      }

      await database.runQuery('DELETE FROM mesas WHERE id = ?', [id]);
      
      return { success: true };
    } catch (error) {
      throw new Error(`Error al eliminar mesa: ${error.message}`);
    }
  }

  // Obtener estado de mesa con información de tiempo
  async getTableStatus(id) {
    try {
      const table = await this.getTableById(id);
      
      if (!table) {
        throw new Error('Mesa no encontrada');
      }

      let status = {
        id: table.id,
        identificador: table.identificador,
        estado: table.estado,
        zona: table.zona,
        numero_en_zona: table.numero_en_zona,
        usuario_nombre: table.usuario_nombre,
        color: 'gray' // Default para disponible
      };

      if (table.estado === 'ocupada' && table.hora_apertura_pedido) {
        const tiempoTranscurrido = differenceInMinutes(
          new Date(), 
          new Date(table.hora_apertura_pedido)
        );

        // Calcular tiempo estimado basado en los productos del pedido
        const pedido = table.pedido_actual_detalle || [];
        const tiempoEstimadoTotal = pedido.reduce((max, item) => {
          return Math.max(max, item.tiempo_preparacion_estimado || 10);
        }, 10);

        // Determinar color según tiempo transcurrido
        if (tiempoTranscurrido <= tiempoEstimadoTotal) {
          status.color = 'green';
        } else if (tiempoTranscurrido <= tiempoEstimadoTotal * 1.5) {
          status.color = 'yellow';
        } else {
          status.color = 'red';
        }

        status.tiempoTranscurrido = tiempoTranscurrido;
        status.tiempoEstimado = tiempoEstimadoTotal;
        status.hora_apertura = table.hora_apertura_pedido;
      } else if (table.estado === 'cuenta_impresa') {
        status.color = 'blue';
      }

      return status;
    } catch (error) {
      throw new Error(`Error al obtener estado de mesa: ${error.message}`);
    }
  }

  // Obtener estadísticas de mesas
  async getTableStats() {
    try {
      const stats = await database.getQuery(`
        SELECT 
          COUNT(*) as total,
          SUM(CASE WHEN estado = 'disponible' THEN 1 ELSE 0 END) as disponibles,
          SUM(CASE WHEN estado = 'ocupada' THEN 1 ELSE 0 END) as ocupadas,
          SUM(CASE WHEN estado = 'cuenta_impresa' THEN 1 ELSE 0 END) as cuentas_impresas
        FROM mesas
      `);

      return stats;
    } catch (error) {
      throw new Error(`Error al obtener estadísticas de mesas: ${error.message}`);
    }
  }
}

module.exports = new TableService();