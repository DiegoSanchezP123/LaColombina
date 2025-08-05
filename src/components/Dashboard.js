import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTable } from '../contexts/TableContext';
import { useProduct } from '../contexts/ProductContext';
import TableFloorPlan from './TableFloorPlan';
import TableModal from './TableModal';
import LoadingSpinner from './ui/LoadingSpinner';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const { 
    tables, 
    selectedTable, 
    tableStats, 
    loading: tablesLoading,
    error: tablesError,
    setSelectedTable,
    clearSelectedTable,
    refreshTablesStatus 
  } = useTable();
  const { products, loading: productsLoading } = useProduct();

  const [currentTime, setCurrentTime] = useState(new Date());
  const [showTableModal, setShowTableModal] = useState(false);

  // Actualizar hora cada segundo
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Abrir modal cuando se selecciona una mesa
  useEffect(() => {
    if (selectedTable) {
      setShowTableModal(true);
    } else {
      setShowTableModal(false);
    }
  }, [selectedTable]);

  const handleLogout = () => {
    if (window.confirm('¿Estás seguro que deseas cerrar sesión?')) {
      logout();
    }
  };

  const handleCloseModal = () => {
    setShowTableModal(false);
    clearSelectedTable();
  };

  const formatTime = (date) => {
    return date.toLocaleTimeString('es-CO', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const formatDate = (date) => {
    return date.toLocaleDateString('es-CO', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (tablesLoading || productsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <LoadingSpinner size="large" />
          <p className="mt-4 text-gray-600">Cargando sistema...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="px-4 py-3">
          <div className="flex items-center justify-between">
            {/* Logo y título */}
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-primary-600 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
              <div>
                <h1 className="text-xl font-semibold text-gray-900">Colombina POS</h1>
                <p className="text-sm text-gray-500">Sistema de Punto de Venta</p>
              </div>
            </div>

            {/* Información central */}
            <div className="flex items-center space-x-6">
              {/* Hora y fecha */}
              <div className="text-center">
                <div className="text-2xl font-mono font-bold text-gray-900">
                  {formatTime(currentTime)}
                </div>
                <div className="text-sm text-gray-500 capitalize">
                  {formatDate(currentTime)}
                </div>
              </div>

              {/* Estadísticas de mesas */}
              <div className="flex items-center space-x-4">
                <div className="text-center">
                  <div className="text-lg font-semibold text-gray-900">{tableStats.total}</div>
                  <div className="text-xs text-gray-500">Total</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-semibold text-green-600">{tableStats.disponibles}</div>
                  <div className="text-xs text-gray-500">Disponibles</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-semibold text-yellow-600">{tableStats.ocupadas}</div>
                  <div className="text-xs text-gray-500">Ocupadas</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-semibold text-blue-600">{tableStats.cuentas_impresas}</div>
                  <div className="text-xs text-gray-500">Por Pagar</div>
                </div>
              </div>
            </div>

            {/* Usuario y controles */}
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <div className="text-sm font-medium text-gray-900">{user?.nombre}</div>
                <div className="text-xs text-gray-500 capitalize">
                  {user?.role === 'admin' ? 'Administrador' : 'Garzón'}
                </div>
              </div>

              <div className="flex items-center space-x-2">
                {/* Botón de actualizar */}
                <button
                  onClick={refreshTablesStatus}
                  className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
                  title="Actualizar estado de mesas"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                </button>

                {/* Botón de configuración (solo admin) */}
                {user?.role === 'admin' && (
                  <Link
                    to="/admin"
                    className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
                    title="Panel de administración"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </Link>
                )}

                {/* Botón de cerrar sesión */}
                <button
                  onClick={handleLogout}
                  className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                  title="Cerrar sesión"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Contenido principal */}
      <main className="p-4">
        {tablesError && (
          <div className="mb-4 bg-red-50 border border-red-200 rounded-md p-4">
            <div className="flex">
              <svg className="h-5 w-5 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <div className="ml-3">
                <p className="text-sm text-red-700">{tablesError}</p>
              </div>
            </div>
          </div>
        )}

        {/* Plano de mesas */}
        <TableFloorPlan />
      </main>

      {/* Modal de mesa */}
      {showTableModal && selectedTable && (
        <TableModal
          table={selectedTable}
          onClose={handleCloseModal}
        />
      )}
    </div>
  );
};

export default Dashboard;