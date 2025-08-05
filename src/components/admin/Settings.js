import React, { useState, useEffect } from 'react';
import LoadingSpinner from '../ui/LoadingSpinner';

const { database } = window.require ? window.require('../../services/database') : {};
const printService = window.require ? window.require('../../services/printService') : null;

const Settings = () => {
  const [activeSection, setActiveSection] = useState('general');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  const [settings, setSettings] = useState({
    tiempo_limite_verde: '15',
    tiempo_limite_amarillo: '25',
    impresora_cocina: '',
    impresora_barra: '',
    impresora_voucher: ''
  });

  const [printerSettings, setPrinterSettings] = useState({
    cocina: '',
    barra: '',
    voucher: ''
  });

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      setLoading(true);
      setError('');

      if (!database) {
        throw new Error('Base de datos no disponible');
      }

      const configs = await database.allQuery('SELECT clave, valor FROM configuracion');
      const configObj = {};
      configs.forEach(config => {
        configObj[config.clave] = config.valor;
      });
      
      setSettings(configObj);
      setPrinterSettings({
        cocina: configObj.impresora_cocina || '',
        barra: configObj.impresora_barra || '',
        voucher: configObj.impresora_voucher || ''
      });
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const saveGeneralSettings = async () => {
    try {
      setLoading(true);
      setError('');
      setSuccess('');

      if (!database) {
        throw new Error('Base de datos no disponible');
      }

      await database.runQuery(
        'UPDATE configuracion SET valor = ? WHERE clave = ?',
        [settings.tiempo_limite_verde, 'tiempo_limite_verde']
      );

      await database.runQuery(
        'UPDATE configuracion SET valor = ? WHERE clave = ?',
        [settings.tiempo_limite_amarillo, 'tiempo_limite_amarillo']
      );

      setSuccess('Configuración general guardada correctamente');
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const savePrinterSettings = async () => {
    try {
      setLoading(true);
      setError('');
      setSuccess('');

      if (!database) {
        throw new Error('Base de datos no disponible');
      }

      for (const [type, name] of Object.entries(printerSettings)) {
        await database.runQuery(
          'UPDATE configuracion SET valor = ? WHERE clave = ?',
          [name, `impresora_${type}`]
        );
      }

      // Reinicializar el servicio de impresión
      if (printService) {
        await printService.initialize();
      }

      setSuccess('Configuración de impresoras guardada correctamente');
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const testPrinter = async (printerType) => {
    try {
      setLoading(true);
      setError('');
      setSuccess('');

      if (!printService) {
        throw new Error('Servicio de impresión no disponible');
      }

      const result = await printService.testPrinter(printerType);
      setSuccess(result.message);
    } catch (error) {
      setError(`Error en prueba de impresora: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const resetDatabase = async () => {
    if (!window.confirm('¿Estás seguro? Esta acción eliminará TODOS los datos del sistema.')) {
      return;
    }

    if (!window.confirm('Esta acción es IRREVERSIBLE. ¿Continuar?')) {
      return;
    }

    try {
      setLoading(true);
      setError('');

      if (!database) {
        throw new Error('Base de datos no disponible');
      }

      // Eliminar datos de las tablas principales (excepto configuración)
      await database.runQuery('DELETE FROM ventas');
      await database.runQuery('UPDATE mesas SET estado = "disponible", hora_apertura_pedido = NULL, pedido_actual_detalle = NULL, usuario_id = NULL');
      
      setSuccess('Base de datos reiniciada correctamente');
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const sections = [
    { id: 'general', label: 'General', icon: '⚙️' },
    { id: 'printers', label: 'Impresoras', icon: '🖨️' },
    { id: 'system', label: 'Sistema', icon: '💾' }
  ];

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Configuración</h1>
        <p className="text-gray-600">Ajustes del sistema y preferencias</p>
      </div>

      {/* Messages */}
      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 rounded-md p-4">
          <p className="text-red-700">{error}</p>
        </div>
      )}

      {success && (
        <div className="mb-6 bg-green-50 border border-green-200 rounded-md p-4">
          <p className="text-green-700">{success}</p>
        </div>
      )}

      <div className="flex">
        {/* Sidebar */}
        <div className="w-64 bg-white rounded-lg border border-gray-200 mr-6">
          <nav className="p-4">
            {sections.map((section) => (
              <button
                key={section.id}
                onClick={() => setActiveSection(section.id)}
                className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors mb-2 ${
                  activeSection === section.id
                    ? 'bg-primary-100 text-primary-700'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                }`}
              >
                <span className="mr-3">{section.icon}</span>
                {section.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Content */}
        <div className="flex-1">
          {activeSection === 'general' && (
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Configuración General</h3>
              
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tiempo límite verde (minutos)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="60"
                    value={settings.tiempo_limite_verde}
                    onChange={(e) => setSettings(prev => ({ 
                      ...prev, 
                      tiempo_limite_verde: e.target.value 
                    }))}
                    className="input-field w-32"
                  />
                  <p className="mt-1 text-sm text-gray-500">
                    Tiempo en que las mesas se mantienen en color verde
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tiempo límite amarillo (minutos)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="120"
                    value={settings.tiempo_limite_amarillo}
                    onChange={(e) => setSettings(prev => ({ 
                      ...prev, 
                      tiempo_limite_amarillo: e.target.value 
                    }))}
                    className="input-field w-32"
                  />
                  <p className="mt-1 text-sm text-gray-500">
                    Tiempo límite antes de que las mesas se pongan rojas
                  </p>
                </div>

                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="font-medium text-gray-900 mb-2">Estado de las Mesas</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center">
                      <div className="w-4 h-4 bg-green-500 rounded mr-2"></div>
                      <span>Verde: 0 - {settings.tiempo_limite_verde} minutos</span>
                    </div>
                    <div className="flex items-center">
                      <div className="w-4 h-4 bg-yellow-500 rounded mr-2"></div>
                      <span>Amarillo: {settings.tiempo_limite_verde} - {settings.tiempo_limite_amarillo} minutos</span>
                    </div>
                    <div className="flex items-center">
                      <div className="w-4 h-4 bg-red-500 rounded mr-2"></div>
                      <span>Rojo: Más de {settings.tiempo_limite_amarillo} minutos</span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={saveGeneralSettings}
                  disabled={loading}
                  className="btn-primary"
                >
                  {loading ? <LoadingSpinner size="small" color="white" /> : 'Guardar Configuración'}
                </button>
              </div>
            </div>
          )}

          {activeSection === 'printers' && (
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Configuración de Impresoras</h3>
              
              <div className="space-y-6">
                {['cocina', 'barra', 'voucher'].map((type) => (
                  <div key={type} className="border border-gray-200 rounded-lg p-4">
                    <h4 className="font-medium text-gray-900 mb-3 capitalize">
                      Impresora de {type === 'voucher' ? 'Vouchers' : type}
                    </h4>
                    
                    <div className="flex items-center space-x-3">
                      <input
                        type="text"
                        value={printerSettings[type]}
                        onChange={(e) => setPrinterSettings(prev => ({
                          ...prev,
                          [type]: e.target.value
                        }))}
                        className="input-field flex-1"
                        placeholder={`Nombre de impresora para ${type}`}
                      />
                      
                      <button
                        onClick={() => testPrinter(type)}
                        disabled={loading || !printerSettings[type]}
                        className="btn-secondary"
                      >
                        Probar
                      </button>
                    </div>
                    
                    <p className="mt-2 text-sm text-gray-500">
                      {type === 'cocina' && 'Imprime comandas de productos de cocina'}
                      {type === 'barra' && 'Imprime comandas de bebidas y productos de barra'}
                      {type === 'voucher' && 'Imprime facturas y vouchers para clientes'}
                    </p>
                  </div>
                ))}

                <button
                  onClick={savePrinterSettings}
                  disabled={loading}
                  className="btn-primary"
                >
                  {loading ? <LoadingSpinner size="small" color="white" /> : 'Guardar Configuración de Impresoras'}
                </button>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h4 className="font-medium text-blue-900 mb-2">Ayuda con Impresoras</h4>
                  <ul className="text-sm text-blue-800 space-y-1">
                    <li>• Usa el nombre exacto de la impresora como aparece en el sistema</li>
                    <li>• Para impresoras de red, incluye la dirección IP</li>
                    <li>• Ejemplo: "EPSON TM-T88V" o "\\192.168.1.100\Printer"</li>
                    <li>• Usa el botón "Probar" para verificar la conexión</li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {activeSection === 'system' && (
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Sistema</h3>
              
              <div className="space-y-6">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="font-medium text-gray-900 mb-2">Información del Sistema</h4>
                  <dl className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <dt className="font-medium text-gray-500">Versión</dt>
                      <dd className="text-gray-900">Colombina POS v2.0</dd>
                    </div>
                    <div>
                      <dt className="font-medium text-gray-500">Base de Datos</dt>
                      <dd className="text-gray-900">SQLite Local</dd>
                    </div>
                    <div>
                      <dt className="font-medium text-gray-500">Última Actualización</dt>
                      <dd className="text-gray-900">2024</dd>
                    </div>
                  </dl>
                </div>

                <div className="border border-red-200 rounded-lg p-4">
                  <h4 className="font-medium text-red-900 mb-2">Zona de Peligro</h4>
                  <p className="text-sm text-red-700 mb-4">
                    Las siguientes acciones son irreversibles y pueden causar pérdida de datos.
                  </p>
                  
                  <div className="space-y-3">
                    <div>
                      <button
                        onClick={resetDatabase}
                        disabled={loading}
                        className="btn-danger"
                      >
                        {loading ? <LoadingSpinner size="small" color="white" /> : 'Reiniciar Base de Datos'}
                      </button>
                      <p className="text-xs text-red-600 mt-1">
                        Elimina todas las ventas y restablece las mesas. Los productos y usuarios se mantienen.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <h4 className="font-medium text-green-900 mb-2">Respaldo de Datos</h4>
                  <p className="text-sm text-green-700 mb-3">
                    Se recomienda realizar respaldos regulares de la base de datos.
                  </p>
                  <button className="btn-success" disabled>
                    Exportar Respaldo (Próximamente)
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Settings;