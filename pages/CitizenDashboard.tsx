import React from 'react';
import { Link } from 'react-router-dom';
import { IncidentCard } from '../components/IncidentCard';
import { Button } from '../components/Button';
import { Plus } from 'lucide-react';
import { StorageService } from '../services/storage';
import { useAuth } from '../context/AuthContext';

export const CitizenDashboard: React.FC = () => {
  const { user } = useAuth();
  const incidents = StorageService.getIncidents().filter(i => i.usuarioId === user?.id);

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Mis Reportes</h1>
          <p className="text-sm text-gray-500">Historial de incidencias reportadas por ti.</p>
        </div>
        <Link to="/dashboard/create">
          <Button icon={<Plus size={18} />}>Nuevo Reporte</Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {incidents.length > 0 ? (
          incidents.map((incident) => (
            <div key={incident.id} className="h-full">
              <IncidentCard incidencia={incident} />
            </div>
          ))
        ) : (
          <div className="col-span-full text-center py-16 bg-white rounded-lg border border-dashed border-gray-300">
             <div className="mx-auto h-12 w-12 text-gray-400">
               <Plus size={48} />
             </div>
             <h3 className="mt-2 text-sm font-medium text-gray-900">No tienes reportes aún</h3>
             <p className="mt-1 text-sm text-gray-500">¡Ayuda a mejorar tu ciudad creando tu primer reporte!</p>
             <div className="mt-6">
               <Link to="/dashboard/create">
                 <Button>Crear Reporte</Button>
               </Link>
             </div>
          </div>
        )}
      </div>
    </div>
  );
};
