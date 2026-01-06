import React from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { IncidentForm } from '../components/IncidentForm';
import { StorageService } from '../services/storage';
import { useAuth } from '../context/AuthContext';
import { Incidencia, EstadoIncidencia } from '../types';

export const CreateReportPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const isAnonymous = searchParams.get('anonymous') === 'true';

  const handleCreate = (incident: any) => {
    const newIncident: Incidencia = {
      ...incident,
      id: `inc-${Date.now()}`,
      usuarioId: user?.id || 'anonymous',
      codigo: `INC-${new Date().getFullYear()}-${Math.floor(Math.random() * 9000) + 1000}`,
      estado: EstadoIncidencia.PENDIENTE,
      fecha: new Date().toISOString(),
      ultimaActualizacion: new Date().toISOString()
    };

    StorageService.saveIncident(newIncident);
    alert("Reporte enviado con éxito.");
    navigate(user ? '/dashboard' : '/');
  };

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">
          {isAnonymous ? 'Nuevo Reporte Anónimo' : 'Registrar Incidencia'}
        </h1>
        <p className="text-sm text-gray-500">Ayúdanos a identificar problemas en la ciudad.</p>
      </div>
      <IncidentForm 
        onSubmit={handleCreate} 
        onCancel={() => navigate(user ? '/dashboard' : '/')}
        isAnonymous={isAnonymous}
      />
    </div>
  );
};