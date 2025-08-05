import React, { useState, useEffect } from 'react';
import { useTable } from '../contexts/TableContext';
import TableComponent from './TableComponent';
import LoadingSpinner from './ui/LoadingSpinner';

const TableFloorPlan = () => {
  const { 
    tables, 
    loading, 
    error, 
    getTablesByZone, 
    setSelectedTable,
    refreshTablesStatus
  } = useTable();

  const [activeZone, setActiveZone] = useState('salon');
  const [tableStatuses, setTableStatuses] = useState({});

  const zones = [
    { id: 'salon', name: 'Salón', icon: '🏛️' },
    { id: 'terraza', name: 'Terraza', icon: '🌿' },
    { id: 'balcon', name: 'Balcón', icon: '🏙️' }
  ];

  // Actualizar estados de mesas cada 30 segundos
  useEffect(() => {
    const interval = setInterval(() => {
      updateTableStatuses();
    }, 30000);

    return () => clearInterval(interval);
  }, [tables]);

  // Actualizar estados cuando cambien las mesas
  useEffect(() => {
    updateTableStatuses();
  }, [tables]);

  const updateTableStatuses = () => {
    const statuses = {};
    tables.forEach(table => {
      statuses[table.id] = calculateTableStatus(table);
    });
    setTableStatuses(statuses);
  };

  const calculateTableStatus = (table) => {
    if (table.estado === 'disponible') {
      return { color: 'gray', status: 'disponible' };
    }

    if (table.estado === 'cuenta_impresa') {
      return { color: 'blue', status: 'cuenta_impresa' };
    }

    if (table.estado === 'ocupada' && table.hora_apertura_pedido) {
      const now = new Date();
      const openTime = new Date(table.hora_apertura_pedido);
      const minutesElapsed = Math.floor((now - openTime) / (1000 * 60));

      // Calcular tiempo estimado basado en los productos del pedido
      const order = table.pedido_actual_detalle || [];
      const estimatedTime = order.length > 0 
        ? Math.max(...order.map(item => item.tiempo_preparacion_estimado || 10))
        : 10;

      if (minutesElapsed <= estimatedTime) {
        return { color: 'green', status: 'ocupada', minutesElapsed, estimatedTime };
      } else if (minutesElapsed <= estimatedTime * 1.5) {
        return { color: 'yellow', status: 'ocupada', minutesElapsed, estimatedTime };
      } else {
        return { color: 'red', status: 'ocupada', minutesElapsed, estimatedTime };
      }
    }

    return { color: 'gray', status: 'unknown' };
  };

  const handleTableClick = (table) => {
    setSelectedTable(table);
  };

  const getZoneTables = (zone) => {
    return getTablesByZone(zone);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <LoadingSpinner size="large" />
          <p className="mt-4 text-gray-600">Cargando plano de mesas...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6">
        <div className="flex items-center">
          <svg className="h-6 w-6 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <div className="ml-3">
            <h3 className="text-lg font-medium text-red-800">Error al cargar las mesas</h3>
            <p className="mt-2 text-sm text-red-700">{error}</p>
          </div>
        </div>
        <div className="mt-4">
          <button
            onClick={refreshTablesStatus}
            className="btn-primary"
          >
            Reintentar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Pestañas de zonas */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {zones.map((zone) => {
            const zoneTables = getZoneTables(zone.id);
            const availableTables = zoneTables.filter(t => t.estado === 'disponible').length;
            const occupiedTables = zoneTables.filter(t => t.estado === 'ocupada').length;
            const billPrintedTables = zoneTables.filter(t => t.estado === 'cuenta_impresa').length;

            return (
              <button
                key={zone.id}
                onClick={() => setActiveZone(zone.id)}
                className={`group relative py-4 px-6 border-b-2 font-medium text-sm transition-colors ${
                  activeZone === zone.id
                    ? 'border-primary-500 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center space-x-2">
                  <span className="text-lg">{zone.icon}</span>
                  <span>{zone.name}</span>
                  <span className="text-xs text-gray-400">({zoneTables.length})</span>
                </div>
                
                {/* Indicadores de estado */}
                <div className="flex items-center space-x-1 mt-1">
                  {availableTables > 0 && (
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs bg-gray-100 text-gray-800">
                      {availableTables} disp.
                    </span>
                  )}
                  {occupiedTables > 0 && (
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs bg-yellow-100 text-yellow-800">
                      {occupiedTables} ocup.
                    </span>
                  )}
                  {billPrintedTables > 0 && (
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs bg-blue-100 text-blue-800">
                      {billPrintedTables} por pagar
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Leyenda de colores */}
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <h3 className="text-sm font-medium text-gray-900 mb-3">Estado de las Mesas</h3>
        <div className="flex flex-wrap gap-4">
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-gray-100 border border-gray-300 rounded"></div>
            <span className="text-sm text-gray-600">Disponible</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-green-500 rounded"></div>
            <span className="text-sm text-gray-600">En tiempo</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-yellow-500 rounded"></div>
            <span className="text-sm text-gray-600">Atención requerida</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-red-500 rounded"></div>
            <span className="text-sm text-gray-600">Retrasado</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-blue-500 rounded"></div>
            <span className="text-sm text-gray-600">Cuenta impresa</span>
          </div>
        </div>
      </div>

      {/* Área de mesas de la zona activa */}
      <div className="zone-container">
        <div className="zone-title flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="text-2xl">{zones.find(z => z.id === activeZone)?.icon}</span>
            <span>{zones.find(z => z.id === activeZone)?.name}</span>
          </div>
          <button
            onClick={refreshTablesStatus}
            className="text-sm text-gray-500 hover:text-gray-700 flex items-center space-x-1"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            <span>Actualizar</span>
          </button>
        </div>

        <div className="grid grid-cols-auto-fit-minmax gap-4 p-4 min-h-[400px]">
          {getZoneTables(activeZone).length > 0 ? (
            getZoneTables(activeZone).map((table) => (
              <TableComponent
                key={table.id}
                table={table}
                status={tableStatuses[table.id]}
                onClick={() => handleTableClick(table)}
              />
            ))
          ) : (
            <div className="col-span-full flex items-center justify-center py-12">
              <div className="text-center">
                <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
                <h3 className="mt-2 text-sm font-medium text-gray-900">No hay mesas en esta zona</h3>
                <p className="mt-1 text-sm text-gray-500">
                  Las mesas aparecerán aquí cuando sean creadas por el administrador.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TableFloorPlan;