import React, { useState, useRef } from 'react';
import { Camera, MapPin, Sparkles, X, Crosshair, Map as MapIcon, Loader2 } from 'lucide-react';
import { Distrito, Categoria, Severidad, AnalisisIA } from '../types';
import { analizarIncidencia } from '../services/geminiService';
import { Button } from './Button';
import { MapPicker } from './MapComponents';

interface IncidentFormProps {
  onSubmit: (incident: any) => void;
  onCancel: () => void;
  isAnonymous?: boolean;
}

export const IncidentForm: React.FC<IncidentFormProps> = ({ onSubmit, onCancel, isAnonymous }) => {
  const [descripcion, setDescripcion] = useState('');
  const [titulo, setTitulo] = useState('');
  const [distrito, setDistrito] = useState<Distrito>(Distrito.CUSCO);
  const [categoria, setCategoria] = useState<Categoria>(Categoria.OTROS);
  const [imagen, setImagen] = useState<string | null>(null);
  const [location, setLocation] = useState<{ lat: number; lon: number } | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [analisis, setAnalisis] = useState<AnalisisIA | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleGPS = () => {
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation({ lat: pos.coords.latitude, lon: pos.coords.longitude });
        setIsLocating(false);
      },
      () => {
        alert("Error al obtener GPS");
        setIsLocating(false);
      }
    );
  };

  const handleAnalyze = async () => {
    if (!descripcion && !imagen) return;
    setIsAnalyzing(true);
    try {
      const res = await analizarIncidencia(descripcion, imagen || undefined);
      setAnalisis(res);
      setTitulo(res.tituloSugerido);
      setCategoria(res.categoria);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!location) return alert("Selecciona la ubicación en el mapa.");
    onSubmit({
      titulo, descripcion, distrito, categoria,
      severidad: analisis?.severidad || Severidad.BAJA,
      imagen: imagen || undefined,
      analisisIA: analisis || undefined,
      ubicacion: location
    });
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl shadow-lg border space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Evidencia y Ubicación</label>
            <div 
              className="border-2 border-dashed h-40 rounded-lg flex flex-col items-center justify-center bg-gray-50 cursor-pointer overflow-hidden relative"
              onClick={() => fileInputRef.current?.click()}
            >
              {imagen ? (
                <img src={imagen} className="h-full w-full object-cover" />
              ) : (
                <div className="text-center text-gray-400">
                  <Camera size={32} className="mx-auto" />
                  <p className="text-xs">Subir foto</p>
                </div>
              )}
              <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) {
                  const r = new FileReader();
                  r.onload = () => setImagen(r.result as string);
                  r.readAsDataURL(f);
                }
              }} />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex gap-2">
              <Button type="button" variant="outline" className="flex-1" onClick={handleGPS} isLoading={isLocating}>
                <Crosshair size={14} className="mr-2" /> GPS
              </Button>
              <Button type="button" variant="secondary" className="flex-1" onClick={handleAnalyze} isLoading={isAnalyzing}>
                <Sparkles size={14} className="mr-2" /> IA
              </Button>
            </div>
            <div className="h-48 border rounded-lg overflow-hidden">
              <MapPicker onLocationSelect={(lat, lon) => setLocation({lat, lon})} initialPos={location} />
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="text-xs font-bold uppercase text-gray-500">Título</label>
            <input 
              className="w-full border rounded p-2 mt-1 focus:ring-2 focus:ring-cusco-500 outline-none" 
              value={titulo} onChange={e => setTitulo(e.target.value)} required 
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-xs font-bold uppercase text-gray-500">Distrito</label>
              <select className="w-full border rounded p-2 mt-1" value={distrito} onChange={e => setDistrito(e.target.value as Distrito)}>
                {Object.values(Distrito).map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-bold uppercase text-gray-500">Categoría</label>
              <select className="w-full border rounded p-2 mt-1" value={categoria} onChange={e => setCategoria(e.target.value as Categoria)}>
                {Object.values(Categoria).map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="text-xs font-bold uppercase text-gray-500">Descripción</label>
            <textarea 
              rows={4} className="w-full border rounded p-2 mt-1" 
              value={descripcion} onChange={e => setDescripcion(e.target.value)} required 
            />
          </div>
          {isAnonymous && (
            <div className="bg-gray-100 p-2 rounded text-[10px] text-gray-500">
              * Estás reportando como usuario anónimo. Tu identidad no será revelada.
            </div>
          )}
        </div>
      </div>
      <div className="flex justify-end gap-3 border-t pt-4">
        <Button variant="outline" type="button" onClick={onCancel}>Cancelar</Button>
        <Button variant="primary" type="submit">Enviar Reporte</Button>
      </div>
    </form>
  );
};