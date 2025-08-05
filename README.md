# Colombina POS - Sistema de Punto de Venta v2.0

Sistema de punto de venta moderno y eficiente para restaurantes, desarrollado con Electron, React y SQLite.

## 🚀 Características Principales

- **Gestión de Mesas Visual**: Plano interactivo con estados de mesa en tiempo real
- **Sistema de Roles**: Garzón y Administrador con permisos diferenciados  
- **Control de Tiempo**: Colores dinámicos basados en tiempo de preparación
- **Gestión de Pedidos**: Interfaz intuitiva para tomar y modificar pedidos
- **Base de Datos Local**: SQLite para funcionamiento offline
- **Impresión**: Soporte para impresoras térmicas (comandas y vouchers)
- **Reportes**: Análisis de ventas y estadísticas detalladas

## 🛠️ Tecnologías

- **Frontend**: React 18, Tailwind CSS
- **Backend**: Electron, Node.js
- **Base de Datos**: SQLite
- **Impresión**: node-thermal-printer
- **Autenticación**: bcryptjs
- **Fechas**: date-fns

## 📦 Instalación

1. **Instalar dependencias**:
   ```bash
   npm install
   ```

2. **Modo desarrollo**:
   ```bash
   npm run dev
   ```

3. **Compilar para producción**:
   ```bash
   npm run build
   npm run dist
   ```

## 👥 Usuarios Demo

### Administrador
- **Email**: admin@colombina.com
- **Contraseña**: admin123
- **Permisos**: Acceso completo al sistema

### Garzón
- **Email**: garzon@colombina.com  
- **Contraseña**: garzon123
- **Permisos**: Gestión de mesas y pedidos

## 🎯 Flujo de Trabajo

### 1. Configuración (Admin)
- Configurar plano del local
- Agregar/editar mesas por zonas (Salón, Terraza, Balcón)
- Gestionar productos y precios

### 2. Operación Diaria
- **Abrir Mesa**: Garzón selecciona mesa disponible
- **Tomar Pedido**: Agregar productos por categoría (Cocina/Barra)
- **Estados por Tiempo**:
  - 🟢 Verde: Pedido en tiempo
  - 🟡 Amarillo: Atención requerida  
  - 🔴 Rojo: Pedido retrasado
- **Imprimir Cuenta**: Mesa pasa a estado "Por Pagar"
- **Cerrar Mesa**: Admin confirma pago y cierra venta

### 3. Sistema de Colores
Los colores de las mesas se actualizan automáticamente según:
- Tiempo transcurrido desde apertura
- Tiempo estimado de preparación de productos
- Estado actual de la mesa

## 📊 Estructura de Base de Datos

### Tablas Principales
- `usuarios`: Gestión de usuarios y roles
- `productos`: Catálogo con precios y tiempos de preparación
- `mesas`: Estado y configuración de mesas
- `ventas`: Histórico de transacciones
- `configuracion`: Parámetros del sistema

## 🖨️ Configuración de Impresoras

El sistema soporta impresoras térmicas para:
- **Comandas de Cocina**: Productos categoría "cocina"
- **Comandas de Barra**: Productos categoría "barra"  
- **Vouchers**: Cuentas para clientes

## 🔧 Scripts Disponibles

- `npm start`: Ejecutar React en desarrollo
- `npm run dev`: Ejecutar aplicación completa en desarrollo
- `npm run build`: Compilar React para producción
- `npm run electron`: Ejecutar solo Electron
- `npm run dist`: Crear instalador de aplicación

## 📱 Arquitectura Escalable

El sistema está diseñado para futuras implementaciones:
- Versión web/cloud
- Aplicación móvil
- Sincronización multi-dispositivo
- Integración con sistemas de pago

## 🏗️ Estructura del Proyecto

```
src/
├── components/          # Componentes React
├── contexts/           # Context API para estado global  
├── services/           # Servicios de base de datos
└── utils/              # Utilidades y helpers

public/
├── electron.js         # Proceso principal de Electron
└── ...

```

## 📝 Contribuir

1. Fork del proyecto
2. Crear rama feature (`git checkout -b feature/nueva-funcionalidad`)
3. Commit cambios (`git commit -m 'Agregar nueva funcionalidad'`)
4. Push a la rama (`git push origin feature/nueva-funcionalidad`)  
5. Crear Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia MIT - ver el archivo [LICENSE](LICENSE) para detalles.

## 🆘 Soporte

Para soporte técnico o consultas:
- Crear issue en GitHub
- Contactar al equipo de desarrollo

---
**Versión**: 2.0  
**Desarrollado para**: Restaurante Colombina  
**Año**: 2024