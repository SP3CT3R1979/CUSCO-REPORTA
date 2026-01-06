import React from 'react';
import { Incidencia, Severidad } from '../types';
import { MapPin, Clock, AlertCircle, CheckCircle, Clock as ClockIcon } from 'lucide-react';

interface IncidentCardProps {
  incidencia: Incidencia;
}

export const IncidentCard: React.FC<IncidentCardProps> = ({ incidencia }) => {
  const getSeverityColor = (sev: Severidad) => {
    switch (sev) {
      case Severidad.CRITICA: return 'bg-red-100 text-red-800 border-red-200';
      case Severidad.ALTA: return 'bg-orange-100 text-orange-800 border-orange-200';
      case Severidad.MEDIA: return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      default: return 'bg-green-100 text-green-800 border-green-200';
    }
  };

  const getStatusIcon = (estado: string) => {
    switch (estado) {
      case 'Resuelto': return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'En Proceso': return <ClockIcon className="w-4 h-4 text-blue-500" />;
      default: return <AlertCircle className="w-4 h-4 text-gray-400" />;
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow overflow-hidden flex flex-col h-full">
      <div className="relative h-48 bg-gray-200">
        {incidencia.imagen ? (
          <img 
            src={incidencia.imagen} 
            alt={incidencia.titulo} 
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400 bg-gray-100">
            <span className="text-sm">Sin imagen</span>
          </div>
        )}
        <div className="absolute top-2 right-2">
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getSeverityColor(incidencia.severidad)}`}>
            {incidencia.severidad}
          </span>
        </div>
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-4">
           <h3 className="text-white font-bold text-lg leading-tight shadow-sm">{incidencia.titulo}</h3>
        </div>
      </div>
      
      <div className="p-4 flex-1 flex flex-col">
        <div className="flex items-center text-xs text-gray-500 mb-2 gap-2">
            <span className="flex items-center bg-gray-100 px-2 py-1 rounded">
               <MapPin size={12} className="mr-1" />
               {incidencia.distrito}
            </span>
            <span className="flex items-center bg-gray-100 px-2 py-1 rounded">
               {getStatusIcon(incidencia.estado)}
               <span className="ml-1">{incidencia.estado}</span>
            </span>
        </div>

        <p className="text-sm text-gray-600 mb-4 line-clamp-3 flex-1">
          {incidencia.analisisIA?.resumen || incidencia.descripcion}
        </p>
        
        <div className="mt-auto pt-3 border-t border-gray-100 flex justify-between items-center text-xs text-gray-400">
            <span className="flex items-center">
              <Clock size={12} className="mr-1" />
              {new Date(incidencia.fecha).toLocaleDateString()}
            </span>
            <span className="font-medium text-cusco-600 bg-cusco-50 px-2 py-0.5 rounded">
                {incidencia.categoria}
            </span>
        </div>
      </div>
    </div>
  );
};
