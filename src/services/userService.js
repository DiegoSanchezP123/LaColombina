const { database } = require('./database');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

class UserService {
  // Autenticar usuario
  async authenticate(email, password) {
    try {
      const user = await database.getQuery(
        'SELECT * FROM usuarios WHERE email = ? AND activo = 1',
        [email]
      );

      if (!user) {
        throw new Error('Usuario no encontrado');
      }

      const isPasswordValid = await bcrypt.compare(password, user.password);
      if (!isPasswordValid) {
        throw new Error('Contraseña incorrecta');
      }

      // No devolver la contraseña
      const { password: _, ...userWithoutPassword } = user;
      return userWithoutPassword;
    } catch (error) {
      throw new Error(`Error en autenticación: ${error.message}`);
    }
  }

  // Obtener usuario por ID
  async getUserById(id) {
    try {
      const user = await database.getQuery(
        'SELECT id, nombre, email, role, activo, fecha_creacion FROM usuarios WHERE id = ?',
        [id]
      );
      return user;
    } catch (error) {
      throw new Error(`Error al obtener usuario: ${error.message}`);
    }
  }

  // Obtener todos los usuarios
  async getAllUsers() {
    try {
      const users = await database.allQuery(
        'SELECT id, nombre, email, role, activo, fecha_creacion FROM usuarios ORDER BY nombre'
      );
      return users;
    } catch (error) {
      throw new Error(`Error al obtener usuarios: ${error.message}`);
    }
  }

  // Crear nuevo usuario
  async createUser(userData) {
    try {
      const { nombre, email, password, role } = userData;
      
      // Verificar si el email ya existe
      const existingUser = await database.getQuery(
        'SELECT id FROM usuarios WHERE email = ?',
        [email]
      );

      if (existingUser) {
        throw new Error('El email ya está en uso');
      }

      // Hashear la contraseña
      const hashedPassword = await bcrypt.hash(password, 10);
      
      const userId = uuidv4();
      await database.runQuery(
        `INSERT INTO usuarios (id, nombre, email, password, role) 
         VALUES (?, ?, ?, ?, ?)`,
        [userId, nombre, email, hashedPassword, role]
      );

      return { id: userId, nombre, email, role };
    } catch (error) {
      throw new Error(`Error al crear usuario: ${error.message}`);
    }
  }

  // Actualizar usuario
  async updateUser(id, userData) {
    try {
      const { nombre, email, role, activo } = userData;
      
      // Verificar si el email ya existe en otro usuario
      if (email) {
        const existingUser = await database.getQuery(
          'SELECT id FROM usuarios WHERE email = ? AND id != ?',
          [email, id]
        );

        if (existingUser) {
          throw new Error('El email ya está en uso por otro usuario');
        }
      }

      const fields = [];
      const values = [];

      if (nombre !== undefined) {
        fields.push('nombre = ?');
        values.push(nombre);
      }
      if (email !== undefined) {
        fields.push('email = ?');
        values.push(email);
      }
      if (role !== undefined) {
        fields.push('role = ?');
        values.push(role);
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
        `UPDATE usuarios SET ${fields.join(', ')} WHERE id = ?`,
        values
      );

      return await this.getUserById(id);
    } catch (error) {
      throw new Error(`Error al actualizar usuario: ${error.message}`);
    }
  }

  // Cambiar contraseña
  async changePassword(id, currentPassword, newPassword) {
    try {
      const user = await database.getQuery(
        'SELECT password FROM usuarios WHERE id = ?',
        [id]
      );

      if (!user) {
        throw new Error('Usuario no encontrado');
      }

      const isCurrentPasswordValid = await bcrypt.compare(currentPassword, user.password);
      if (!isCurrentPasswordValid) {
        throw new Error('Contraseña actual incorrecta');
      }

      const hashedNewPassword = await bcrypt.hash(newPassword, 10);
      
      await database.runQuery(
        'UPDATE usuarios SET password = ? WHERE id = ?',
        [hashedNewPassword, id]
      );

      return { success: true };
    } catch (error) {
      throw new Error(`Error al cambiar contraseña: ${error.message}`);
    }
  }

  // Activar/desactivar usuario
  async toggleUserStatus(id) {
    try {
      const user = await database.getQuery(
        'SELECT activo FROM usuarios WHERE id = ?',
        [id]
      );

      if (!user) {
        throw new Error('Usuario no encontrado');
      }

      const newStatus = user.activo === 1 ? 0 : 1;
      
      await database.runQuery(
        'UPDATE usuarios SET activo = ? WHERE id = ?',
        [newStatus, id]
      );

      return { id, activo: newStatus };
    } catch (error) {
      throw new Error(`Error al cambiar estado del usuario: ${error.message}`);
    }
  }

  // Obtener usuarios por rol
  async getUsersByRole(role) {
    try {
      const users = await database.allQuery(
        'SELECT id, nombre, email, role, activo, fecha_creacion FROM usuarios WHERE role = ? AND activo = 1 ORDER BY nombre',
        [role]
      );
      return users;
    } catch (error) {
      throw new Error(`Error al obtener usuarios por rol: ${error.message}`);
    }
  }
}

module.exports = new UserService();