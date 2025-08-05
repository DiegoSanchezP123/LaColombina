import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import { AuthProvider } from './contexts/AuthContext';
import { TableProvider } from './contexts/TableContext';
import { ProductProvider } from './contexts/ProductContext';
import reportWebVitals from './reportWebVitals';

const root = ReactDOM.createRoot(document.getElementById('root'));

root.render(
  <React.StrictMode>
    <AuthProvider>
      <ProductProvider>
        <TableProvider>
          <App />
        </TableProvider>
      </ProductProvider>
    </AuthProvider>
  </React.StrictMode>
);

// Si quieres empezar a medir performance en tu app, pasa una función
// para registrar resultados (por ejemplo: reportWebVitals(console.log))
// o envía a un endpoint de analytics. Aprende más: https://bit.ly/CRA-vitals
reportWebVitals();