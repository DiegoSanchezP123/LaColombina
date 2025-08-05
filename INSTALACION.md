# 🚀 Instalación y Configuración - Colombina POS v2.0

## 📋 Requisitos Previos

### Software Necesario
1. **Node.js** (versión 16 o superior)
   - Descargar desde: https://nodejs.org/
   - Verificar instalación: `node --version` y `npm --version`

2. **Git** (opcional, para clonar el repositorio)
   - Descargar desde: https://git-scm.com/

### Requisitos del Sistema
- **Sistema Operativo**: Windows 10/11, macOS 10.14+, o Linux
- **RAM**: Mínimo 4GB (recomendado 8GB)
- **Espacio en Disco**: 500MB para la aplicación + espacio para base de datos
- **Resolución**: Mínimo 1024x768 (recomendado 1366x768 o superior)

## 📦 Instalación

### Paso 1: Instalar Dependencias
```bash
# En la carpeta del proyecto
npm install
```

### Paso 2: Verificar Configuración
```bash
# Verificar que todas las dependencias se instalaron correctamente
npm list
```

### Paso 3: Ejecutar en Modo Desarrollo
```bash
# Modo desarrollo (recomendado para pruebas)
npm run dev
```

### Paso 4: Compilar para Producción
```bash
# Compilar la aplicación
npm run build

# Crear instalador de la aplicación
npm run dist
```

## 🔧 Configuración Inicial

### Primera Ejecución
1. **Abrir la aplicación**
2. **Iniciar sesión con usuario administrador:**
   - Email: `admin@colombina.com`
   - Contraseña: `admin123`

### Configurar el Sistema

#### 1. Configuración de Mesas
- Ir a **Admin Panel → Editor de Plano**
- Agregar mesas por zonas (Salón, Terraza, Balcón)
- Arrastrar mesas para posicionarlas
- Guardar configuración

#### 2. Configuración de Productos
- Ir a **Admin Panel → Gestión de Productos**
- Agregar productos con:
  - Nombre del producto
  - Precio
  - Categoría (Cocina/Barra)
  - Tiempo de preparación estimado

#### 3. Configuración de Usuarios
- Ir a **Admin Panel → Gestión de Usuarios**
- Crear usuarios garzones:
  - Nombre completo
  - Email único
  - Contraseña segura
  - Rol: "Garzón"

#### 4. Configuración de Impresoras (Opcional)
- Ir a **Admin Panel → Configuración → Impresoras**
- Configurar impresoras para:
  - **Cocina**: Comandas de productos de cocina
  - **Barra**: Comandas de bebidas
  - **Vouchers**: Facturas para clientes
- Usar botón "Probar" para verificar conexión

#### 5. Configuración General
- Ir a **Admin Panel → Configuración → General**
- Ajustar tiempos de estado de mesas:
  - **Tiempo Verde**: Minutos en estado normal
  - **Tiempo Amarillo**: Minutos antes de urgente

## 🏃‍♂️ Guía de Uso Rápido

### Para Garzones
1. **Iniciar Sesión**
2. **Seleccionar Mesa** disponible (gris)
3. **Abrir Mesa** → Mesa cambia a ocupada
4. **Agregar Productos** por categoría
5. **Guardar Pedido** → Se imprimen comandas automáticamente
6. **Imprimir Cuenta** → Mesa cambia a "Por Pagar" (azul)

### Para Administradores
- **Todas las funciones de garzón** +
- **Cerrar Mesas** (confirmar pago)
- **Reabrir Mesas** si es necesario
- **Gestionar productos y usuarios**
- **Configurar sistema**
- **Ver reportes de ventas**

## 🎨 Estados de Mesa

| Color | Estado | Descripción |
|-------|--------|-------------|
| 🔲 Gris | Disponible | Mesa libre para ocupar |
| 🟢 Verde | En tiempo | Pedido dentro del tiempo normal |
| 🟡 Amarillo | Atención | Pedido acercándose al límite |
| 🔴 Rojo | Urgente | Pedido retrasado, requiere atención |
| 🔵 Azul | Por Pagar | Cuenta impresa, pendiente de pago |

## 🖨️ Configuración de Impresoras

### Impresoras Térmicas Recomendadas
- **EPSON TM-T88V**
- **EPSON TM-T20**
- **Star TSP143**

### Configuración de Red
```
Ejemplo de configuración:
- Impresora Local: "EPSON TM-T88V"
- Impresora de Red: "\\192.168.1.100\Printer"
- Puerto USB: "USB001"
```

### Tipos de Impresión
- **Comandas de Cocina**: 58mm o 80mm
- **Comandas de Barra**: 58mm o 80mm  
- **Vouchers de Cliente**: 80mm (recomendado)

## 🔒 Seguridad

### Usuarios por Defecto
- **Admin**: `admin@colombina.com` / `admin123`
- **Garzón Demo**: `garzon@colombina.com` / `garzon123`

⚠️ **IMPORTANTE**: Cambiar estas contraseñas después de la instalación

### Respaldo de Datos
- La base de datos se guarda en: `~/colombina_pos.db`
- Realizar respaldos regulares de este archivo
- Función de exportación disponible en **Admin → Configuración**

## 🐛 Solución de Problemas

### Problemas Comunes

#### La aplicación no inicia
```bash
# Verificar dependencias
npm install

# Limpiar cache
npm cache clean --force

# Reinstalar node_modules
rm -rf node_modules
npm install
```

#### Error de base de datos
- Verificar permisos de escritura en el directorio home
- Reinstalar la aplicación si persiste

#### Impresoras no funcionan
- Verificar nombres exactos de impresoras
- Probar conectividad de red
- Revisar drivers de impresora instalados

#### Rendimiento lento
- Cerrar aplicaciones innecesarias
- Verificar espacio disponible en disco
- Reiniciar la aplicación

### Logs y Diagnóstico
```bash
# Ver logs de Electron
npm run electron-dev

# Revisar consola del navegador (F12)
# Buscar errores en rojo
```

## 📞 Soporte

### Información de Contacto
- **Proyecto**: Colombina POS v2.0
- **Año**: 2024
- **Licencia**: MIT

### Recursos Adicionales
- **Documentación completa**: Ver `README.md`
- **Código fuente**: Disponible en el proyecto
- **Reportar problemas**: Crear issue en el repositorio

## ✅ Lista de Verificación Post-Instalación

- [ ] Aplicación inicia correctamente
- [ ] Login con usuario administrador funciona
- [ ] Base de datos se crea automáticamente
- [ ] Productos de ejemplo están cargados
- [ ] Mesas de ejemplo están configuradas
- [ ] Cambiar contraseñas por defecto
- [ ] Configurar productos reales del restaurante
- [ ] Configurar mesas según plano real
- [ ] Crear usuarios garzones reales
- [ ] Configurar impresoras (si aplica)
- [ ] Realizar prueba completa del flujo de trabajo
- [ ] Capacitar al personal en el uso del sistema

---

🎉 **¡Felicitaciones!** Tu sistema Colombina POS está listo para funcionar.

> **Consejo**: Realiza pruebas exhaustivas antes del lanzamiento oficial y capacita bien a todo el personal.