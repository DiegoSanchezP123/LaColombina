import React from 'react';
import { differenceInMinutes, format } from 'date-fns';

const TableComponent = ({ table, status, onClick }) => {
  const getTableClasses = () => {
    let baseClasses = 'mesa-component relative';
    
    if (!status) {
      return `${baseClasses} mesa-disponible`;
    }

    switch (status.status) {
      case 'disponible':
        return `${baseClasses} mesa-disponible`;
      case 'ocupada':
        switch (status.color) {
          case 'green':
            return `${baseClasses} mesa-ocupada-verde`;
          case 'yellow':
            return `${baseClasses} mesa-ocupada-amarillo`;
          case 'red':
            return `${baseClasses} mesa-ocupada-rojo`;
          default:
            return `${baseClasses} mesa-disponible`;
        }
      case 'cuenta_impresa':
        return `${baseClasses} mesa-cuenta-impresa`;
      default:
        return `${baseClasses} mesa-disponible`;
    }
  };

  const getStatusIcon = () => {
    if (!status) return null;

    switch (status.status) {
      case 'disponible':
        return (
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
          </svg>
        );
      case 'ocupada':
        return (
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        );
      case 'cuenta_impresa':
        return (
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
        );
      default:
        return null;
    }
  };

  const getTimeDisplay = () => {
    if (!table.hora_apertura_pedido || table.estado !== 'ocupada') {
      return null;
    }

    const openTime = new Date(table.hora_apertura_pedido);
    const now = new Date();
    const minutesElapsed = differenceInMinutes(now, openTime);

    return (
      <div className="text-xs font-mono">
        {minutesElapsed}min
      </div>
    );
  };

  const getOrderInfo = () => {
    if (!table.pedido_actual_detalle || table.pedido_actual_detalle.length === 0) {
      return null;
    }

    const order = table.pedido_actual_detalle;
    const totalItems = order.reduce((sum, item) => sum + item.cantidad, 0);
    const totalAmount = order.reduce((sum, item) => sum + (item.precio * item.cantidad), 0);

    return (
      <div className="text-xs">
        <div>{totalItems} items</div>
        <div>${totalAmount.toLocaleString()}</div>
      </div>
    );
  };

  const getTooltipContent = () => {
    let content = `Mesa ${table.identificador}\n`;
    content += `Estado: ${getStatusLabel()}\n`;
    
    if (table.usuario_nombre) {
      content += `Garzón: ${table.usuario_nombre}\n`;
    }

    if (table.hora_apertura_pedido && table.estado === 'ocupada') {
      const openTime = new Date(table.hora_apertura_pedido);
      content += `Abierta: ${format(openTime, 'HH:mm')}\n`;
      
      const minutesElapsed = differenceInMinutes(new Date(), openTime);
      content += `Tiempo: ${minutesElapsed} minutos\n`;
    }

    if (table.pedido_actual_detalle && table.pedido_actual_detalle.length > 0) {
      const order = table.pedido_actual_detalle;
      const totalItems = order.reduce((sum, item) => sum + item.cantidad, 0);
      const totalAmount = order.reduce((sum, item) => sum + (item.precio * item.cantidad), 0);
      content += `Pedido: ${totalItems} items - $${totalAmount.toLocaleString()}`;
    }

    return content;
  };

  const getStatusLabel = () => {
    switch (table.estado) {
      case 'disponible':
        return 'Disponible';
      case 'ocupada':
        return 'Ocupada';
      case 'cuenta_impresa':
        return 'Por Pagar';
      default:
        return 'Desconocido';
    }
  };

  return (
    <div
      className={getTableClasses()}
      onClick={() => onClick(table)}
      title={getTooltipContent()}
      style={{
        position: 'relative',
        gridColumn: 'span 1',
        aspectRatio: '1',
        minHeight: '100px',
        minWidth: '100px'
      }}
    >
      {/* Número de mesa */}
      <div className="absolute top-2 left-2 font-bold text-lg">
        {table.identificador}
      </div>

      {/* Icono de estado */}
      <div className="absolute top-2 right-2">
        {getStatusIcon()}
      </div>

      {/* Tiempo transcurrido */}
      {table.estado === 'ocupada' && (
        <div className="absolute bottom-2 left-2">
          {getTimeDisplay()}
        </div>
      )}

      {/* Información del pedido */}
      {table.estado === 'ocupada' && (
        <div className="absolute bottom-2 right-2 text-right">
          {getOrderInfo()}
        </div>
      )}

      {/* Nombre del garzón */}
      {table.usuario_nombre && table.estado !== 'disponible' && (
        <div className="absolute inset-x-0 bottom-0 bg-black bg-opacity-20 text-white text-xs p-1 rounded-b-lg truncate">
          {table.usuario_nombre}
        </div>
      )}

      {/* Indicador de urgencia para mesas retrasadas */}
      {status?.color === 'red' && (
        <div className="absolute -top-1 -right-1">
          <div className="w-3 h-3 bg-red-600 rounded-full animate-ping"></div>
          <div className="absolute top-0 right-0 w-3 h-3 bg-red-600 rounded-full"></div>
        </div>
      )}

      {/* Indicador de atención para mesas en amarillo */}
      {status?.color === 'yellow' && (
        <div className="absolute -top-1 -right-1">
          <div className="w-3 h-3 bg-yellow-500 rounded-full animate-pulse"></div>
        </div>
      )}

      {/* Hover effect overlay */}
      <div className="absolute inset-0 bg-black bg-opacity-0 hover:bg-opacity-10 transition-all duration-200 rounded-lg flex items-center justify-center opacity-0 hover:opacity-100">
        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
        </svg>
      </div>
    </div>
  );
};

export default TableComponent;