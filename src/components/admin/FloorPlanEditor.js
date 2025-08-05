import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useTable } from '../../contexts/TableContext';
import LoadingSpinner from '../ui/LoadingSpinner';

// Componente para una mesa individual en el plano
const TableEditorComponent = ({ table, selected, onSelect, onDragStop }) => {
  const [position, setPosition] = useState({ x: table.posicion_x, y: table.posicion_y });
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef({ x: 0, y: 0, startX: 0, startY: 0 });

  useEffect(() => {
    setPosition({ x: table.posicion_x, y: table.posicion_y });
  }, [table.posicion_x, table.posicion_y]);

  const handleMouseDown = useCallback((e) => {
    setIsDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      startX: table.posicion_x,
      startY: table.posicion_y
    };
    e.preventDefault();
  }, [table.posicion_x, table.posicion_y]);

  const handleMouseMove = useCallback((e) => {
    if (!isDragging) return;
    const { x, y, startX, startY } = dragStartRef.current;
    const dx = e.clientX - x;
    const dy = e.clientY - y;
    const newX = Math.max(10, Math.min(850, startX + dx));
    const newY = Math.max(10, Math.min(500, startY + dy));
    setPosition({ x: newX, y: newY });
  }, [isDragging]);

  const handleMouseUp = useCallback(() => {
    if (!isDragging) return;
    setIsDragging(false);
    if (position.x !== table.posicion_x || position.y !== table.posicion_y) {
      onDragStop(table.id, position.x, position.y);
    }
  }, [isDragging, onDragStop, position, table]);

  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp, { once: true });
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, handleMouseMove, handleMouseUp]);

  return (
    <div
      className={`absolute w-24 h-24 rounded-lg border-2 flex items-center justify-center font-bold text-sm transition-all duration-200 cursor-grab ${table.estado === 'disponible' ? 'bg-gray-100 border-gray-300' : 'bg-yellow-100 border-yellow-300'} ${selected ? 'ring-4 ring-primary-300 shadow-xl' : ''} ${isDragging ? 'shadow-2xl scale-110 z-10 cursor-grabbing' : ''}`}
      style={{ left: `${position.x}px`, top: `${position.y}px`, touchAction: 'none' }}
      onMouseDown={handleMouseDown}
      onClick={() => onSelect(table)}
    >
      <div className="text-center pointer-events-none">
        <div className="text-xl">{table.identificador}</div>
        {table.estado !== 'disponible' && <div className="text-xs opacity-75 capitalize text-red-600 font-semibold">{table.estado.replace('_', ' ')}</div>}
      </div>
    </div>
  );
};

// Panel para editar la mesa seleccionada
const EditPanel = ({ table, zones, onSave, onDelete, onCancel, tablesInZone }) => {
  const [details, setDetails] = useState({ zona: table.zona, numero_en_zona: table.numero_en_zona });
  const [error, setError] = useState('');

  const handleSave = () => {
    setError('');
    const numero = parseInt(details.numero_en_zona, 10);
    if (!numero || numero <= 0) {
      setError('El número de mesa debe ser un valor positivo.');
      return;
    }
    if (tablesInZone.some(t => t.numero_en_zona === numero && t.id !== table.id)) {
      setError(`El número de mesa ${numero} ya existe en la zona ${details.zona}.`);
      return;
    }
    onSave(table.id, details);
  };

  return (
    <div className="mt-6 bg-white rounded-lg border-2 border-primary-300 p-4 flex-shrink-0 shadow-lg">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Editar Mesa {table.identificador}</h3>
        <button onClick={onCancel} className="text-gray-400 hover:text-gray-600 text-2xl">&times;</button>
      </div>
      {error && <p className="text-sm text-red-600 mb-3">{error}</p>}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">Número</label>
          <input type="number" value={details.numero_en_zona} onChange={(e) => setDetails(d => ({ ...d, numero_en_zona: parseInt(e.target.value, 10) || '' }))} className="input-field mt-1" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Zona</label>
          <select value={details.zona} onChange={(e) => setDetails(d => ({ ...d, zona: e.target.value }))} className="input-field mt-1">
            {zones.map(z => <option key={z.id} value={z.id}>{z.name}</option>)}
          </select>
        </div>
        <div className="flex items-end space-x-3">
          <button onClick={handleSave} className="btn-success w-full">Guardar</button>
          <button onClick={() => onDelete(table.id)} className="btn-danger w-full" disabled={table.estado !== 'disponible'}>Eliminar</button>
        </div>
      </div>
      {table.estado !== 'disponible' && <p className="text-xs text-red-500 mt-2">No se puede eliminar ni editar una mesa que no está disponible.</p>}
    </div>
  );
};


// Editor principal del plano
const FloorPlanEditor = () => {
  const { tables, loading, error, createTable, updateTablePosition, deleteTable, updateTableDetails, getTablesByZone } = useTable();
  const canvasRef = useRef(null);
  const [activeZone, setActiveZone] = useState('salon');
  const [selectedTable, setSelectedTable] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTableData, setNewTableData] = useState({ zona: 'salon', numero_en_zona: '' });
  const [formError, setFormError] = useState('');

  const zones = [
    { id: 'salon', name: 'Salón', color: 'bg-blue-500' },
    { id: 'terraza', name: 'Terraza', color: 'bg-green-500' },
    { id: 'balcon', name: 'Balcón', color: 'bg-purple-500' }
  ];

  const handleCreateTable = async () => {
    setFormError('');
    const numero = parseInt(newTableData.numero_en_zona, 10);
    if (!numero || numero <= 0) {
      setFormError('El número de mesa debe ser un valor positivo.');
      return;
    }
    if (getTablesByZone(newTableData.zona).some(t => t.numero_en_zona === numero)) {
      setFormError(`El número de mesa ${numero} ya existe en la zona ${newTableData.zona}.`);
      return;
    }
    try {
      await createTable({ ...newTableData, numero_en_zona: numero, posicion_x: 50, posicion_y: 50 });
      setShowCreateModal(false);
    } catch (error) {
      setFormError(error.message || 'Ocurrió un error.');
    }
  };

  const handleUpdateDetails = async (tableId, details) => {
    try {
      await updateTableDetails(tableId, details);
      setSelectedTable(null); // Deseleccionar después de guardar
    } catch (error) {
      alert(`Error al guardar: ${error.message}`);
    }
  };
  
  const handleCanvasClick = (e) => {
    if (e.target === canvasRef.current) {
      setSelectedTable(null);
    }
  };

  const openCreateModal = () => {
    setNewTableData({ zona: activeZone, numero_en_zona: '' });
    setFormError('');
    setShowCreateModal(true);
  };
  
  if (loading && tables.length === 0) {
    return <div className="p-6 flex items-center justify-center h-full"><LoadingSpinner size="large" /><span className="ml-4">Cargando...</span></div>;
  }

  return (
    <div className="p-6 flex flex-col h-full bg-gray-50">
      <div className="flex justify-between items-center mb-6 flex-shrink-0">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Editor de Plano</h1>
          <p className="text-gray-600">Arrastra las mesas para posicionarlas. Haz clic para editar.</p>
        </div>
        <button onClick={openCreateModal} className="btn-primary">+ Agregar Mesa</button>
      </div>

      {error && <div className="mb-6 bg-red-50 p-4 rounded-md"><p className="text-red-700">{error}</p></div>}

      <div className="border-b border-gray-200 mb-6 flex-shrink-0">
        <nav className="-mb-px flex space-x-8">
          {zones.map((zone) => (
            <button key={zone.id} onClick={() => { setActiveZone(zone.id); setSelectedTable(null); }} className={`py-4 px-6 border-b-2 font-medium text-sm transition-colors ${activeZone === zone.id ? 'border-primary-500 text-primary-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
              <div className="flex items-center space-x-2"><div className={`w-3 h-3 rounded-full ${zone.color}`}></div><span>{zone.name}</span><span className="text-xs bg-gray-200 px-2 py-1 rounded">{getTablesByZone(zone.id).length}</span></div>
            </button>
          ))}
        </nav>
      </div>

      <div ref={canvasRef} onClick={handleCanvasClick} className="bg-white rounded-lg border-2 border-dashed relative flex-grow overflow-hidden">
        <svg width="100%" height="100%" className="absolute"><defs><pattern id="grid" width="25" height="25" patternUnits="userSpaceOnUse"><path d="M 25 0 L 0 0 0 25" fill="none" stroke="#e5e7eb" strokeWidth="1"/></pattern></defs><rect width="100%" height="100%" fill="url(#grid)" /></svg>
        {getTablesByZone(activeZone).map((table) => <TableEditorComponent key={table.id} table={table} selected={selectedTable?.id === table.id} onSelect={setSelectedTable} onDragStop={updateTablePosition} />)}
      </div>

      {selectedTable && <EditPanel table={selectedTable} zones={zones} onSave={handleUpdateDetails} onDelete={deleteTable} onCancel={() => setSelectedTable(null)} tablesInZone={getTablesByZone(selectedTable.zona)} />}
      
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
            <div className="p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Crear Nueva Mesa</h3>
              {formError && <div className="mb-4 bg-red-50 p-3 rounded-md"><p className="text-sm text-red-700">{formError}</p></div>}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium">Zona</label>
                  <p className="font-semibold">{zones.find(z => z.id === newTableData.zona)?.name}</p>
                </div>
                <div>
                  <label htmlFor="tableNumber" className="block text-sm font-medium">Número de Mesa</label>
                  <input id="tableNumber" type="number" value={newTableData.numero_en_zona} onChange={(e) => setNewTableData(prev => ({...prev, numero_en_zona: e.target.value}))} className="input-field mt-1" autoFocus />
                </div>
              </div>
              <div className="flex space-x-3 mt-6">
                <button onClick={handleCreateTable} className="btn-primary flex-1" disabled={loading}>{loading ? <LoadingSpinner size="small" /> : 'Crear Mesa'}</button>
                <button onClick={() => setShowCreateModal(false)} className="btn-secondary">Cancelar</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FloorPlanEditor;