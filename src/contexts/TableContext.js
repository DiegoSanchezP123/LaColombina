import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';

const TableContext = createContext();

export const useTable = () => {
  const context = useContext(TableContext);
  if (!context) {
    throw new Error('useTable debe ser usado dentro de un TableProvider');
  }
  return context;
};

export const TableProvider = ({ children }) => {
  const { user } = useAuth();
  
  const [tables, setTables] = useState([]);
  const [selectedTable, setSelectedTable] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [tableStats, setTableStats] = useState({
    total: 0,
    disponibles: 0,
    ocupadas: 0,
    cuentas_impresas: 0
  });

  const electronAPI = window.electronAPI?.table;

  const updateStats = useCallback((currentTables) => {
    const stats = {
      total: currentTables.length,
      disponibles: currentTables.filter(t => t.estado === 'disponible').length,
      ocupadas: currentTables.filter(t => t.estado === 'ocupada').length,
      cuentas_impresas: currentTables.filter(t => t.estado === 'cuenta_impresa').length
    };
    setTableStats(stats);
  }, []);

  const refreshTablesStatus = useCallback(async () => {
    try {
      if (!electronAPI) return;

      const tablesData = await electronAPI.getTablesWithStatus();
      setTables(tablesData);
      updateStats(tablesData);
    } catch (error) {
      console.error('Error al refrescar estado de mesas:', error);
    }
  }, [electronAPI, updateStats]);

  const loadTables = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      if (!electronAPI) {
        throw new Error('La API de mesas de Electron no está disponible.');
      }

      await refreshTablesStatus();

    } catch (error) {
      const errorMessage = error.message || 'Error al cargar mesas';
      setError(errorMessage);
      console.error('Error al cargar mesas:', error);
    } finally {
      setLoading(false);
    }
  }, [electronAPI, refreshTablesStatus]);

  // Cargar todas las mesas al inicializar
  useEffect(() => {
    if (user) {
      loadTables();
    }
  }, [user, loadTables]);

  // Actualizar estado de las mesas cada 30 segundos
  useEffect(() => {
    if (user) {
      const interval = setInterval(() => {
        refreshTablesStatus();
      }, 30000);

      return () => clearInterval(interval);
    }
  }, [user, refreshTablesStatus]);

  // Obtener mesas por zona
  const getTablesByZone = (zona) => {
    return tables.filter(table => table.zona === zona);
  };

  // Función para abrir una mesa
  const openTable = async (tableId) => {
    try {
      setLoading(true);
      setError('');

      if (!electronAPI || !user) {
        throw new Error('Servicio no disponible o usuario no autenticado');
      }

      const updatedTable = await electronAPI.openOrder(tableId, user.id);
      
      await refreshTablesStatus();
      setSelectedTable(updatedTable);

      return updatedTable;
    } catch (error) {
      const errorMessage = error.message || 'Error al abrir mesa';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Función para actualizar el pedido de una mesa
  const updateTableOrder = async (tableId, orderDetails) => {
    try {
      setLoading(true);
      setError('');

      if (!electronAPI) {
        throw new Error('Servicio de mesas no disponible');
      }

      const updatedTable = await electronAPI.updateOrderStatus(tableId, orderDetails);
      
      await refreshTablesStatus();
      
      if (selectedTable && selectedTable.id === tableId) {
        const refreshedTable = await electronAPI.getAllTables().then(tables => tables.find(t => t.id === tableId));
        setSelectedTable(refreshedTable);
      }

      return updatedTable;
    } catch (error) {
      const errorMessage = error.message || 'Error al actualizar pedido';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Función para imprimir la cuenta de una mesa
  const printTableBill = async (tableId) => {
    try {
      setLoading(true);
      setError('');

      if (!electronAPI) {
        throw new Error('Servicio de mesas no disponible');
      }

      const updatedTable = await electronAPI.printPreTicket(tableId);
      
      await refreshTablesStatus();

      if (selectedTable && selectedTable.id === tableId) {
        setSelectedTable(updatedTable);
      }

      return updatedTable;
    } catch (error) {
      const errorMessage = error.message || 'Error al imprimir cuenta';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Función para cerrar una mesa (registrar venta)
  const closeTable = async (tableId, cart, paymentMethod = 'efectivo', tip = 0) => {
    try {
      setLoading(true);
      setError('');

      if (!electronAPI || !user) {
        throw new Error('Servicio no disponible o usuario no autenticado');
      }
      
      const result = await electronAPI.closeOrder(tableId, cart, paymentMethod, tip);
      
      await refreshTablesStatus();

      if (selectedTable && selectedTable.id === tableId) {
        setSelectedTable(null);
      }

      return result;
    } catch (error) {
      const errorMessage = error.message || 'Error al cerrar mesa';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Función para guardar el layout de las mesas
  const saveTableLayout = async (layoutTables) => {
    try {
      setLoading(true);
      setError('');
      if (!electronAPI) {
        throw new Error('API no disponible');
      }
      await electronAPI.updateTablePositions(layoutTables);
      await refreshTablesStatus();
    } catch (error) {
      const errorMessage = error.message || 'Error al guardar el plano de mesas';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const createTable = async (tableData) => {
    try {
      setLoading(true);
      setError('');
      if (!electronAPI) {
        throw new Error('API no disponible');
      }
      const newTable = await electronAPI.createTable(tableData);
      await refreshTablesStatus();
      return newTable;
    } catch (error) {
      const errorMessage = error.message || 'Error al crear la mesa';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const updateTablePosition = async (tableId, x, y) => {
    try {
      if (!electronAPI) {
        throw new Error('API no disponible');
      }
      await electronAPI.updateTablePosition(tableId, x, y);
      setTables(prevTables =>
        prevTables.map(t => (t.id === tableId ? { ...t, posicion_x: x, posicion_y: y } : t))
      );
    } catch (error) {
      console.error('Error al actualizar posición:', error);
    }
  };

  const deleteTable = async (tableId) => {
    try {
      setLoading(true);
      setError('');
      if (!electronAPI) {
        throw new Error('API no disponible');
      }
      await electronAPI.deleteTable(tableId);
      await refreshTablesStatus();
    } catch (error) {
      const errorMessage = error.message || 'Error al eliminar la mesa';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const updateTableDetails = async (tableId, details) => {
    try {
      setLoading(true);
      setError('');
      if (!electronAPI) {
        throw new Error('API no disponible');
      }
      const updatedTable = await electronAPI.updateTableDetails(tableId, details);
      await refreshTablesStatus();
      return updatedTable;
    } catch (error) {
      const errorMessage = error.message || 'Error al actualizar detalles de la mesa';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Limpiar error
  const clearError = () => {
    setError('');
  };

  // Limpiar mesa seleccionada
  const clearSelectedTable = () => {
    setSelectedTable(null);
  };

  const value = {
    // Estado
    tables,
    selectedTable,
    loading,
    error,
    tableStats,
    
    // Funciones de carga y refresco
    loadTables,
    refreshTablesStatus,
    
    // Funciones de filtrado
    getTablesByZone,
    
    // Funciones de gestión de mesas
    openTable,
    updateTableOrder,
    printTableBill,
    closeTable,
    
    // Funciones de administración de plano
    saveTableLayout,
    createTable,
    updateTablePosition,
    deleteTable,
    updateTableDetails,
    
    // Funciones de utilidad
    setSelectedTable,
    clearSelectedTable,
    clearError
  };

  return (
    <TableContext.Provider value={value}>
      {children}
    </TableContext.Provider>
  );
};
