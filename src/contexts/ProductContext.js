import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';

const { ipcRenderer } = window.require ? window.require('electron') : {};
const productService = window.require ? window.require('../services/productService') : null;

const ProductContext = createContext();

export const useProduct = () => {
  const context = useContext(ProductContext);
  if (!context) {
    throw new Error('useProduct debe ser usado dentro de un ProductProvider');
  }
  return context;
};

export const ProductProvider = ({ children }) => {
  const { user } = useAuth();
  
  const [products, setProducts] = useState([]);
  const [productsByCategory, setProductsByCategory] = useState({
    cocina: [],
    barra: []
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredProducts, setFilteredProducts] = useState([]);

  // Cargar productos al inicializar
  useEffect(() => {
    if (user) {
      loadProducts();
    }
  }, [user]);

  // Filtrar productos cuando cambia el término de búsqueda
  useEffect(() => {
    if (searchTerm.trim() === '') {
      setFilteredProducts(products);
    } else {
      const filtered = products.filter(product => 
        product.nombre.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredProducts(filtered);
    }
  }, [searchTerm, products]);

  // Función para cargar todos los productos
  const loadProducts = async () => {
    try {
      setLoading(true);
      setError('');

      if (!productService) {
        throw new Error('Servicio de productos no disponible');
      }

      const productsData = await productService.getAllProducts();
      setProducts(productsData);

      // Organizar productos por categoría
      const byCategory = {
        cocina: productsData.filter(product => product.categoria === 'cocina'),
        barra: productsData.filter(product => product.categoria === 'barra')
      };
      setProductsByCategory(byCategory);

    } catch (error) {
      const errorMessage = error.message || 'Error al cargar productos';
      setError(errorMessage);
      console.error('Error al cargar productos:', error);
    } finally {
      setLoading(false);
    }
  };

  // Función para obtener productos por categoría
  const getProductsByCategory = (categoria) => {
    return productsByCategory[categoria] || [];
  };

  // Función para buscar productos
  const searchProducts = async (term) => {
    try {
      setSearchTerm(term);
      
      if (!productService || term.trim() === '') {
        return filteredProducts;
      }

      const searchResults = await productService.searchProducts(term);
      setFilteredProducts(searchResults);
      
      return searchResults;
    } catch (error) {
      console.error('Error al buscar productos:', error);
      return [];
    }
  };

  // Función para crear un nuevo producto (solo administradores)
  const createProduct = async (productData) => {
    try {
      setLoading(true);
      setError('');

      if (!productService || !user) {
        throw new Error('Servicio no disponible o usuario no autenticado');
      }

      if (user.role !== 'admin') {
        throw new Error('Solo los administradores pueden crear productos');
      }

      // Validar datos del producto
      const validationErrors = productService.validateProductData(productData);
      if (validationErrors.length > 0) {
        throw new Error(validationErrors.join(', '));
      }

      const newProduct = await productService.createProduct(productData);
      
      // Agregar el nuevo producto al estado
      setProducts(prevProducts => [...prevProducts, newProduct]);
      
      // Actualizar productos por categoría
      setProductsByCategory(prev => ({
        ...prev,
        [newProduct.categoria]: [...prev[newProduct.categoria], newProduct]
      }));

      return newProduct;
    } catch (error) {
      const errorMessage = error.message || 'Error al crear producto';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Función para actualizar un producto (solo administradores)
  const updateProduct = async (productId, productData) => {
    try {
      setLoading(true);
      setError('');

      if (!productService || !user) {
        throw new Error('Servicio no disponible o usuario no autenticado');
      }

      if (user.role !== 'admin') {
        throw new Error('Solo los administradores pueden actualizar productos');
      }

      const updatedProduct = await productService.updateProduct(productId, productData);
      
      // Actualizar el producto en el estado
      setProducts(prevProducts => 
        prevProducts.map(product => 
          product.id === productId ? updatedProduct : product
        )
      );

      // Recargar productos por categoría
      await loadProducts();

      return updatedProduct;
    } catch (error) {
      const errorMessage = error.message || 'Error al actualizar producto';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Función para activar/desactivar un producto (solo administradores)
  const toggleProductStatus = async (productId) => {
    try {
      setLoading(true);
      setError('');

      if (!productService || !user) {
        throw new Error('Servicio no disponible o usuario no autenticado');
      }

      if (user.role !== 'admin') {
        throw new Error('Solo los administradores pueden cambiar el estado de productos');
      }

      const result = await productService.toggleProductStatus(productId);
      
      // Actualizar el producto en el estado
      setProducts(prevProducts => 
        prevProducts.map(product => 
          product.id === productId ? { ...product, activo: result.activo } : product
        )
      );

      // Recargar productos por categoría para reflejar cambios
      await loadProducts();

      return result;
    } catch (error) {
      const errorMessage = error.message || 'Error al cambiar estado del producto';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Función para eliminar un producto (solo administradores)
  const deleteProduct = async (productId) => {
    try {
      setLoading(true);
      setError('');

      if (!productService || !user) {
        throw new Error('Servicio no disponible o usuario no autenticado');
      }

      if (user.role !== 'admin') {
        throw new Error('Solo los administradores pueden eliminar productos');
      }

      await productService.deleteProduct(productId);
      
      // Remover el producto del estado (soft delete, así que realmente se marca como inactivo)
      setProducts(prevProducts => 
        prevProducts.map(product => 
          product.id === productId ? { ...product, activo: 0 } : product
        )
      );

      // Recargar productos para reflejar cambios
      await loadProducts();

      return { success: true };
    } catch (error) {
      const errorMessage = error.message || 'Error al eliminar producto';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Función para obtener un producto por ID
  const getProductById = (productId) => {
    return products.find(product => product.id === productId);
  };

  // Función para obtener productos más vendidos
  const getTopSellingProducts = async (limit = 10) => {
    try {
      if (!productService) {
        throw new Error('Servicio de productos no disponible');
      }

      return await productService.getTopSellingProducts(limit);
    } catch (error) {
      console.error('Error al obtener productos más vendidos:', error);
      return [];
    }
  };

  // Función para obtener estadísticas de productos
  const getProductStats = async () => {
    try {
      if (!productService) {
        throw new Error('Servicio de productos no disponible');
      }

      return await productService.getProductStats();
    } catch (error) {
      console.error('Error al obtener estadísticas de productos:', error);
      return null;
    }
  };

  // Función para validar datos de producto
  const validateProductData = (productData) => {
    if (!productService) {
      return ['Servicio de productos no disponible'];
    }

    return productService.validateProductData(productData);
  };

  // Función para calcular el tiempo estimado de preparación de un pedido
  const calculateOrderPreparationTime = (orderItems) => {
    if (!Array.isArray(orderItems) || orderItems.length === 0) {
      return 10; // Tiempo por defecto
    }

    // El tiempo de preparación es el máximo entre todos los productos
    return Math.max(
      ...orderItems.map(item => {
        const product = getProductById(item.id);
        return product ? product.tiempo_preparacion_estimado : 10;
      })
    );
  };

  // Función para calcular el total de un pedido
  const calculateOrderTotal = (orderItems) => {
    if (!Array.isArray(orderItems) || orderItems.length === 0) {
      return 0;
    }

    return orderItems.reduce((total, item) => {
      return total + (item.precio * item.cantidad);
    }, 0);
  };

  // Función para formatear precio
  const formatPrice = (price) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0
    }).format(price);
  };

  // Limpiar error
  const clearError = () => {
    setError('');
  };

  // Limpiar término de búsqueda
  const clearSearch = () => {
    setSearchTerm('');
  };

  const value = {
    // Estado
    products,
    productsByCategory,
    loading,
    error,
    searchTerm,
    filteredProducts,
    
    // Funciones de carga
    loadProducts,
    getProductsByCategory,
    
    // Funciones de búsqueda
    searchProducts,
    clearSearch,
    
    // Funciones de gestión (admin)
    createProduct,
    updateProduct,
    toggleProductStatus,
    deleteProduct,
    
    // Funciones de utilidad
    getProductById,
    getTopSellingProducts,
    getProductStats,
    validateProductData,
    calculateOrderPreparationTime,
    calculateOrderTotal,
    formatPrice,
    
    // Utilidades
    clearError
  };

  return (
    <ProductContext.Provider value={value}>
      {children}
    </ProductContext.Provider>
  );
};