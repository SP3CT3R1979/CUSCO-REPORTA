import React from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types';
import { 
  LayoutDashboard, 
  FileText, 
  Settings, 
  LogOut, 
  Menu, 
  X,
  Map,
  BarChart3,
  AlertTriangle
} from 'lucide-react';
import { Button } from './Button';

export const DashboardLayout: React.FC = () => {
  const { user, logout } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  if (!user) {
    navigate('/login');
    return null;
  }

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const NavItem = ({ to, icon: Icon, label }: { to: string, icon: any, label: string }) => {
    const isActive = location.pathname === to;
    return (
      <Link
        to={to}
        onClick={() => setIsSidebarOpen(false)}
        className={`flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors mb-1 ${
          isActive 
            ? 'bg-cusco-600 text-white' 
            : 'text-gray-600 hover:bg-cusco-50 hover:text-cusco-700'
        }`}
      >
        <Icon size={20} className="mr-3" />
        {label}
      </Link>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 z-40 bg-gray-600 bg-opacity-75 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        ></div>
      )}

      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-auto
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="h-full flex flex-col">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-2 text-cusco-600">
               <AlertTriangle className="w-8 h-8" />
               <span className="font-bold text-lg text-gray-900">Reporta Cusco</span>
            </div>
            <button onClick={() => setIsSidebarOpen(false)} className="lg:hidden text-gray-500">
              <X size={24} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto py-4 px-3">
             <div className="px-4 mb-6">
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
                  {user.role === UserRole.CIUDADANO ? 'Panel Ciudadano' : 'Gestión Municipal'}
                </p>
                <div className="flex items-center">
                  <div className="h-8 w-8 rounded-full bg-cusco-100 flex items-center justify-center text-cusco-700 font-bold">
                    {user.nombre.charAt(0)}
                  </div>
                  <div className="ml-3">
                    <p className="text-sm font-medium text-gray-900">{user.nombre}</p>
                    <p className="text-xs text-gray-500 capitalize">{user.role}</p>
                  </div>
                </div>
             </div>

             <nav>
               {user.role === UserRole.CIUDADANO && (
                 <>
                   <NavItem to="/dashboard" icon={LayoutDashboard} label="Mis Reportes" />
                   <NavItem to="/dashboard/create" icon={FileText} label="Nuevo Reporte" />
                 </>
               )}

               {user.role === UserRole.AUTORIDAD && (
                 <>
                   <NavItem to="/dashboard/authority" icon={LayoutDashboard} label="Panel de Control" />
                   <NavItem to="/dashboard/stats" icon={BarChart3} label="Estadísticas" />
                 </>
               )}

               {user.role === UserRole.ADMIN && (
                 <>
                   <NavItem to="/dashboard/admin" icon={Settings} label="Gestión de Usuarios" />
                   <NavItem to="/dashboard/stats" icon={BarChart3} label="Estadísticas Globales" />
                 </>
               )}
               
               <div className="my-4 border-t border-gray-200"></div>
               <NavItem to="/" icon={Map} label="Mapa Público" />
             </nav>
          </div>

          <div className="p-4 border-t border-gray-100">
            <button 
              onClick={handleLogout}
              className="flex items-center w-full px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            >
              <LogOut size={20} className="mr-3" />
              Cerrar Sesión
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white shadow-sm lg:hidden h-16 flex items-center px-4">
          <button 
            onClick={() => setIsSidebarOpen(true)}
            className="text-gray-500 hover:text-gray-700 focus:outline-none"
          >
            <Menu size={24} />
          </button>
          <span className="ml-4 font-semibold text-gray-900">Reporta Cusco</span>
        </header>

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
