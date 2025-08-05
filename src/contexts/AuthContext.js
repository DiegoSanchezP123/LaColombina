import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe ser usado dentro de un AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Verificar si hay una sesión guardada al cargar la aplicación
  useEffect(() => {
    const checkStoredAuth = () => {
      try {
        const storedUser = localStorage.getItem('colombina_user');
        if (storedUser) {
          const userData = JSON.parse(storedUser);
          setUser(userData);
        }
      } catch (error) {
        console.error('Error al cargar sesión guardada:', error);
        localStorage.removeItem('colombina_user');
      } finally {
        setLoading(false);
      }
    };

    checkStoredAuth();
  }, []);

  // Función para iniciar sesión
  const login = async (email, password, rememberMe = false) => {
    try {
      setLoading(true);
      setError('');

      if (!window.electronAPI || !window.electronAPI.user) {
        throw new Error('La API de Electron no está disponible.');
      }

      const userData = await window.electronAPI.user.authenticate(email, password);
      
      if (!userData) {
        throw new Error('Credenciales inválidas');
      }

      setUser(userData);

      // Guardar sesión si el usuario lo solicita
      if (rememberMe) {
        localStorage.setItem('colombina_user', JSON.stringify(userData));
      }

      return userData;
    } catch (error) {
      const errorMessage = error.message || 'Error al iniciar sesión';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Función para cerrar sesión
  const logout = () => {
    setUser(null);
    setError('');
    localStorage.removeItem('colombina_user');
  };

  // Función para actualizar información del usuario
  const updateUser = (updatedUserData) => {
    const newUserData = { ...user, ...updatedUserData };
    setUser(newUserData);
    
    // Actualizar sesión guardada si existe
    const storedUser = localStorage.getItem('colombina_user');
    if (storedUser) {
      localStorage.setItem('colombina_user', JSON.stringify(newUserData));
    }
  };

  // Función para cambiar contraseña
  const changePassword = async (currentPassword, newPassword) => {
    try {
      setLoading(true);
      setError('');

      if (!window.electronAPI || !window.electronAPI.user || !user) {
        throw new Error('Usuario no autenticado o API no disponible');
      }

      await window.electronAPI.user.changePassword(user.id, currentPassword, newPassword);
      
      return { success: true };
    } catch (error) {
      const errorMessage = error.message || 'Error al cambiar contraseña';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Verificar si el usuario tiene un rol específico
  const hasRole = (role) => {
    return user && user.role === role;
  };

  // Verificar si el usuario es administrador
  const isAdmin = () => {
    return hasRole('admin');
  };

  // Verificar si el usuario es garzón
  const isGarzon = () => {
    return hasRole('garzon');
  };

  // Verificar si el usuario está autenticado
  const isAuthenticated = () => {
    return !!user;
  };

  // Función para validar sesión actual
  const validateSession = async () => {
    try {
      if (!user || !window.electronAPI || !window.electronAPI.user) {
        return false;
      }

      // Verificar que el usuario aún existe y está activo
      const currentUser = await window.electronAPI.user.getUserById(user.id);
      
      if (!currentUser || currentUser.activo !== 1) {
        logout();
        return false;
      }

      return true;
    } catch (error) {
      console.error('Error al validar sesión:', error);
      logout();
      return false;
    }
  };

  // Función para refrescar información del usuario
  const refreshUserData = async () => {
    try {
      if (!user || !window.electronAPI || !window.electronAPI.user) {
        return;
      }

      const updatedUser = await window.electronAPI.user.getUserById(user.id);
      
      if (updatedUser) {
        updateUser(updatedUser);
      }
    } catch (error) {
      console.error('Error al refrescar datos del usuario:', error);
    }
  };

  // Limpiar error
  const clearError = () => {
    setError('');
  };

  const value = {
    // Estado
    user,
    loading,
    error,
    
    // Funciones de autenticación
    login,
    logout,
    updateUser,
    changePassword,
    
    // Funciones de verificación
    hasRole,
    isAdmin,
    isGarzon,
    isAuthenticated,
    
    // Funciones de sesión
    validateSession,
    refreshUserData,
    
    // Utilidades
    clearError
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
