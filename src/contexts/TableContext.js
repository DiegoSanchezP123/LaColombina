import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';

const { ipcRenderer } = window.require ? window.require('electron') : {};
const tableService = window.require ? window.require('../services/tableService') : null;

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

  // Cargar todas las mesas al inicializar
  useEffect(() => {
    if (user) {
      loadTables();
      loadTableStats();
    }
  }, [user]);

  // Actualizar estado de las mesas cada 30 segundos
  useEffect(() => {
    if (user) {
      const interval = setInterval(() => {
        refreshTablesStatus();
      }, 30000);

      return () => clearInterval(interval);
    }
  }, [user]);

  // Función para cargar todas las mesas
  const loadTables = async () => {
    try {
      setLoading(true);
      setError('');

      if (!tableService) {
        throw new Error('Servicio de mesas no disponible');
      }

      const tablesData = await tableService.getAllTables();
      setTables(tablesData);
    } catch (error) {
      const errorMessage = error.message || 'Error al cargar mesas';
      setError(errorMessage);
      console.error('Error al cargar mesas:', error);
    } finally {
      setLoading(false);
    }
  };

  // Función para cargar estadísticas de mesas
  const loadTableStats = async () => {
    try {
      if (!tableService) return;

      const stats = await tableService.getTableStats();
      setTableStats(stats);
    } catch (error) {
      console.error('Error al cargar estadísticas de mesas:', error);
    }
  };

  // Función para refrescar el estado de las mesas
  const refreshTablesStatus = async () => {
    try {
      if (!tableService) return;

      const tablesData = await tableService.getAllTables();
      setTables(tablesData);
      await loadTableStats();
    } catch (error) {
      console.error('Error al refrescar estado de mesas:', error);
    }
  };

  // Obtener mesas por zona
  const getTablesByZone = (zona) => {
    return tables.filter(table => table.zona === zona);
  };

  // Función para abrir una mesa
  const openTable = async (tableId) => {
    try {
      setLoading(true);
      setError('');

      if (!tableService || !user) {
        throw new Error('Servicio no disponible o usuario no autenticado');
      }

      const updatedTable = await tableService.openTable(tableId, user.id);
      
      // Actualizar la mesa en el estado
      setTables(prevTables => 
        prevTables.map(table => 
          table.id === tableId ? updatedTable : table
        )
      );

      setSelectedTable(updatedTable);
      await loadTableStats();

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

      if (!tableService) {
        throw new Error('Servicio de mesas no disponible');
      }

      const updatedTable = await tableService.updateTableOrder(tableId, orderDetails);
      
      // Actualizar la mesa en el estado
      setTables(prevTables => 
        prevTables.map(table => 
          table.id === tableId ? updatedTable : table
        )
      );

      if (selectedTable && selectedTable.id === tableId) {
        setSelectedTable(updatedTable);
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

      if (!tableService) {
        throw new Error('Servicio de mesas no disponible');
      }

      const updatedTable = await tableService.printBill(tableId);
      
      // Actualizar la mesa en el estado
      setTables(prevTables => 
        prevTables.map(table => 
          table.id === tableId ? updatedTable : table
        )
      );

      if (selectedTable && selectedTable.id === tableId) {
        setSelectedTable(updatedTable);
      }

      await loadTableStats();

      return updatedTable;
    } catch (error) {
      const errorMessage = error.message || 'Error al imprimir cuenta';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Función para reabrir una mesa
  const reopenTable = async (tableId) => {
    try {
      setLoading(true);
      setError('');

      if (!tableService) {
        throw new Error('Servicio de mesas no disponible');
      }

      const updatedTable = await tableService.reopenTable(tableId);
      
      // Actualizar la mesa en el estado
      setTables(prevTables => 
        prevTables.map(table => 
          table.id === tableId ? updatedTable : table
        )
      );

      if (selectedTable && selectedTable.id === tableId) {
        setSelectedTable(updatedTable);
      }

      await loadTableStats();

      return updatedTable;
    } catch (error) {
      const errorMessage = error.message || 'Error al reabrir mesa';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Función para cerrar una mesa (solo administradores)
  const closeTable = async (tableId, paymentMethod = 'efectivo', tip = 0) => {
    try {
      setLoading(true);
      setError('');

      if (!tableService || !user) {
        throw new Error('Servicio no disponible o usuario no autenticado');
      }

      if (user.role !== 'admin') {
        throw new Error('Solo los administradores pueden cerrar mesas');
      }

      const result = await tableService.closeTable(tableId, paymentMethod, tip);
      
      // Actualizar la mesa en el estado
      setTables(prevTables => 
        prevTables.map(table => 
          table.id === tableId ? result.table : table
        )
      );

      if (selectedTable && selectedTable.id === tableId) {
        setSelectedTable(null);
      }

      await loadTableStats();

      return result;
    } catch (error) {
      const errorMessage = error.message || 'Error al cerrar mesa';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Función para crear una nueva mesa (solo administradores)
  const createTable = async (tableData) => {
    try {
      setLoading(true);
      setError('');

      if (!tableService || !user) {
        throw new Error('Servicio no disponible o usuario no autenticado');
      }

      if (user.role !== 'admin') {
        throw new Error('Solo los administradores pueden crear mesas');
      }

      const newTable = await tableService.createTable(tableData);
      
      // Agregar la nueva mesa al estado
      setTables(prevTables => [...prevTables, newTable]);
      await loadTableStats();

      return newTable;
    } catch (error) {
      const errorMessage = error.message || 'Error al crear mesa';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Función para actualizar la posición de una mesa
  const updateTablePosition = async (tableId, x, y) => {
    try {
      if (!tableService) {
        throw new Error('Servicio de mesas no disponible');
      }

      const updatedTable = await tableService.updateTablePosition(tableId, x, y);
      
      // Actualizar la mesa en el estado
      setTables(prevTables => 
        prevTables.map(table => 
          table.id === tableId ? updatedTable : table
        )
      );

      return updatedTable;
    } catch (error) {
      console.error('Error al actualizar posición de mesa:', error);
      throw error;
    }
  };

  // Función para eliminar una mesa (solo administradores)
  const deleteTable = async (tableId) => {
    try {
      setLoading(true);
      setError('');

      if (!tableService || !user) {
        throw new Error('Servicio no disponible o usuario no autenticado');
      }

      if (user.role !== 'admin') {
        throw new Error('Solo los administradores pueden eliminar mesas');
      }

      await tableService.deleteTable(tableId);
      
      // Remover la mesa del estado
      setTables(prevTables => prevTables.filter(table => table.id !== tableId));
      
      if (selectedTable && selectedTable.id === tableId) {
        setSelectedTable(null);
      }

      await loadTableStats();

      return { success: true };
    } catch (error) {
      const errorMessage = error.message || 'Error al eliminar mesa';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Función para obtener el estado visual de una mesa
  const getTableStatus = async (tableId) => {
    try {
      if (!tableService) {
        throw new Error('Servicio de mesas no disponible');
      }

      return await tableService.getTableStatus(tableId);
    } catch (error) {
      console.error('Error al obtener estado de mesa:', error);
      return null;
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
    
    // Funciones de carga
    loadTables,
    loadTableStats,
    refreshTablesStatus,
    
    // Funciones de filtrado
    getTablesByZone,
    
    // Funciones de gestión de mesas
    openTable,
    updateTableOrder,
    printTableBill,
    reopenTable,
    closeTable,
    
    // Funciones de administración
    createTable,
    updateTablePosition,
    deleteTable,
    
    // Funciones de utilidad
    getTableStatus,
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