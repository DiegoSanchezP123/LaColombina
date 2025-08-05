const { database } = require('./database');
const { v4: uuidv4 } = require('uuid');

class ProductService {
  // Obtener todos los productos
  async getAllProducts() {
    try {
      const products = await database.allQuery(
        'SELECT * FROM productos WHERE activo = 1 ORDER BY categoria, nombre'
      );
      return products;
    } catch (error) {
      throw new Error(`Error al obtener productos: ${error.message}`);
    }
  }

  // Obtener productos por categoría
  async getProductsByCategory(categoria) {
    try {
      const products = await database.allQuery(
        'SELECT * FROM productos WHERE categoria = ? AND activo = 1 ORDER BY nombre',
        [categoria]
      );
      return products;
    } catch (error) {
      throw new Error(`Error al obtener productos por categoría: ${error.message}`);
    }
  }

  // Obtener producto por ID
  async getProductById(id) {
    try {
      const product = await database.getQuery(
        'SELECT * FROM productos WHERE id = ?',
        [id]
      );
      return product;
    } catch (error) {
      throw new Error(`Error al obtener producto: ${error.message}`);
    }
  }

  // Crear nuevo producto
  async createProduct(productData) {
    try {
      const { nombre, precio, categoria, tiempo_preparacion_estimado = 10 } = productData;
      
      // Verificar que no exista otro producto con el mismo nombre
      const existingProduct = await database.getQuery(
        'SELECT id FROM productos WHERE nombre = ? AND activo = 1',
        [nombre]
      );

      if (existingProduct) {
        throw new Error('Ya existe un producto con ese nombre');
      }

      const productId = uuidv4();
      
      await database.runQuery(
        `INSERT INTO productos (id, nombre, precio, categoria, tiempo_preparacion_estimado) 
         VALUES (?, ?, ?, ?, ?)`,
        [productId, nombre, precio, categoria, tiempo_preparacion_estimado]
      );

      return await this.getProductById(productId);
    } catch (error) {
      throw new Error(`Error al crear producto: ${error.message}`);
    }
  }

  // Actualizar producto
  async updateProduct(id, productData) {
    try {
      const { nombre, precio, categoria, tiempo_preparacion_estimado, activo } = productData;
      
      // Verificar que el producto existe
      const existingProduct = await this.getProductById(id);
      if (!existingProduct) {
        throw new Error('Producto no encontrado');
      }

      // Verificar que no exista otro producto con el mismo nombre
      if (nombre && nombre !== existingProduct.nombre) {
        const duplicateProduct = await database.getQuery(
          'SELECT id FROM productos WHERE nombre = ? AND id != ? AND activo = 1',
          [nombre, id]
        );

        if (duplicateProduct) {
          throw new Error('Ya existe otro producto con ese nombre');
        }
      }

      const fields = [];
      const values = [];

      if (nombre !== undefined) {
        fields.push('nombre = ?');
        values.push(nombre);
      }
      if (precio !== undefined) {
        fields.push('precio = ?');
        values.push(precio);
      }
      if (categoria !== undefined) {
        fields.push('categoria = ?');
        values.push(categoria);
      }
      if (tiempo_preparacion_estimado !== undefined) {
        fields.push('tiempo_preparacion_estimado = ?');
        values.push(tiempo_preparacion_estimado);
      }
      if (activo !== undefined) {
        fields.push('activo = ?');
        values.push(activo);
      }

      if (fields.length === 0) {
        throw new Error('No hay campos para actualizar');
      }

      values.push(id);
      
      await database.runQuery(
        `UPDATE productos SET ${fields.join(', ')} WHERE id = ?`,
        values
      );

      return await this.getProductById(id);
    } catch (error) {
      throw new Error(`Error al actualizar producto: ${error.message}`);
    }
  }

  // Activar/desactivar producto
  async toggleProductStatus(id) {
    try {
      const product = await this.getProductById(id);
      
      if (!product) {
        throw new Error('Producto no encontrado');
      }

      const newStatus = product.activo === 1 ? 0 : 1;
      
      await database.runQuery(
        'UPDATE productos SET activo = ? WHERE id = ?',
        [newStatus, id]
      );

      return { id, activo: newStatus };
    } catch (error) {
      throw new Error(`Error al cambiar estado del producto: ${error.message}`);
    }
  }

  // Eliminar producto (soft delete)
  async deleteProduct(id) {
    try {
      const product = await this.getProductById(id);
      
      if (!product) {
        throw new Error('Producto no encontrado');
      }

      // Soft delete - marcar como inactivo
      await database.runQuery(
        'UPDATE productos SET activo = 0 WHERE id = ?',
        [id]
      );

      return { success: true };
    } catch (error) {
      throw new Error(`Error al eliminar producto: ${error.message}`);
    }
  }

  // Buscar productos por nombre
  async searchProducts(searchTerm) {
    try {
      const products = await database.allQuery(
        'SELECT * FROM productos WHERE nombre LIKE ? AND activo = 1 ORDER BY nombre',
        [`%${searchTerm}%`]
      );
      return products;
    } catch (error) {
      throw new Error(`Error al buscar productos: ${error.message}`);
    }
  }

  // Obtener productos más vendidos
  async getTopSellingProducts(limit = 10) {
    try {
      // Esta consulta necesita analizar las ventas para obtener los productos más vendidos
      // Por ahora devolvemos todos los productos ordenados por nombre
      // En una implementación completa, analizaríamos el JSON de detalle_pedido en la tabla ventas
      const products = await database.allQuery(
        'SELECT * FROM productos WHERE activo = 1 ORDER BY nombre LIMIT ?',
        [limit]
      );
      return products;
    } catch (error) {
      throw new Error(`Error al obtener productos más vendidos: ${error.message}`);
    }
  }

  // Obtener estadísticas de productos
  async getProductStats() {
    try {
      const stats = await database.allQuery(`
        SELECT 
          categoria,
          COUNT(*) as total_productos,
          AVG(precio) as precio_promedio,
          MIN(precio) as precio_minimo,
          MAX(precio) as precio_maximo,
          AVG(tiempo_preparacion_estimado) as tiempo_promedio
        FROM productos 
        WHERE activo = 1 
        GROUP BY categoria
      `);

      const totalStats = await database.getQuery(`
        SELECT 
          COUNT(*) as total_productos,
          SUM(CASE WHEN activo = 1 THEN 1 ELSE 0 END) as productos_activos,
          SUM(CASE WHEN activo = 0 THEN 1 ELSE 0 END) as productos_inactivos,
          AVG(CASE WHEN activo = 1 THEN precio END) as precio_promedio_general
        FROM productos
      `);

      return {
        porCategoria: stats,
        general: totalStats
      };
    } catch (error) {
      throw new Error(`Error al obtener estadísticas de productos: ${error.message}`);
    }
  }

  // Validar datos de producto
  validateProductData(productData) {
    const { nombre, precio, categoria, tiempo_preparacion_estimado } = productData;
    const errors = [];

    if (!nombre || nombre.trim().length === 0) {
      errors.push('El nombre del producto es requerido');
    }

    if (!precio || precio <= 0) {
      errors.push('El precio debe ser mayor a 0');
    }

    if (!categoria || !['cocina', 'barra'].includes(categoria)) {
      errors.push('La categoría debe ser "cocina" o "barra"');
    }

    if (tiempo_preparacion_estimado && tiempo_preparacion_estimado < 1) {
      errors.push('El tiempo de preparación debe ser al menos 1 minuto');
    }

    return errors;
  }

  // Obtener productos con información de ventas (para reportes)
  async getProductsWithSalesInfo(startDate, endDate) {
    try {
      // Esta es una consulta compleja que requeriría analizar el JSON de las ventas
      // Por ahora devolvemos los productos básicos
      // En una implementación completa, haríamos JOIN con ventas y análisis del JSON
      const products = await database.allQuery(
        'SELECT * FROM productos WHERE activo = 1 ORDER BY categoria, nombre'
      );
      
      // TODO: Agregar lógica para calcular ventas por producto
      return products.map(product => ({
        ...product,
        total_vendido: 0,
        cantidad_vendida: 0,
        ultima_venta: null
      }));
    } catch (error) {
      throw new Error(`Error al obtener productos con información de ventas: ${error.message}`);
    }
  }
}

module.exports = new ProductService();