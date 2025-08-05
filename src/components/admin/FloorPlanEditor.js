import React, { useState, useEffect } from 'react';
import { useTable } from '../../contexts/TableContext';
import LoadingSpinner from '../ui/LoadingSpinner';

const FloorPlanEditor = () => {
  const { 
    tables, 
    loading, 
    error, 
    createTable, 
    updateTablePosition, 
    deleteTable,
    getTablesByZone 
  } = useTable();

  const [activeZone, setActiveZone] = useState('salon');
  const [editMode, setEditMode] = useState(false);
  const [selectedTable, setSelectedTable] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTableData, setNewTableData] = useState({
    zona: 'salon',
    numero_en_zona: 1,
    posicion_x: 100,
    posicion_y: 100
  });

  const zones = [
    { id: 'salon', name: 'Salón', color: 'bg-blue-500' },
    { id: 'terraza', name: 'Terraza', color: 'bg-green-500' },
    { id: 'balcon', name: 'Balcón', color: 'bg-purple-500' }
  ];

  const getNextTableNumber = (zona) => {
    const zoneTables = getTablesByZone(zona);
    if (zoneTables.length === 0) return 1;
    
    const maxNumber = Math.max(...zoneTables.map(t => t.numero_en_zona));
    return maxNumber + 1;
  };

  const handleCreateTable = async () => {
    try {
      const nextNumber = getNextTableNumber(newTableData.zona);
      const tableData = {
        ...newTableData,
        numero_en_zona: nextNumber
      };
      
      await createTable(tableData);
      setShowCreateModal(false);
      setNewTableData({
        zona: 'salon',
        numero_en_zona: 1,
        posicion_x: 100,
        posicion_y: 100
      });
    } catch (error) {
      console.error('Error al crear mesa:', error);
    }
  };

  const handleDeleteTable = async (tableId) => {
    if (window.confirm('¿Estás seguro de que deseas eliminar esta mesa?')) {
      try {
        await deleteTable(tableId);
        setSelectedTable(null);
      } catch (error) {
        console.error('Error al eliminar mesa:', error);
      }
    }
  };

  const handleTableDrag = async (tableId, newX, newY) => {
    try {
      await updateTablePosition(tableId, newX, newY);
    } catch (error) {
      console.error('Error al mover mesa:', error);
    }
  };

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center">
        <LoadingSpinner size="large" />
        <span className="ml-4">Cargando editor de plano...</span>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Editor de Plano</h1>
          <p className="text-gray-600">Gestiona la distribución de mesas por zonas</p>
        </div>
        
        <div className="flex space-x-3">
          <button
            onClick={() => setEditMode(!editMode)}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              editMode 
                ? 'bg-red-100 text-red-700 hover:bg-red-200' 
                : 'bg-blue-100 text-blue-700 hover:bg-blue-200'
            }`}
          >
            {editMode ? 'Salir del Modo Edición' : 'Modo Edición'}
          </button>
          
          <button
            onClick={() => setShowCreateModal(true)}
            className="btn-primary"
          >
            + Agregar Mesa
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 rounded-md p-4">
          <p className="text-red-700">{error}</p>
        </div>
      )}

      {/* Zone Tabs */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="-mb-px flex space-x-8">
          {zones.map((zone) => {
            const zoneTables = getTablesByZone(zone.id);
            
            return (
              <button
                key={zone.id}
                onClick={() => setActiveZone(zone.id)}
                className={`py-4 px-6 border-b-2 font-medium text-sm transition-colors ${
                  activeZone === zone.id
                    ? 'border-primary-500 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center space-x-2">
                  <div className={`w-3 h-3 rounded-full ${zone.color}`}></div>
                  <span>{zone.name}</span>
                  <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                    {zoneTables.length}
                  </span>
                </div>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Canvas Area */}
      <div className="bg-white rounded-lg border-2 border-gray-200 min-h-[600px] relative overflow-hidden">
        <div className="absolute inset-0 bg-grid-pattern opacity-10"></div>
        
        {/* Grid overlay for alignment */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none">
          <defs>
            <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#e5e7eb" strokeWidth="1"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
        
        {/* Tables */}
        {getTablesByZone(activeZone).map((table) => (
          <TableEditor
            key={table.id}
            table={table}
            editMode={editMode}
            selected={selectedTable?.id === table.id}
            onSelect={() => setSelectedTable(table)}
            onDrag={(newX, newY) => handleTableDrag(table.id, newX, newY)}
            onDelete={() => handleDeleteTable(table.id)}
          />
        ))}
        
        {/* Zone info */}
        <div className="absolute top-4 left-4 bg-white rounded-lg shadow-md p-4 border">
          <h3 className="font-semibold text-gray-900">
            {zones.find(z => z.id === activeZone)?.name}
          </h3>
          <p className="text-sm text-gray-600">
            {getTablesByZone(activeZone).length} mesas
          </p>
          {editMode && (
            <p className="text-xs text-blue-600 mt-1">
              Arrastra las mesas para reposicionarlas
            </p>
          )}
        </div>
      </div>

      {/* Selected Table Info */}
      {selectedTable && (
        <div className="mt-6 bg-white rounded-lg border border-gray-200 p-4">
          <h3 className="text-lg font-semibold text-gray-900 mb-3">
            Mesa {selectedTable.identificador}
          </h3>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Zona</label>
              <p className="mt-1 text-sm text-gray-900 capitalize">{selectedTable.zona}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Número</label>
              <p className="mt-1 text-sm text-gray-900">{selectedTable.numero_en_zona}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Posición X</label>
              <p className="mt-1 text-sm text-gray-900">{selectedTable.posicion_x}px</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Posición Y</label>
              <p className="mt-1 text-sm text-gray-900">{selectedTable.posicion_y}px</p>
            </div>
          </div>
          
          <div className="mt-4 flex space-x-3">
            <button
              onClick={() => handleDeleteTable(selectedTable.id)}
              className="btn-danger"
              disabled={selectedTable.estado !== 'disponible'}
            >
              Eliminar Mesa
            </button>
            {selectedTable.estado !== 'disponible' && (
              <p className="text-sm text-gray-500 flex items-center">
                No se puede eliminar una mesa ocupada
              </p>
            )}
          </div>
        </div>
      )}

      {/* Create Table Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
            <div className="p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Crear Nueva Mesa
              </h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Zona
                  </label>
                  <select
                    value={newTableData.zona}
                    onChange={(e) => setNewTableData(prev => ({ ...prev, zona: e.target.value }))}
                    className="input-field"
                  >
                    {zones.map(zone => (
                      <option key={zone.id} value={zone.id}>
                        {zone.name}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Posición X
                  </label>
                  <input
                    type="number"
                    min="50"
                    max="800"
                    step="10"
                    value={newTableData.posicion_x}
                    onChange={(e) => setNewTableData(prev => ({ ...prev, posicion_x: parseInt(e.target.value) }))}
                    className="input-field"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Posición Y
                  </label>
                  <input
                    type="number"
                    min="50"
                    max="500"
                    step="10"
                    value={newTableData.posicion_y}
                    onChange={(e) => setNewTableData(prev => ({ ...prev, posicion_y: parseInt(e.target.value) }))}
                    className="input-field"
                  />
                </div>
                
                <div className="bg-gray-50 p-3 rounded">
                  <p className="text-sm text-gray-600">
                    La mesa se creará como <strong>{newTableData.zona.charAt(0).toUpperCase()}{getNextTableNumber(newTableData.zona)}</strong>
                  </p>
                </div>
              </div>
              
              <div className="flex space-x-3 mt-6">
                <button
                  onClick={handleCreateTable}
                  className="btn-primary flex-1"
                >
                  Crear Mesa
                </button>
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="btn-secondary"
                >
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Componente para editar mesas individuales
const TableEditor = ({ table, editMode, selected, onSelect, onDrag, onDelete }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  const handleMouseDown = (e) => {
    if (!editMode) {
      onSelect();
      return;
    }

    setIsDragging(true);
    setDragStart({
      x: e.clientX - table.posicion_x,
      y: e.clientY - table.posicion_y
    });
  };

  const handleMouseMove = (e) => {
    if (!isDragging || !editMode) return;

    const newX = Math.max(20, Math.min(800, e.clientX - dragStart.x));
    const newY = Math.max(20, Math.min(500, e.clientY - dragStart.y));
    
    onDrag(newX, newY);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  React.useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging]);

  const getTableStatusColor = () => {
    switch (table.estado) {
      case 'disponible':
        return 'bg-gray-100 border-gray-300 text-gray-700';
      case 'ocupada':
        return 'bg-yellow-400 border-yellow-500 text-yellow-900';
      case 'cuenta_impresa':
        return 'bg-blue-400 border-blue-500 text-blue-900';
      default:
        return 'bg-gray-100 border-gray-300 text-gray-700';
    }
  };

  return (
    <div
      className={`absolute w-20 h-20 rounded-lg border-2 flex items-center justify-center font-bold text-sm cursor-pointer transition-all duration-200 ${
        getTableStatusColor()
      } ${
        selected ? 'ring-4 ring-primary-300' : ''
      } ${
        editMode ? 'hover:shadow-lg' : ''
      } ${
        isDragging ? 'shadow-xl scale-110 z-10' : ''
      }`}
      style={{
        left: `${table.posicion_x}px`,
        top: `${table.posicion_y}px`,
        cursor: editMode ? 'move' : 'pointer'
      }}
      onMouseDown={handleMouseDown}
    >
      <div className="text-center">
        <div className="text-lg">{table.identificador}</div>
        {table.estado !== 'disponible' && (
          <div className="text-xs opacity-75">
            {table.estado === 'ocupada' ? 'Ocupada' : 'Por Pagar'}
          </div>
        )}
      </div>
      
      {editMode && selected && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
          className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center text-xs"
          disabled={table.estado !== 'disponible'}
        >
          ×
        </button>
      )}
    </div>
  );
};

export default FloorPlanEditor;