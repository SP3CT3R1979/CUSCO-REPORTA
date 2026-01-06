
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/Button';
import { StorageService } from '../services/storage';
import { AlertTriangle, User, Shield, Lock, ArrowLeft, Eye, EyeOff } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [nombre, setNombre] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (isRegister) {
      if (password.length < 6) {
        setError('La contraseña debe tener al menos 6 caracteres');
        return;
      }
      StorageService.registerUser({ nombre, email, password });
      login(email, password);
      navigate('/dashboard');
    } else {
      if (login(email, password)) {
        navigate('/dashboard');
      } else {
        setError('Email o contraseña incorrectos');
      }
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center text-cusco-600 mb-4">
           <div className="bg-cusco-600 p-3 rounded-2xl text-white shadow-lg">
             <AlertTriangle size={32} />
           </div>
        </div>
        <h2 className="text-center text-3xl font-extrabold text-gray-900 tracking-tight">
          {isRegister ? 'Unirse a Reporta Cusco' : 'Acceso al Sistema'}
        </h2>
        <Link to="/" className="mt-2 flex items-center justify-center text-sm font-medium text-cusco-600 hover:text-cusco-700 transition-colors">
          <ArrowLeft size={14} className="mr-1" /> Volver al portal público
        </Link>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4">
        <div className="bg-white py-8 px-10 shadow-xl rounded-2xl border border-gray-100">
          <form className="space-y-5" onSubmit={handleAuth}>
            {isRegister && (
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Nombre Completo</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <User size={16} className="text-gray-400" />
                  </div>
                  <input 
                    className="w-full border border-gray-300 rounded-lg pl-10 p-2.5 outline-none focus:ring-2 focus:ring-cusco-500 focus:border-cusco-500 transition-all" 
                    placeholder="Ej. Juan Quispe"
                    required 
                    value={nombre} 
                    onChange={e => setNombre(e.target.value)} 
                  />
                </div>
              </div>
            )}
            
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Correo Electrónico</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <User size={16} className="text-gray-400" />
                </div>
                <input 
                  type="email" 
                  className="w-full border border-gray-300 rounded-lg pl-10 p-2.5 outline-none focus:ring-2 focus:ring-cusco-500 focus:border-cusco-500 transition-all" 
                  placeholder="usuario@cusco.pe"
                  required 
                  value={email} 
                  onChange={e => setEmail(e.target.value)} 
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Contraseña</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock size={16} className="text-gray-400" />
                </div>
                <input 
                  type={showPassword ? "text" : "password"} 
                  className="w-full border border-gray-300 rounded-lg pl-10 pr-10 p-2.5 outline-none focus:ring-2 focus:ring-cusco-500 focus:border-cusco-500 transition-all" 
                  placeholder="••••••••"
                  required 
                  value={password} 
                  onChange={e => setPassword(e.target.value)} 
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {!isRegister && (
                <div className="flex justify-end mt-1">
                  <button type="button" className="text-[10px] text-cusco-600 hover:underline">¿Olvidaste tu contraseña?</button>
                </div>
              )}
            </div>
            
            {error && (
              <div className="bg-red-50 text-red-600 text-xs p-3 rounded-lg border border-red-100 flex items-center gap-2">
                <AlertTriangle size={14} />
                {error}
              </div>
            )}

            <Button type="submit" className="w-full py-3 shadow-md">
              {isRegister ? 'Crear mi cuenta' : 'Iniciar Sesión'}
            </Button>
          </form>

          <div className="mt-8 relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-200"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white text-gray-500 font-medium">O también</span>
            </div>
          </div>

          <div className="mt-6 text-center">
            <button 
              onClick={() => {
                setIsRegister(!isRegister);
                setError('');
              }} 
              className="text-sm font-semibold text-cusco-600 hover:text-cusco-700 transition-colors"
            >
              {isRegister ? '¿Ya tienes cuenta? Inicia sesión ahora' : '¿Nuevo en Cusco? Regístrate aquí'}
            </button>
          </div>
        </div>
        
        <p className="mt-8 text-center text-xs text-gray-400">
          Uso oficial restringido a ciudadanos y personal autorizado de la Municipalidad Provincial del Cusco.
        </p>
      </div>
    </div>
  );
};
