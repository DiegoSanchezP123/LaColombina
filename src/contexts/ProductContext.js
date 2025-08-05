import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';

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

      if (!window.electronAPI || !window.electronAPI.product) {
        throw new Error('La API de productos de Electron no está disponible.');
      }

      const productsData = await window.electronAPI.product.getAllProducts();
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
  const searchProducts = (term) => {
    setSearchTerm(term);
  };

  // Función para crear un nuevo producto (solo administradores)
  const createProduct = async (productData) => {
    try {
      setLoading(true);
      setError('');

      if (!window.electronAPI || !window.electronAPI.product || !user || user.role !== 'admin') {
        throw new Error('Acción no permitida o API no disponible.');
      }

      const newProduct = await window.electronAPI.product.createProduct(productData);
      
      // Recargar productos para reflejar el nuevo
      await loadProducts();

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

      if (!window.electronAPI || !window.electronAPI.product || !user || user.role !== 'admin') {
        throw new Error('Acción no permitida o API no disponible.');
      }

      const updatedProduct = await window.electronAPI.product.updateProduct(productId, productData);
      
      // Recargar productos para reflejar la actualización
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
  
  // Función para eliminar un producto (realmente es un soft delete)
  const deleteProduct = async (productId) => {
    try {
        setLoading(true);
        setError('');

        if (!window.electronAPI || !window.electronAPI.product || !user || user.role !== 'admin') {
            throw new Error('Acción no permitida o API no disponible.');
        }

        await window.electronAPI.product.deleteProduct(productId);
        
        // Recargar la lista de productos para reflejar el cambio de estado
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
  
  // Función para obtener estadísticas de productos
  const getProductStats = async () => {
    try {
      if (!window.electronAPI || !window.electronAPI.product) {
        throw new Error('La API de productos no está disponible.');
      }
      return await window.electronAPI.product.getProductsStats();
    } catch (error) {
      console.error('Error al obtener estadísticas de productos:', error);
      return null;
    }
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
    deleteProduct,
    
    // Funciones de utilidad
    getProductById,
    getProductStats,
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
