import React, { useState, useEffect } from 'react';
import { StorageService } from '../services/storage';
import { useAuth } from '../context/AuthContext';
import { Distrito, EstadoIncidencia, Incidencia, Severidad, UserRole, User } from '../types';
import { Button } from '../components/Button';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { Filter, CheckCircle, Clock, XCircle, MapPin, Users, LayoutDashboard, FileText } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';

export const AuthorityDashboard: React.FC = () => {
  const { user } = useAuth();
  const allIncidents = StorageService.getIncidents();
  const allUsers = StorageService.getUsers();

  const [activeTab, setActiveTab] = useState<'incidents' | 'users' | 'stats'>('incidents');
  const [filterEstado, setFilterEstado] = useState<string>('Todos');
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);

  const navigate = useNavigate();

  // Sincronizar la pestaña activa con la URL
  const location = useLocation();

  useEffect(() => {
    const path = location.pathname;
    if (path.includes('/admin')) {
      setActiveTab('users');
    } else if (path.includes('/stats')) {
      setActiveTab('stats');
    } else {
      setActiveTab('incidents'); // Por defecto o para /authority
    }
  }, [location.pathname]);

  // Filtrar incidencias por distrito si es autoridad, o mostrar todas si es admin
  const incidents = user?.role === UserRole.AUTORIDAD && user?.distrito
    ? allIncidents.filter(i => i.distrito === user.distrito)
    : allIncidents;

  const filteredIncidents = filterEstado === 'Todos' 
    ? incidents 
    : incidents.filter(i => i.estado === filterEstado);

  // Estadísticas
  const statsByStatus = [
    { name: 'Pendiente', value: incidents.filter(i => i.estado === EstadoIncidencia.PENDIENTE).length, color: '#F59E0B' },
    { name: 'En Proceso', value: incidents.filter(i => i.estado === EstadoIncidencia.EN_PROCESO).length, color: '#3B82F6' },
    { name: 'Resuelto', value: incidents.filter(i => i.estado === EstadoIncidencia.RESUELTO).length, color: '#10B981' },
  ];

  const handleStatusChange = (id: string, newStatus: EstadoIncidencia) => {
     const incident = allIncidents.find(i => i.id === id);
     if (incident) {
       // Verificar si el usuario puede modificar este incidente
       if (user?.role === UserRole.AUTORIDAD && user?.distrito && incident.distrito !== user.distrito) {
         alert('No tienes permiso para modificar este reporte. Solo puedes modificar reportes de tu distrito.');
         return;
       }

       const updated = { ...incident, estado: newStatus, ultimaActualizacion: new Date().toISOString() };
       StorageService.saveIncident(updated);
       window.location.reload();
     }
  };

  const handleDeleteUser = (userId: string) => {
    if (window.confirm('¿Estás seguro de que deseas eliminar este usuario? Esta acción no se puede deshacer.')) {
      const success = StorageService.deleteUser(userId);
      if (success) {
        alert('Usuario eliminado exitosamente');
        window.location.reload(); // Recargar para actualizar la lista
      } else {
        alert('No se pudo eliminar el usuario. No puedes eliminar al administrador principal.');
      }
    }
  };

  const handleEditUser = (userData: User) => {
    setEditingUser(userData);
    setShowEditModal(true);
  };

  const handleSaveUser = (updatedUser: User) => {
    const success = StorageService.updateUser(updatedUser);
    if (success) {
      alert('Usuario actualizado exitosamente');
      setShowEditModal(false);
      setEditingUser(null);
      window.location.reload(); // Recargar para actualizar la lista
    } else {
      alert('No se pudo actualizar el usuario');
    }
  };

  // Actualizar la pestaña activa y navegar a la URL correspondiente
  const changeTab = (tab: 'incidents' | 'users' | 'stats') => {
    setActiveTab(tab);
    switch(tab) {
      case 'incidents':
        if (user?.role === UserRole.ADMIN) {
          navigate('/dashboard/authority'); // Para admin, ir a authority para mostrar incidentes
        } else {
          navigate('/dashboard/authority'); // Ambos roles ven incidentes en la ruta authority
        }
        break;
      case 'users':
        if (user?.role === UserRole.ADMIN) {
          navigate('/dashboard/admin');
        }
        break;
      case 'stats':
        navigate('/dashboard/stats');
        break;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {user?.role === UserRole.ADMIN ? 'Panel de Administración Global' : `Gestión Municipal: ${user?.distrito}`}
          </h1>
          <p className="text-sm text-gray-500">Bienvenido, {user?.nombre}. Tienes {incidents.length} reportes bajo tu supervisión.</p>
        </div>
        
        <div className="flex bg-white border rounded-lg p-1 shadow-sm">
           <button
             onClick={() => changeTab('incidents')}
             className={`px-4 py-2 text-sm font-medium rounded-md transition-all flex items-center gap-2 ${activeTab === 'incidents' ? 'bg-cusco-600 text-white' : 'text-gray-600 hover:bg-gray-50'}`}
           >
             <FileText size={16} /> Incidencias
           </button>
           {user?.role === UserRole.ADMIN && (
             <button
               onClick={() => changeTab('users')}
               className={`px-4 py-2 text-sm font-medium rounded-md transition-all flex items-center gap-2 ${activeTab === 'users' ? 'bg-cusco-600 text-white' : 'text-gray-600 hover:bg-gray-50'}`}
             >
               <Users size={16} /> Usuarios
             </button>
           )}
           <button
             onClick={() => changeTab('stats')}
             className={`px-4 py-2 text-sm font-medium rounded-md transition-all flex items-center gap-2 ${activeTab === 'stats' ? 'bg-cusco-600 text-white' : 'text-gray-600 hover:bg-gray-50'}`}
           >
             <LayoutDashboard size={16} /> Estadísticas
           </button>
        </div>
      </div>

      {activeTab === 'stats' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
           <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Estado de Incidencias</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={statsByStatus} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                      {statsByStatus.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
           </div>
           <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 flex flex-col justify-center items-center text-center">
              <div className="text-cusco-600 bg-cusco-50 p-4 rounded-full mb-4">
                <CheckCircle size={48} />
              </div>
              <h3 className="text-3xl font-black text-gray-900">{incidents.filter(i => i.estado === EstadoIncidencia.RESUELTO).length}</h3>
              <p className="text-gray-500 uppercase text-xs font-bold tracking-widest">Casos Resueltos</p>
              <div className="mt-6 w-full grid grid-cols-2 gap-4">
                 <div className="border-r">
                    <p className="text-2xl font-bold text-orange-500">{incidents.filter(i => i.severidad === Severidad.CRITICA).length}</p>
                    <p className="text-[10px] text-gray-400 font-bold uppercase">Críticos</p>
                 </div>
                 <div>
                    <p className="text-2xl font-bold text-blue-500">{incidents.filter(i => i.estado === EstadoIncidencia.EN_PROCESO).length}</p>
                    <p className="text-[10px] text-gray-400 font-bold uppercase">En Proceso</p>
                 </div>
              </div>
           </div>
        </div>
      )}

      {activeTab === 'incidents' && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center bg-gray-50/50">
            <h3 className="font-bold text-gray-900">Listado Maestro de Tickets</h3>
            <div className="flex gap-2">
               <select 
                 className="text-xs border rounded-lg px-2 py-1 outline-none"
                 value={filterEstado}
                 onChange={(e) => setFilterEstado(e.target.value)}
               >
                 <option value="Todos">Todos los Estados</option>
                 {Object.values(EstadoIncidencia).map(e => <option key={e} value={e}>{e}</option>)}
               </select>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-[10px] font-bold text-gray-400 uppercase">Incidencia</th>
                  <th className="px-6 py-3 text-left text-[10px] font-bold text-gray-400 uppercase">Ubicación</th>
                  <th className="px-6 py-3 text-left text-[10px] font-bold text-gray-400 uppercase">Severidad</th>
                  <th className="px-6 py-3 text-left text-[10px] font-bold text-gray-400 uppercase">Estado</th>
                  <th className="px-6 py-3 text-right text-[10px] font-bold text-gray-400 uppercase">Acción</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredIncidents.length > 0 ? filteredIncidents.map((inc) => (
                  <tr key={inc.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <p className="text-sm font-bold text-gray-900">{inc.titulo}</p>
                      <p className="text-[10px] text-gray-500">{inc.codigo} • {new Date(inc.fecha).toLocaleDateString()}</p>
                    </td>
                    <td className="px-6 py-4 text-xs text-gray-600">
                      <div className="flex items-center gap-1">
                        <MapPin size={12} className="text-cusco-500" /> {inc.distrito}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        inc.severidad === Severidad.CRITICA ? 'bg-red-100 text-red-700' : 
                        inc.severidad === Severidad.ALTA ? 'bg-orange-100 text-orange-700' : 'bg-green-100 text-green-700'
                      }`}>
                        {inc.severidad.toUpperCase()}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                        inc.estado === EstadoIncidencia.RESUELTO ? 'text-green-600 bg-green-50 border-green-200' : 
                        inc.estado === EstadoIncidencia.EN_PROCESO ? 'text-blue-600 bg-blue-50 border-blue-200' : 'text-yellow-600 bg-yellow-50 border-yellow-200'
                      }`}>
                        {inc.estado}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        {inc.estado === EstadoIncidencia.PENDIENTE && (
                          <button onClick={() => handleStatusChange(inc.id, EstadoIncidencia.EN_PROCESO)} className="p-1 text-blue-600 hover:bg-blue-50 rounded" title="Atender">
                            <Clock size={16} />
                          </button>
                        )}
                        {inc.estado !== EstadoIncidencia.RESUELTO && (
                          <button onClick={() => handleStatusChange(inc.id, EstadoIncidencia.RESUELTO)} className="p-1 text-green-600 hover:bg-green-50 rounded" title="Resolver">
                            <CheckCircle size={16} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-gray-400 text-sm italic">No hay incidencias para mostrar</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'users' && user?.role === UserRole.ADMIN && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200 bg-gray-50/50">
            <h3 className="font-bold text-gray-900">Gestión de Usuarios del Sistema</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-[10px] font-bold text-gray-400 uppercase">Nombre</th>
                  <th className="px-6 py-3 text-left text-[10px] font-bold text-gray-400 uppercase">Email</th>
                  <th className="px-6 py-3 text-left text-[10px] font-bold text-gray-400 uppercase">Rol</th>
                  <th className="px-6 py-3 text-left text-[10px] font-bold text-gray-400 uppercase">Jurisdicción</th>
                  <th className="px-6 py-3 text-right text-[10px] font-bold text-gray-400 uppercase">Acción</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {allUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">{u.nombre}</td>
                    <td className="px-6 py-4 text-sm text-gray-500">{u.email}</td>
                    <td className="px-6 py-4 text-xs font-bold uppercase text-gray-400">{u.role}</td>
                    <td className="px-6 py-4 text-xs text-gray-600">{u.distrito || 'N/A'}</td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        {u.email !== 'admin@cusco.gob.pe' && (
                          <>
                            <button
                              onClick={() => handleEditUser(u)}
                              className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                              title="Editar usuario"
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                              </svg>
                            </button>
                            <button
                              onClick={() => handleDeleteUser(u.id)}
                              className="p-1 text-red-600 hover:bg-red-50 rounded"
                              title="Eliminar usuario"
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      {showEditModal && editingUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-bold text-gray-900">Editar Usuario</h3>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nombre</label>
                <input
                  type="text"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-cusco-500 focus:border-cusco-500"
                  defaultValue={editingUser.nombre}
                  id="edit-user-name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input
                  type="email"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-cusco-500 focus:border-cusco-500"
                  defaultValue={editingUser.email}
                  id="edit-user-email"
                  disabled // No permitir cambiar el email para evitar problemas de unicidad
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Rol</label>
                <select
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-cusco-500 focus:border-cusco-500"
                  defaultValue={editingUser.role}
                  id="edit-user-role"
                >
                  <option value={UserRole.CIUDADANO}>Ciudadano</option>
                  <option value={UserRole.AUTORIDAD}>Autoridad</option>
                  <option value={UserRole.ADMIN}>Administrador</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Distrito (si es Autoridad)</label>
                <select
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-cusco-500 focus:border-cusco-500"
                  defaultValue={editingUser.distrito || ''}
                  id="edit-user-distrito"
                >
                  <option value="">Ninguno</option>
                  {Object.values(Distrito).map(distrito => (
                    <option key={distrito} value={distrito}>{distrito}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nueva Contraseña (opcional)</label>
                <input
                  type="password"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-cusco-500 focus:border-cusco-500"
                  placeholder="Dejar en blanco para mantener la actual"
                  id="edit-user-password"
                />
              </div>
            </div>
            <div className="px-6 py-4 border-t border-gray-200 flex justify-end space-x-3">
              <button
                type="button"
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-cusco-500"
                onClick={() => setShowEditModal(false)}
              >
                Cancelar
              </button>
              <button
                type="button"
                className="px-4 py-2 text-sm font-medium text-white bg-cusco-600 border border-transparent rounded-md hover:bg-cusco-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-cusco-500"
                onClick={() => {
                  const name = (document.getElementById('edit-user-name') as HTMLInputElement).value;
                  const email = (document.getElementById('edit-user-email') as HTMLInputElement).value;
                  const role = (document.getElementById('edit-user-role') as HTMLSelectElement).value as UserRole;
                  const distrito = (document.getElementById('edit-user-distrito') as HTMLSelectElement).value || undefined;
                  const password = (document.getElementById('edit-user-password') as HTMLInputElement).value || undefined;

                  const updatedUser = {
                    ...editingUser,
                    nombre: name,
                    email: email, // Mantener email original para evitar problemas de unicidad
                    role: role as UserRole,
                    distrito: distrito ? distrito as Distrito : undefined,
                    password: password || undefined // Solo actualizar contraseña si se proporciona
                  };

                  handleSaveUser(updatedUser);
                }}
              >
                Guardar Cambios
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
