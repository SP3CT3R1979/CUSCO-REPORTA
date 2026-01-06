import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../components/Button';
import { AlertTriangle, MapPin, Shield, UserCheck } from 'lucide-react';
import { StorageService } from '../services/storage';
import { PublicMap } from '../components/MapComponents';

export const LandingPage: React.FC = () => {
  const incidents = StorageService.getIncidents();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col">
      <nav className="bg-white border-b px-6 py-4 flex justify-between items-center sticky top-0 z-50">
        <div className="flex items-center gap-2 text-cusco-600 font-bold text-xl">
          <AlertTriangle /> <span>Reporta Cusco</span>
        </div>
        <div className="flex gap-2">
          <Link to="/login"><Button variant="outline">Acceso Personal</Button></Link>
          <Link to="/dashboard/create?anonymous=true"><Button variant="primary">Reporte Anónimo</Button></Link>
        </div>
      </nav>

      <main className="flex-1">
        {/* Hero */}
        <div className="bg-cusco-900 text-white py-20 px-6 text-center">
          <h1 className="text-5xl font-black mb-4">Cusco te escucha.</h1>
          <p className="text-xl text-white max-w-2xl mx-auto mb-8">
            Reporta baches, falta de luz o limpieza en segundos. Tu reporte llega directo a la autoridad de tu distrito.
          </p>
          <div className="flex justify-center gap-4">
            <Button variant="primary" className="px-10 py-6 text-lg" onClick={() => navigate('/login')}>Soy Ciudadano</Button>
          </div>
        </div>

        {/* Mapa Público */}
        <div className="max-w-7xl mx-auto py-16 px-6">
          <div className="mb-8 flex justify-between items-end">
            <div>
              <h2 className="text-3xl font-bold">Mapa de Incidencias</h2>
              <p className="text-gray-500">Consulta los reportes activos en toda la ciudad.</p>
            </div>
          </div>
          <div className="h-[500px] rounded-2xl border shadow-xl overflow-hidden relative">
            <PublicMap incidents={incidents} />
          </div>
        </div>
      </main>

      <footer className="bg-white border-t p-8 text-center text-gray-400 text-sm">
        &copy; 2024 Municipalidad Provincial del Cusco - Sistema de Gestión Urbana
      </footer>
    </div>
  );
};