import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import LoadingSpinner from '../ui/LoadingSpinner';

const userService = window.require ? window.require('../../services/userService') : null;

const UserManagement = () => {
  const { user: currentUser } = useAuth();
  
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [userForm, setUserForm] = useState({
    nombre: '',
    email: '',
    password: '',
    role: 'garzon'
  });
  const [formErrors, setFormErrors] = useState([]);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      setLoading(true);
      setError('');
      
      if (!userService) {
        throw new Error('Servicio de usuarios no disponible');
      }

      const usersData = await userService.getAllUsers();
      setUsers(usersData);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setUserForm({
      nombre: '',
      email: '',
      password: '',
      role: 'garzon'
    });
    setFormErrors([]);
  };

  const validateForm = () => {
    const errors = [];
    
    if (!userForm.nombre.trim()) {
      errors.push('El nombre es requerido');
    }
    
    if (!userForm.email.trim()) {
      errors.push('El email es requerido');
    } else if (!/\S+@\S+\.\S+/.test(userForm.email)) {
      errors.push('El email no es válido');
    }
    
    if (!showEditModal && !userForm.password.trim()) {
      errors.push('La contraseña es requerida');
    }
    
    if (userForm.password && userForm.password.length < 6) {
      errors.push('La contraseña debe tener al menos 6 caracteres');
    }

    return errors;
  };

  const handleCreateUser = async () => {
    try {
      const errors = validateForm();
      if (errors.length > 0) {
        setFormErrors(errors);
        return;
      }

      if (!userService) {
        throw new Error('Servicio de usuarios no disponible');
      }

      await userService.createUser(userForm);
      await loadUsers();
      setShowCreateModal(false);
      resetForm();
    } catch (error) {
      setFormErrors([error.message]);
    }
  };

  const handleEditUser = async () => {
    try {
      const errors = validateForm();
      if (errors.length > 0) {
        setFormErrors(errors);
        return;
      }

      if (!userService || !selectedUser) {
        throw new Error('Servicio de usuarios no disponible');
      }

      const updateData = {
        nombre: userForm.nombre,
        email: userForm.email,
        role: userForm.role
      };

      await userService.updateUser(selectedUser.id, updateData);
      
      // Si se proporcionó una nueva contraseña, cambiarla
      if (userForm.password) {
        // Nota: En un entorno real, necesitarías la contraseña actual
        // Por ahora, asumimos que el admin puede cambiar contraseñas
      }

      await loadUsers();
      setShowEditModal(false);
      setSelectedUser(null);
      resetForm();
    } catch (error) {
      setFormErrors([error.message]);
    }
  };

  const handleToggleUserStatus = async (user) => {
    try {
      if (!userService) {
        throw new Error('Servicio de usuarios no disponible');
      }

      if (user.id === currentUser.id) {
        alert('No puedes desactivar tu propia cuenta');
        return;
      }

      await userService.toggleUserStatus(user.id);
      await loadUsers();
    } catch (error) {
      setError(error.message);
    }
  };

  const openEditModal = (user) => {
    setSelectedUser(user);
    setUserForm({
      nombre: user.nombre,
      email: user.email,
      password: '',
      role: user.role
    });
    setFormErrors([]);
    setShowEditModal(true);
  };

  const openCreateModal = () => {
    resetForm();
    setShowCreateModal(true);
  };

  const getRoleBadge = (role) => {
    switch (role) {
      case 'admin':
        return 'bg-purple-100 text-purple-800';
      case 'garzon':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getRoleLabel = (role) => {
    switch (role) {
      case 'admin':
        return 'Administrador';
      case 'garzon':
        return 'Garzón';
      default:
        return role;
    }
  };

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center">
        <LoadingSpinner size="large" />
        <span className="ml-4">Cargando usuarios...</span>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Gestión de Usuarios</h1>
          <p className="text-gray-600">Administra usuarios y permisos del sistema</p>
        </div>
        
        <button
          onClick={openCreateModal}
          className="btn-primary"
        >
          + Nuevo Usuario
        </button>
      </div>

      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 rounded-md p-4">
          <p className="text-red-700">{error}</p>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="card p-4">
          <h3 className="text-sm font-medium text-gray-500">Total Usuarios</h3>
          <p className="text-2xl font-bold text-gray-900">{users.length}</p>
        </div>
        <div className="card p-4">
          <h3 className="text-sm font-medium text-gray-500">Administradores</h3>
          <p className="text-2xl font-bold text-purple-600">
            {users.filter(u => u.role === 'admin').length}
          </p>
        </div>
        <div className="card p-4">
          <h3 className="text-sm font-medium text-gray-500">Garzones</h3>
          <p className="text-2xl font-bold text-blue-600">
            {users.filter(u => u.role === 'garzon').length}
          </p>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Usuario
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Email
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Rol
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Estado
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Fecha Creación
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {users.length > 0 ? (
                users.map((user) => (
                  <tr key={user.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10">
                          <div className="h-10 w-10 rounded-full bg-gray-300 flex items-center justify-center">
                            <span className="text-sm font-medium text-gray-700">
                              {user.nombre.charAt(0).toUpperCase()}
                            </span>
                          </div>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">
                            {user.nombre}
                            {user.id === currentUser.id && (
                              <span className="ml-2 text-xs text-blue-600">(Tú)</span>
                            )}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {user.email}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getRoleBadge(user.role)}`}>
                        {getRoleLabel(user.role)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <button
                        onClick={() => handleToggleUserStatus(user)}
                        disabled={user.id === currentUser.id}
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          user.activo 
                            ? 'bg-green-100 text-green-800 hover:bg-green-200'
                            : 'bg-red-100 text-red-800 hover:bg-red-200'
                        } ${user.id === currentUser.id ? 'opacity-50 cursor-not-allowed' : ''}`}
                      >
                        {user.activo ? 'Activo' : 'Inactivo'}
                      </button>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(user.fecha_creacion).toLocaleDateString('es-CO')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                      <button
                        onClick={() => openEditModal(user)}
                        className="text-blue-600 hover:text-blue-900"
                      >
                        Editar
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="px-6 py-12 text-center">
                    <div className="text-gray-500">
                      <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5 0a4 4 0 01-8 0M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <h3 className="mt-2 text-sm font-medium text-gray-900">No hay usuarios</h3>
                      <p className="mt-1 text-sm text-gray-500">
                        Comienza creando el primer usuario.
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create User Modal */}
      {showCreateModal && (
        <UserModal
          title="Crear Nuevo Usuario"
          userForm={userForm}
          setUserForm={setUserForm}
          formErrors={formErrors}
          onSave={handleCreateUser}
          onCancel={() => setShowCreateModal(false)}
          isEdit={false}
        />
      )}

      {/* Edit User Modal */}
      {showEditModal && (
        <UserModal
          title="Editar Usuario"
          userForm={userForm}
          setUserForm={setUserForm}
          formErrors={formErrors}
          onSave={handleEditUser}
          onCancel={() => setShowEditModal(false)}
          isEdit={true}
        />
      )}
    </div>
  );
};

// Modal Component for Create/Edit
const UserModal = ({ 
  title, 
  userForm, 
  setUserForm, 
  formErrors, 
  onSave, 
  onCancel,
  isEdit 
}) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
        <div className="p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">{title}</h3>
          
          {formErrors.length > 0 && (
            <div className="mb-4 bg-red-50 border border-red-200 rounded-md p-3">
              <ul className="text-sm text-red-700 space-y-1">
                {formErrors.map((error, index) => (
                  <li key={index}>• {error}</li>
                ))}
              </ul>
            </div>
          )}
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nombre Completo
              </label>
              <input
                type="text"
                value={userForm.nombre}
                onChange={(e) => setUserForm(prev => ({ ...prev, nombre: e.target.value }))}
                className="input-field"
                placeholder="Juan Pérez"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email
              </label>
              <input
                type="email"
                value={userForm.email}
                onChange={(e) => setUserForm(prev => ({ ...prev, email: e.target.value }))}
                className="input-field"
                placeholder="juan@ejemplo.com"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {isEdit ? 'Nueva Contraseña (opcional)' : 'Contraseña'}
              </label>
              <input
                type="password"
                value={userForm.password}
                onChange={(e) => setUserForm(prev => ({ ...prev, password: e.target.value }))}
                className="input-field"
                placeholder={isEdit ? "Dejar vacío para mantener actual" : "••••••••"}
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Rol
              </label>
              <select
                value={userForm.role}
                onChange={(e) => setUserForm(prev => ({ ...prev, role: e.target.value }))}
                className="input-field"
              >
                <option value="garzon">Garzón</option>
                <option value="admin">Administrador</option>
              </select>
              <p className="mt-1 text-xs text-gray-500">
                Los administradores tienen acceso completo al sistema
              </p>
            </div>
          </div>
          
          <div className="flex space-x-3 mt-6">
            <button
              onClick={onSave}
              className="btn-primary flex-1"
            >
              {isEdit ? 'Actualizar' : 'Crear'} Usuario
            </button>
            <button
              onClick={onCancel}
              className="btn-secondary"
            >
              Cancelar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserManagement;