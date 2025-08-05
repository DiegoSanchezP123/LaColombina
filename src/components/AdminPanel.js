import React from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTable } from '../contexts/TableContext';
import { useProduct } from '../contexts/ProductContext';
import FloorPlanEditor from './admin/FloorPlanEditor';
import ProductManagement from './admin/ProductManagement';
import UserManagement from './admin/UserManagement';
import Reports from './admin/Reports';
import Settings from './admin/Settings';

// Dashboard principal del admin
const Dashboard = () => {
  const { tableStats } = useTable();
  const { products } = useProduct();
  
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Panel de Administración</h1>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Mesas Ocupadas</h3>
          <p className="text-3xl font-bold text-yellow-600">{tableStats.ocupadas}</p>
        </div>
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Cuentas por Pagar</h3>
          <p className="text-3xl font-bold text-blue-600">{tableStats.cuentas_impresas}</p>
        </div>
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Total Mesas</h3>
          <p className="text-3xl font-bold text-gray-600">{tableStats.total}</p>
        </div>
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Productos</h3>
          <p className="text-3xl font-bold text-green-600">{products.length}</p>
        </div>
      </div>
      
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Accesos Rápidos</h3>
          <div className="space-y-3">
            <Link 
              to="/admin/floor-plan" 
              className="block p-3 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
            >
              <span className="font-medium text-blue-900">🏗️ Editor de Plano</span>
              <p className="text-sm text-blue-700">Configurar mesas y zonas</p>
            </Link>
            <Link 
              to="/admin/products" 
              className="block p-3 bg-green-50 hover:bg-green-100 rounded-lg transition-colors"
            >
              <span className="font-medium text-green-900">🍽️ Gestión de Productos</span>
              <p className="text-sm text-green-700">Administrar catálogo y precios</p>
            </Link>
            <Link 
              to="/admin/reports" 
              className="block p-3 bg-purple-50 hover:bg-purple-100 rounded-lg transition-colors"
            >
              <span className="font-medium text-purple-900">📈 Reportes</span>
              <p className="text-sm text-purple-700">Análisis de ventas</p>
            </Link>
          </div>
        </div>
        
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Estado del Sistema</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Base de Datos</span>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                Conectada
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Sistema de Impresión</span>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                Configurar
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Versión</span>
              <span className="text-sm font-medium text-gray-900">v2.0</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const AdminPanel = () => {
  const { user, logout } = useAuth();
  const location = useLocation();

  const menuItems = [
    { path: '/admin', label: 'Dashboard', icon: '📊' },
    { path: '/admin/floor-plan', label: 'Editor de Plano', icon: '🏗️' },
    { path: '/admin/products', label: 'Productos', icon: '🍽️' },
    { path: '/admin/users', label: 'Usuarios', icon: '👥' },
    { path: '/admin/reports', label: 'Reportes', icon: '📈' },
    { path: '/admin/settings', label: 'Configuración', icon: '⚙️' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <div className="w-64 bg-white shadow-lg flex flex-col">
        <div className="p-6 border-b border-gray-200 flex-shrink-0">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-primary-600 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Admin Panel</h2>
              <p className="text-sm text-gray-500">Colombina POS</p>
            </div>
          </div>
        </div>
        
        <nav className="flex-1 mt-6 overflow-y-auto">
          <div className="px-3">
            {menuItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  location.pathname === item.path
                    ? 'bg-primary-100 text-primary-700'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                }`}
              >
                <span className="mr-3">{item.icon}</span>
                {item.label}
              </Link>
            ))}
          </div>
        </nav>

        <div className="mt-auto p-3 border-t border-gray-200 flex-shrink-0">
          <button
            onClick={logout}
            className="w-full flex items-center px-3 py-2 rounded-lg text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100"
          >
            <span className="mr-3">🚪</span>
            Cerrar Sesión
          </button>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-auto">
        {/* Top bar for back navigation */}
        <div className="flex-shrink-0 bg-white shadow-sm p-2 border-b">
          <Link
            to="/dashboard"
            className="inline-flex items-center px-4 py-2 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-100 transition-colors"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path></svg>
            Volver al POS
          </Link>
        </div>

        <div className="flex-1 overflow-y-auto">
          <Routes>
            <Route path="" element={<Dashboard />} />
            <Route path="floor-plan" element={<FloorPlanEditor />} />
            <Route path="products" element={<ProductManagement />} />
            <Route path="users" element={<UserManagement />} />
            <Route path="reports" element={<Reports />} />
            <Route path="settings" element={<Settings />} />
          </Routes>
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;