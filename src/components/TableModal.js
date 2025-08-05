import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useTable } from '../contexts/TableContext';
import { useProduct } from '../contexts/ProductContext';
import { differenceInMinutes, format } from 'date-fns';
import LoadingSpinner from './ui/LoadingSpinner';

const TableModal = ({ table, onClose }) => {
  const { user } = useAuth();
  const { 
    openTable, 
    updateTableOrder, 
    printTableBill, 
    reopenTable, 
    closeTable, 
    loading: tableLoading 
  } = useTable();
  const { 
    products, 
    getProductsByCategory, 
    formatPrice, 
    calculateOrderTotal 
  } = useProduct();

  const [currentOrder, setCurrentOrder] = useState(table?.pedido_actual_detalle || []);
  const [selectedCategory, setSelectedCategory] = useState('cocina');
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentData, setPaymentData] = useState({
    method: 'efectivo',
    tip: 0
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Actualizar pedido cuando cambie la mesa
  useEffect(() => {
    setCurrentOrder(table?.pedido_actual_detalle || []);
  }, [table]);

  const isTableAvailable = table?.estado === 'disponible';
  const isTableOccupied = table?.estado === 'ocupada';
  const isBillPrinted = table?.estado === 'cuenta_impresa';
  const canEditOrder = isTableOccupied;
  const canPrintBill = isTableOccupied && currentOrder.length > 0;
  const canReopen = isBillPrinted;
  const canClose = user?.role === 'admin' && isBillPrinted;

  const handleOpenTable = async () => {
    try {
      setLoading(true);
      setError('');
      await openTable(table.id);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const addProductToOrder = (product) => {
    const existingItem = currentOrder.find(item => item.id === product.id);
    
    if (existingItem) {
      setCurrentOrder(prev => 
        prev.map(item => 
          item.id === product.id 
            ? { ...item, cantidad: item.cantidad + 1 }
            : item
        )
      );
    } else {
      setCurrentOrder(prev => [
        ...prev,
        {
          id: product.id,
          nombre: product.nombre,
          precio: product.precio,
          categoria: product.categoria,
          tiempo_preparacion_estimado: product.tiempo_preparacion_estimado,
          cantidad: 1
        }
      ]);
    }
  };

  const removeProductFromOrder = (productId) => {
    setCurrentOrder(prev => prev.filter(item => item.id !== productId));
  };

  const updateProductQuantity = (productId, quantity) => {
    if (quantity <= 0) {
      removeProductFromOrder(productId);
      return;
    }

    setCurrentOrder(prev => 
      prev.map(item => 
        item.id === productId 
          ? { ...item, cantidad: quantity }
          : item
      )
    );
  };

  const saveOrder = async () => {
    try {
      setLoading(true);
      setError('');
      await updateTableOrder(table.id, currentOrder);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handlePrintBill = async () => {
    try {
      setLoading(true);
      setError('');
      await printTableBill(table.id);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleReopenTable = async () => {
    try {
      setLoading(true);
      setError('');
      await reopenTable(table.id);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCloseTable = async () => {
    try {
      setLoading(true);
      setError('');
      
      const result = await closeTable(
        table.id, 
        paymentData.method, 
        paymentData.tip
      );
      
      setShowPaymentModal(false);
      onClose();
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const getTimeElapsed = () => {
    if (!table?.hora_apertura_pedido) return null;
    
    const openTime = new Date(table.hora_apertura_pedido);
    const now = new Date();
    const minutes = differenceInMinutes(now, openTime);
    
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  };

  const orderTotal = calculateOrderTotal(currentOrder);
  const hasOrderChanges = JSON.stringify(currentOrder) !== JSON.stringify(table?.pedido_actual_detalle || []);

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-content">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              Mesa {table?.identificador}
            </h2>
            <div className="flex items-center space-x-4 mt-2">
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                isTableAvailable ? 'bg-gray-100 text-gray-800' :
                isTableOccupied ? 'bg-yellow-100 text-yellow-800' :
                isBillPrinted ? 'bg-blue-100 text-blue-800' :
                'bg-gray-100 text-gray-800'
              }`}>
                {isTableAvailable ? 'Disponible' :
                 isTableOccupied ? 'Ocupada' :
                 isBillPrinted ? 'Cuenta Impresa' :
                 'Desconocido'}
              </span>
              
              {table?.usuario_nombre && (
                <span className="text-sm text-gray-500">
                  Garzón: {table.usuario_nombre}
                </span>
              )}
              
              {table?.hora_apertura_pedido && (
                <span className="text-sm text-gray-500">
                  Tiempo: {getTimeElapsed()}
                </span>
              )}
            </div>
          </div>
          
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Error message */}
        {error && (
          <div className="mx-6 mt-4 bg-red-50 border border-red-200 rounded-md p-3">
            <div className="flex">
              <svg className="h-5 w-5 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <div className="ml-3">
                <p className="text-sm text-red-700">{error}</p>
              </div>
            </div>
          </div>
        )}

        {/* Content */}
        <div className="flex-1 overflow-hidden">
          {isTableAvailable ? (
            // Mesa disponible - mostrar botón para abrir
            <div className="p-6 text-center">
              <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
              <h3 className="mt-2 text-lg font-medium text-gray-900">Mesa Disponible</h3>
              <p className="mt-1 text-sm text-gray-500">
                Haz clic en "Abrir Mesa" para comenzar a tomar el pedido.
              </p>
              <div className="mt-6">
                <button
                  onClick={handleOpenTable}
                  disabled={loading}
                  className="btn-primary"
                >
                  {loading ? <LoadingSpinner size="small" color="white" /> : 'Abrir Mesa'}
                </button>
              </div>
            </div>
          ) : (
            // Mesa ocupada o con cuenta impresa - mostrar contenido del pedido
            <div className="flex h-96">
              {/* Panel izquierdo - Productos */}
              {canEditOrder && (
                <div className="w-1/2 border-r border-gray-200 flex flex-col">
                  <div className="p-4 border-b border-gray-200">
                    <h3 className="text-lg font-medium text-gray-900">Productos</h3>
                    
                    {/* Categorías */}
                    <div className="flex space-x-2 mt-3">
                      <button
                        onClick={() => setSelectedCategory('cocina')}
                        className={`px-3 py-1 rounded-md text-sm font-medium ${
                          selectedCategory === 'cocina'
                            ? 'bg-primary-100 text-primary-700'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        Cocina
                      </button>
                      <button
                        onClick={() => setSelectedCategory('barra')}
                        className={`px-3 py-1 rounded-md text-sm font-medium ${
                          selectedCategory === 'barra'
                            ? 'bg-primary-100 text-primary-700'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        Barra
                      </button>
                    </div>
                  </div>
                  
                  {/* Lista de productos */}
                  <div className="flex-1 overflow-y-auto p-4">
                    <div className="grid grid-cols-2 gap-2">
                      {getProductsByCategory(selectedCategory).map((product) => (
                        <button
                          key={product.id}
                          onClick={() => addProductToOrder(product)}
                          className="p-3 text-left border border-gray-200 rounded-lg hover:border-primary-300 hover:bg-primary-50 transition-colors"
                        >
                          <div className="font-medium text-sm text-gray-900">{product.nombre}</div>
                          <div className="text-xs text-gray-500 mt-1">{formatPrice(product.precio)}</div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Panel derecho - Pedido actual */}
              <div className={`${canEditOrder ? 'w-1/2' : 'w-full'} flex flex-col`}>
                <div className="p-4 border-b border-gray-200">
                  <h3 className="text-lg font-medium text-gray-900">
                    Pedido Actual
                    {currentOrder.length > 0 && (
                      <span className="ml-2 text-sm text-gray-500">
                        ({currentOrder.reduce((sum, item) => sum + item.cantidad, 0)} items)
                      </span>
                    )}
                  </h3>
                </div>
                
                <div className="flex-1 overflow-y-auto p-4">
                  {currentOrder.length > 0 ? (
                    <div className="space-y-3">
                      {currentOrder.map((item) => (
                        <div key={item.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <div className="flex-1">
                            <div className="font-medium text-sm text-gray-900">{item.nombre}</div>
                            <div className="text-xs text-gray-500">{formatPrice(item.precio)} c/u</div>
                          </div>
                          
                          {canEditOrder ? (
                            <div className="flex items-center space-x-2">
                              <button
                                onClick={() => updateProductQuantity(item.id, item.cantidad - 1)}
                                className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center hover:bg-gray-300"
                              >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 12H4" />
                                </svg>
                              </button>
                              
                              <span className="w-8 text-center font-medium">{item.cantidad}</span>
                              
                              <button
                                onClick={() => updateProductQuantity(item.id, item.cantidad + 1)}
                                className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center hover:bg-gray-300"
                              >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                                </svg>
                              </button>
                              
                              <button
                                onClick={() => removeProductFromOrder(item.id)}
                                className="w-8 h-8 rounded-full bg-red-100 text-red-600 flex items-center justify-center hover:bg-red-200"
                              >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                              </button>
                            </div>
                          ) : (
                            <div className="text-sm font-medium text-gray-900">
                              x{item.cantidad}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                      </svg>
                      <h3 className="mt-2 text-sm font-medium text-gray-900">Sin productos</h3>
                      <p className="mt-1 text-sm text-gray-500">
                        {canEditOrder ? 'Agrega productos desde el panel izquierdo.' : 'Esta mesa no tiene pedidos.'}
                      </p>
                    </div>
                  )}
                </div>
                
                {/* Total */}
                {currentOrder.length > 0 && (
                  <div className="p-4 border-t border-gray-200 bg-gray-50">
                    <div className="flex justify-between items-center">
                      <span className="text-lg font-medium text-gray-900">Total:</span>
                      <span className="text-xl font-bold text-gray-900">{formatPrice(orderTotal)}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer - Botones de acción */}
        <div className="flex items-center justify-between p-6 border-t border-gray-200">
          <div className="flex space-x-3">
            {canEditOrder && hasOrderChanges && (
              <button
                onClick={saveOrder}
                disabled={loading}
                className="btn-success"
              >
                {loading ? <LoadingSpinner size="small" color="white" /> : 'Guardar Pedido'}
              </button>
            )}
            
            {canPrintBill && (
              <button
                onClick={handlePrintBill}
                disabled={loading}
                className="btn-primary"
              >
                {loading ? <LoadingSpinner size="small" color="white" /> : 'Imprimir Cuenta'}
              </button>
            )}
            
            {canReopen && (
              <button
                onClick={handleReopenTable}
                disabled={loading}
                className="btn-warning"
              >
                {loading ? <LoadingSpinner size="small" color="white" /> : 'Reabrir Mesa'}
              </button>
            )}
            
            {canClose && (
              <button
                onClick={() => setShowPaymentModal(true)}
                disabled={loading}
                className="btn-success"
              >
                Cerrar Mesa
              </button>
            )}
          </div>
          
          <button
            onClick={onClose}
            className="btn-secondary"
          >
            Cerrar
          </button>
        </div>
      </div>

      {/* Modal de pago */}
      {showPaymentModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
            <div className="p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Cerrar Mesa</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Método de Pago
                  </label>
                  <select
                    value={paymentData.method}
                    onChange={(e) => setPaymentData(prev => ({ ...prev, method: e.target.value }))}
                    className="input-field"
                  >
                    <option value="efectivo">Efectivo</option>
                    <option value="tarjeta">Tarjeta</option>
                    <option value="transferencia">Transferencia</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Propina
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="100"
                    value={paymentData.tip}
                    onChange={(e) => setPaymentData(prev => ({ ...prev, tip: parseFloat(e.target.value) || 0 }))}
                    className="input-field"
                    placeholder="0"
                  />
                </div>
                
                <div className="bg-gray-50 p-3 rounded-lg">
                  <div className="flex justify-between text-sm">
                    <span>Subtotal:</span>
                    <span>{formatPrice(orderTotal)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Propina:</span>
                    <span>{formatPrice(paymentData.tip)}</span>
                  </div>
                  <div className="flex justify-between text-lg font-bold border-t pt-2 mt-2">
                    <span>Total:</span>
                    <span>{formatPrice(orderTotal + paymentData.tip)}</span>
                  </div>
                </div>
              </div>
              
              <div className="flex space-x-3 mt-6">
                <button
                  onClick={handleCloseTable}
                  disabled={loading}
                  className="btn-success flex-1"
                >
                  {loading ? <LoadingSpinner size="small" color="white" /> : 'Confirmar Cierre'}
                </button>
                <button
                  onClick={() => setShowPaymentModal(false)}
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

export default TableModal;