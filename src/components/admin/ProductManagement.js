import React, { useState, useEffect } from 'react';
import { useProduct } from '../../contexts/ProductContext';
import LoadingSpinner from '../ui/LoadingSpinner';

const ProductManagement = () => {
  const {
    products,
    loading,
    error,
    createProduct,
    updateProduct,
    toggleProductStatus,
    deleteProduct,
    validateProductData,
    formatPrice,
    getProductStats
  } = useProduct();

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [productForm, setProductForm] = useState({
    nombre: '',
    precio: '',
    categoria: 'cocina',
    tiempo_preparacion_estimado: '10'
  });
  const [formErrors, setFormErrors] = useState([]);
  const [filterCategory, setFilterCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [stats, setStats] = useState(null);

  useEffect(() => {
    loadStats();
  }, [products]);

  const loadStats = async () => {
    try {
      const productStats = await getProductStats();
      setStats(productStats);
    } catch (error) {
      console.error('Error al cargar estadísticas:', error);
    }
  };

  const resetForm = () => {
    setProductForm({
      nombre: '',
      precio: '',
      categoria: 'cocina',
      tiempo_preparacion_estimado: '10'
    });
    setFormErrors([]);
  };

  const handleCreateProduct = async () => {
    try {
      const productData = {
        ...productForm,
        precio: parseFloat(productForm.precio),
        tiempo_preparacion_estimado: parseInt(productForm.tiempo_preparacion_estimado)
      };

      const errors = validateProductData(productData);
      if (errors.length > 0) {
        setFormErrors(errors);
        return;
      }

      await createProduct(productData);
      setShowCreateModal(false);
      resetForm();
    } catch (error) {
      setFormErrors([error.message]);
    }
  };

  const handleEditProduct = async () => {
    try {
      const productData = {
        ...productForm,
        precio: parseFloat(productForm.precio),
        tiempo_preparacion_estimado: parseInt(productForm.tiempo_preparacion_estimado)
      };

      const errors = validateProductData(productData);
      if (errors.length > 0) {
        setFormErrors(errors);
        return;
      }

      await updateProduct(selectedProduct.id, productData);
      setShowEditModal(false);
      setSelectedProduct(null);
      resetForm();
    } catch (error) {
      setFormErrors([error.message]);
    }
  };

  const handleToggleStatus = async (product) => {
    try {
      await toggleProductStatus(product.id);
    } catch (error) {
      console.error('Error al cambiar estado:', error);
    }
  };

  const handleDeleteProduct = async (product) => {
    if (window.confirm(`¿Estás seguro de que deseas eliminar "${product.nombre}"?`)) {
      try {
        await deleteProduct(product.id);
      } catch (error) {
        console.error('Error al eliminar producto:', error);
      }
    }
  };

  const openEditModal = (product) => {
    setSelectedProduct(product);
    setProductForm({
      nombre: product.nombre,
      precio: product.precio.toString(),
      categoria: product.categoria,
      tiempo_preparacion_estimado: product.tiempo_preparacion_estimado.toString()
    });
    setFormErrors([]);
    setShowEditModal(true);
  };

  const openCreateModal = () => {
    resetForm();
    setShowCreateModal(true);
  };

  const filteredProducts = products.filter(product => {
    const matchesCategory = filterCategory === 'all' || product.categoria === filterCategory;
    const matchesSearch = product.nombre.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center">
        <LoadingSpinner size="large" />
        <span className="ml-4">Cargando productos...</span>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Gestión de Productos</h1>
          <p className="text-gray-600">Administra el catálogo de productos y precios</p>
        </div>
        
        <button
          onClick={openCreateModal}
          className="btn-primary"
        >
          + Nuevo Producto
        </button>
      </div>

      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 rounded-md p-4">
          <p className="text-red-700">{error}</p>
        </div>
      )}

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="card p-4">
            <h3 className="text-sm font-medium text-gray-500">Total Productos</h3>
            <p className="text-2xl font-bold text-gray-900">{stats.general.productos_activos}</p>
          </div>
          <div className="card p-4">
            <h3 className="text-sm font-medium text-gray-500">Cocina</h3>
            <p className="text-2xl font-bold text-blue-600">
              {stats.porCategoria.find(c => c.categoria === 'cocina')?.total_productos || 0}
            </p>
          </div>
          <div className="card p-4">
            <h3 className="text-sm font-medium text-gray-500">Barra</h3>
            <p className="text-2xl font-bold text-green-600">
              {stats.porCategoria.find(c => c.categoria === 'barra')?.total_productos || 0}
            </p>
          </div>
          <div className="card p-4">
            <h3 className="text-sm font-medium text-gray-500">Precio Promedio</h3>
            <p className="text-2xl font-bold text-purple-600">
              {formatPrice(stats.general.precio_promedio_general || 0)}
            </p>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-lg border border-gray-200 p-4 mb-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <input
              type="text"
              placeholder="Buscar productos..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-field"
            />
          </div>
          
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="input-field w-full sm:w-40"
          >
            <option value="all">Todas las categorías</option>
            <option value="cocina">Cocina</option>
            <option value="barra">Barra</option>
          </select>
        </div>
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Producto
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Categoría
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Precio
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Tiempo Prep.
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Estado
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredProducts.length > 0 ? (
                filteredProducts.map((product) => (
                  <tr key={product.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {product.nombre}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        product.categoria === 'cocina' 
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-green-100 text-green-800'
                      }`}>
                        {product.categoria === 'cocina' ? 'Cocina' : 'Barra'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatPrice(product.precio)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {product.tiempo_preparacion_estimado} min
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <button
                        onClick={() => handleToggleStatus(product)}
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          product.activo 
                            ? 'bg-green-100 text-green-800 hover:bg-green-200'
                            : 'bg-red-100 text-red-800 hover:bg-red-200'
                        }`}
                      >
                        {product.activo ? 'Activo' : 'Inactivo'}
                      </button>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                      <button
                        onClick={() => openEditModal(product)}
                        className="text-blue-600 hover:text-blue-900"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => handleDeleteProduct(product)}
                        className="text-red-600 hover:text-red-900"
                      >
                        Eliminar
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="px-6 py-12 text-center">
                    <div className="text-gray-500">
                      <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                      </svg>
                      <h3 className="mt-2 text-sm font-medium text-gray-900">No hay productos</h3>
                      <p className="mt-1 text-sm text-gray-500">
                        Comienza creando tu primer producto.
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Product Modal */}
      {showCreateModal && (
        <ProductModal
          title="Crear Nuevo Producto"
          productForm={productForm}
          setProductForm={setProductForm}
          formErrors={formErrors}
          onSave={handleCreateProduct}
          onCancel={() => setShowCreateModal(false)}
          formatPrice={formatPrice}
        />
      )}

      {/* Edit Product Modal */}
      {showEditModal && (
        <ProductModal
          title="Editar Producto"
          productForm={productForm}
          setProductForm={setProductForm}
          formErrors={formErrors}
          onSave={handleEditProduct}
          onCancel={() => setShowEditModal(false)}
          formatPrice={formatPrice}
        />
      )}
    </div>
  );
};

// Modal Component for Create/Edit
const ProductModal = ({ 
  title, 
  productForm, 
  setProductForm, 
  formErrors, 
  onSave, 
  onCancel,
  formatPrice 
}) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
        <div className="p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">{title}</h3>
          
          {formErrors.length > 0 && (
            <div className="mb-4 bg-red-50 border border-red-200 rounded-md p-3">
              <ul className="text-sm text-red-700 space-y-1">
                {formErrors.map((error, index) => (
                  <li key={index}>• {error}</li>
                ))}
              </ul>
            </div>
          )}
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nombre del Producto
              </label>
              <input
                type="text"
                value={productForm.nombre}
                onChange={(e) => setProductForm(prev => ({ ...prev, nombre: e.target.value }))}
                className="input-field"
                placeholder="Ej: Pizza Margherita"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Precio
              </label>
              <input
                type="number"
                min="0"
                step="100"
                value={productForm.precio}
                onChange={(e) => setProductForm(prev => ({ ...prev, precio: e.target.value }))}
                className="input-field"
                placeholder="15000"
              />
              {productForm.precio && (
                <p className="mt-1 text-sm text-gray-500">
                  Precio: {formatPrice(parseFloat(productForm.precio) || 0)}
                </p>
              )}
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Categoría
              </label>
              <select
                value={productForm.categoria}
                onChange={(e) => setProductForm(prev => ({ ...prev, categoria: e.target.value }))}
                className="input-field"
              >
                <option value="cocina">Cocina</option>
                <option value="barra">Barra</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Tiempo de Preparación (minutos)
              </label>
              <input
                type="number"
                min="1"
                max="120"
                value={productForm.tiempo_preparacion_estimado}
                onChange={(e) => setProductForm(prev => ({ ...prev, tiempo_preparacion_estimado: e.target.value }))}
                className="input-field"
                placeholder="10"
              />
              <p className="mt-1 text-xs text-gray-500">
                Tiempo estimado para preparar este producto
              </p>
            </div>
          </div>
          
          <div className="flex space-x-3 mt-6">
            <button
              onClick={onSave}
              className="btn-primary flex-1"
            >
              Guardar
            </button>
            <button
              onClick={onCancel}
              className="btn-secondary"
            >
              Cancelar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductManagement;