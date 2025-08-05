import React, { useState, useEffect } from 'react';
import { format, startOfDay, endOfDay, startOfMonth, endOfMonth, subDays } from 'date-fns';
import LoadingSpinner from '../ui/LoadingSpinner';

const salesService = window.require ? window.require('../../services/salesService') : null;

const Reports = () => {
  const [activeTab, setActiveTab] = useState('daily');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [dateRange, setDateRange] = useState({
    start: format(new Date(), 'yyyy-MM-dd'),
    end: format(new Date(), 'yyyy-MM-dd')
  });
  
  const [reports, setReports] = useState({
    daily: null,
    monthly: null,
    products: null,
    users: null
  });

  useEffect(() => {
    loadReports();
  }, [activeTab, dateRange]);

  const loadReports = async () => {
    try {
      setLoading(true);
      setError('');

      if (!salesService) {
        throw new Error('Servicio de reportes no disponible');
      }

      switch (activeTab) {
        case 'daily':
          const dailyReport = await salesService.getDailySalesReport(dateRange.start);
          setReports(prev => ({ ...prev, daily: dailyReport }));
          break;
          
        case 'monthly':
          const date = new Date(dateRange.start);
          const monthlyReport = await salesService.getMonthlySalesReport(
            date.getFullYear(), 
            date.getMonth() + 1
          );
          setReports(prev => ({ ...prev, monthly: monthlyReport }));
          break;
          
        case 'products':
          const productsReport = await salesService.getTopSellingProducts(
            dateRange.start, 
            dateRange.end, 
            20
          );
          setReports(prev => ({ ...prev, products: productsReport }));
          break;
          
        case 'users':
          // Implementar reporte de usuarios
          break;
      }
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const setQuickDateRange = (range) => {
    const today = new Date();
    
    switch (range) {
      case 'today':
        setDateRange({
          start: format(today, 'yyyy-MM-dd'),
          end: format(today, 'yyyy-MM-dd')
        });
        break;
      case 'yesterday':
        const yesterday = subDays(today, 1);
        setDateRange({
          start: format(yesterday, 'yyyy-MM-dd'),
          end: format(yesterday, 'yyyy-MM-dd')
        });
        break;
      case 'last7days':
        setDateRange({
          start: format(subDays(today, 7), 'yyyy-MM-dd'),
          end: format(today, 'yyyy-MM-dd')
        });
        break;
      case 'thisMonth':
        setDateRange({
          start: format(startOfMonth(today), 'yyyy-MM-dd'),
          end: format(endOfMonth(today), 'yyyy-MM-dd')
        });
        break;
    }
  };

  const exportReport = async (format) => {
    try {
      if (!salesService) return;
      
      const data = await salesService.exportSalesData(
        dateRange.start, 
        dateRange.end, 
        format
      );
      
      if (format === 'csv') {
        const blob = new Blob([data], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `ventas_${dateRange.start}_${dateRange.end}.csv`;
        link.click();
      }
    } catch (error) {
      setError('Error al exportar reporte: ' + error.message);
    }
  };

  const tabs = [
    { id: 'daily', label: 'Reporte Diario', icon: '📅' },
    { id: 'monthly', label: 'Reporte Mensual', icon: '📊' },
    { id: 'products', label: 'Productos', icon: '🍽️' },
    { id: 'users', label: 'Usuarios', icon: '👥' }
  ];

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Reportes</h1>
          <p className="text-gray-600">Análisis de ventas y estadísticas del sistema</p>
        </div>
        
        <div className="flex space-x-3">
          <button
            onClick={() => exportReport('csv')}
            className="btn-secondary"
          >
            📥 Exportar CSV
          </button>
          <button
            onClick={loadReports}
            className="btn-primary"
          >
            🔄 Actualizar
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 rounded-md p-4">
          <p className="text-red-700">{error}</p>
        </div>
      )}

      {/* Date Range Selector */}
      <div className="bg-white rounded-lg border border-gray-200 p-4 mb-6">
        <div className="flex flex-col sm:flex-row gap-4 items-center">
          <div className="flex space-x-2">
            <button
              onClick={() => setQuickDateRange('today')}
              className="px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200 rounded"
            >
              Hoy
            </button>
            <button
              onClick={() => setQuickDateRange('yesterday')}
              className="px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200 rounded"
            >
              Ayer
            </button>
            <button
              onClick={() => setQuickDateRange('last7days')}
              className="px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200 rounded"
            >
              Últimos 7 días
            </button>
            <button
              onClick={() => setQuickDateRange('thisMonth')}
              className="px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200 rounded"
            >
              Este mes
            </button>
          </div>
          
          <div className="flex items-center space-x-2">
            <label className="text-sm font-medium text-gray-700">Desde:</label>
            <input
              type="date"
              value={dateRange.start}
              onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))}
              className="input-field w-auto"
            />
            <label className="text-sm font-medium text-gray-700">Hasta:</label>
            <input
              type="date"
              value={dateRange.end}
              onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value }))}
              className="input-field w-auto"
            />
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="-mb-px flex space-x-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === tab.id
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <span className="mr-2">{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="flex items-center justify-center py-12">
          <LoadingSpinner size="large" />
          <span className="ml-4">Cargando reporte...</span>
        </div>
      )}

      {/* Report Content */}
      {!loading && (
        <div>
          {activeTab === 'daily' && <DailyReport report={reports.daily} formatCurrency={formatCurrency} />}
          {activeTab === 'monthly' && <MonthlyReport report={reports.monthly} formatCurrency={formatCurrency} />}
          {activeTab === 'products' && <ProductsReport report={reports.products} formatCurrency={formatCurrency} />}
          {activeTab === 'users' && <UsersReport />}
        </div>
      )}
    </div>
  );
};

// Daily Report Component
const DailyReport = ({ report, formatCurrency }) => {
  if (!report) return <div className="text-center py-8 text-gray-500">Selecciona una fecha para ver el reporte</div>;

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="card p-6">
          <h3 className="text-sm font-medium text-gray-500">Total Ventas</h3>
          <p className="text-2xl font-bold text-gray-900">{report.resumen.total_ventas}</p>
        </div>
        <div className="card p-6">
          <h3 className="text-sm font-medium text-gray-500">Ingresos</h3>
          <p className="text-2xl font-bold text-green-600">{formatCurrency(report.resumen.total_ingresos || 0)}</p>
        </div>
        <div className="card p-6">
          <h3 className="text-sm font-medium text-gray-500">Propinas</h3>
          <p className="text-2xl font-bold text-blue-600">{formatCurrency(report.resumen.total_propinas || 0)}</p>
        </div>
        <div className="card p-6">
          <h3 className="text-sm font-medium text-gray-500">Venta Promedio</h3>
          <p className="text-2xl font-bold text-purple-600">{formatCurrency(report.resumen.venta_promedio || 0)}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Sales by User */}
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Ventas por Usuario</h3>
          <div className="space-y-3">
            {report.porUsuario && report.porUsuario.length > 0 ? (
              report.porUsuario.map((user, index) => (
                <div key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded">
                  <div>
                    <p className="font-medium text-gray-900">{user.nombre}</p>
                    <p className="text-sm text-gray-500">{user.cantidad_ventas} ventas</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-gray-900">{formatCurrency(user.total_ventas)}</p>
                    <p className="text-sm text-gray-500">+{formatCurrency(user.total_propinas)} propinas</p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-center py-4">No hay ventas registradas</p>
            )}
          </div>
        </div>

        {/* Sales by Table */}
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Ventas por Mesa</h3>
          <div className="space-y-3">
            {report.porMesa && report.porMesa.length > 0 ? (
              report.porMesa.slice(0, 10).map((mesa, index) => (
                <div key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded">
                  <div>
                    <p className="font-medium text-gray-900">Mesa {mesa.mesa_identificador}</p>
                    <p className="text-sm text-gray-500">{mesa.cantidad_ventas} servicios</p>
                  </div>
                  <p className="font-semibold text-gray-900">{formatCurrency(mesa.total_ventas)}</p>
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-center py-4">No hay ventas registradas</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// Monthly Report Component
const MonthlyReport = ({ report, formatCurrency }) => {
  if (!report) return <div className="text-center py-8 text-gray-500">Selecciona un mes para ver el reporte</div>;

  return (
    <div className="space-y-6">
      {/* Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card p-6">
          <h3 className="text-sm font-medium text-gray-500">Total Ventas</h3>
          <p className="text-2xl font-bold text-gray-900">{report.resumen.total_ventas}</p>
        </div>
        <div className="card p-6">
          <h3 className="text-sm font-medium text-gray-500">Ingresos</h3>
          <p className="text-2xl font-bold text-green-600">{formatCurrency(report.resumen.total_ingresos || 0)}</p>
        </div>
        <div className="card p-6">
          <h3 className="text-sm font-medium text-gray-500">Venta Promedio</h3>
          <p className="text-2xl font-bold text-blue-600">{formatCurrency(report.resumen.venta_promedio || 0)}</p>
        </div>
      </div>

      {/* Daily Sales Chart */}
      <div className="card p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Ventas Diarias</h3>
        <div className="space-y-2">
          {report.ventasDiarias && report.ventasDiarias.length > 0 ? (
            report.ventasDiarias.map((day, index) => (
              <div key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded">
                <span className="font-medium text-gray-900">
                  {new Date(day.fecha).toLocaleDateString('es-CO')}
                </span>
                <div className="text-right">
                  <span className="font-semibold text-gray-900">{formatCurrency(day.total_ventas)}</span>
                  <span className="text-sm text-gray-500 ml-2">({day.cantidad_ventas} ventas)</span>
                </div>
              </div>
            ))
          ) : (
            <p className="text-gray-500 text-center py-4">No hay datos disponibles</p>
          )}
        </div>
      </div>
    </div>
  );
};

// Products Report Component
const ProductsReport = ({ report, formatCurrency }) => {
  if (!report) return <div className="text-center py-8 text-gray-500">Cargando reporte de productos...</div>;

  return (
    <div className="card p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Productos Más Vendidos</h3>
      <div className="overflow-x-auto">
        <table className="min-w-full">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="text-left py-3 px-4 font-medium text-gray-500">#</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">Producto</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">Categoría</th>
              <th className="text-right py-3 px-4 font-medium text-gray-500">Cantidad</th>
              <th className="text-right py-3 px-4 font-medium text-gray-500">Ingresos</th>
            </tr>
          </thead>
          <tbody>
            {report && report.length > 0 ? (
              report.map((product, index) => (
                <tr key={product.id} className="border-b border-gray-100">
                  <td className="py-3 px-4 text-gray-900">{index + 1}</td>
                  <td className="py-3 px-4 font-medium text-gray-900">{product.nombre}</td>
                  <td className="py-3 px-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      product.categoria === 'cocina' 
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-green-100 text-green-800'
                    }`}>
                      {product.categoria === 'cocina' ? 'Cocina' : 'Barra'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right font-semibold text-gray-900">
                    {product.cantidad_vendida}
                  </td>
                  <td className="py-3 px-4 text-right font-semibold text-gray-900">
                    {formatCurrency(product.total_ingresos)}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" className="py-8 text-center text-gray-500">
                  No hay datos de productos disponibles
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// Users Report Component
const UsersReport = () => {
  return (
    <div className="card p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Reporte de Usuarios</h3>
      <p className="text-gray-500 text-center py-8">Funcionalidad en desarrollo...</p>
    </div>
  );
};

export default Reports;