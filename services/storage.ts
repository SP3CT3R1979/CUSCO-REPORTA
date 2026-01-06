
import { Incidencia, User, UserRole, Distrito, Categoria, Severidad, EstadoIncidencia } from '../types';

const KEYS = {
  USERS: 'reporta_cusco_users',
  INCIDENTS: 'reporta_cusco_incidents',
  CURRENT_USER: 'reporta_cusco_current_user'
};

const INITIAL_USERS: User[] = [
  { 
    id: 'admin-01', 
    nombre: 'Administrador General', 
    email: 'admin@cusco.gob.pe', 
    password: 'admin123', 
    role: UserRole.ADMIN 
  },
  { 
    id: 'u1', 
    nombre: 'Juan Pérez', 
    email: 'juan@cusco.pe', 
    password: 'juan123', 
    role: UserRole.CIUDADANO 
  },
  // Autoridades por distrito con contraseña común
  ...Object.values(Distrito).map((dist, idx) => {
    let nombre = `Autoridad ${dist}`;
    // Asignar nombres específicos a ciertos distritos
    if (idx === 0) nombre = 'Carlos Willian Luna Ccapa'; // Primer distrito
    if (idx === 1) nombre = 'Andŕe Calderón Rodriguez'; // Segundo distrito
    return {
      id: `auth-${idx}`,
      nombre: nombre,
      email: `${dist.toLowerCase().replace(/\s/g, '')}@cusco.gob.pe`,
      password: 'autoridad123',
      role: UserRole.AUTORIDAD,
      distrito: dist
    };
  })
];

export const StorageService = {
  init: () => {
    // Solo inicializamos si no existen usuarios para no sobreescribir registros nuevos
    if (!localStorage.getItem(KEYS.USERS)) {
      localStorage.setItem(KEYS.USERS, JSON.stringify(INITIAL_USERS));
    }
    if (!localStorage.getItem(KEYS.INCIDENTS)) {
      localStorage.setItem(KEYS.INCIDENTS, JSON.stringify([]));
    }
  },

  getUsers: (): User[] => JSON.parse(localStorage.getItem(KEYS.USERS) || '[]'),
  
  registerUser: (userData: Omit<User, 'id' | 'role'>): User => {
    const users = StorageService.getUsers();
    const newUser: User = {
      ...userData,
      id: `u-${Date.now()}`,
      role: UserRole.CIUDADANO
    };
    users.push(newUser);
    localStorage.setItem(KEYS.USERS, JSON.stringify(users));
    return newUser;
  },

  getIncidents: (): Incidencia[] => JSON.parse(localStorage.getItem(KEYS.INCIDENTS) || '[]'),

  saveIncident: (incident: Incidencia) => {
    const incidents = StorageService.getIncidents();
    const existingIndex = incidents.findIndex(i => i.id === incident.id);
    if (existingIndex >= 0) {
      incidents[existingIndex] = incident;
    } else {
      incidents.unshift(incident);
    }
    localStorage.setItem(KEYS.INCIDENTS, JSON.stringify(incidents));
    return incident;
  },

  login: (email: string, password?: string): User | null => {
    // Forzar inicialización si no hay usuarios
    const users = StorageService.getUsers();
    if (users.length === 0) {
      StorageService.init();
    }

    const allUsers = StorageService.getUsers();
    const user = allUsers.find(u =>
      u.email.toLowerCase() === email.toLowerCase() &&
      (!password || u.password === password)
    );

    if (user) {
      // Por seguridad en el estado local, quitamos la contraseña antes de guardarlo como sesión activa
      const { password: _, ...userSession } = user;
      localStorage.setItem(KEYS.CURRENT_USER, JSON.stringify(userSession));
      return userSession as User;
    }
    return null;
  },

  updateUser: (userData: User): User | null => {
    const users = StorageService.getUsers();
    const userIndex = users.findIndex(u => u.id === userData.id);
    if (userIndex !== -1) {
      // Mantener la contraseña original si no se proporciona una nueva
      const existingUser = users[userIndex];
      const updatedUser = {
        ...userData,
        password: userData.password || existingUser.password // Mantener la contraseña si no se cambia
      };
      users[userIndex] = updatedUser;
      localStorage.setItem(KEYS.USERS, JSON.stringify(users));
      // Si es el usuario actual, actualizar también en sesión
      const currentUser = StorageService.getCurrentUser();
      if (currentUser && currentUser.id === userData.id) {
        const { password: _, ...userSession } = updatedUser;
        localStorage.setItem(KEYS.CURRENT_USER, JSON.stringify(userSession));
      }
      return updatedUser;
    }
    return null;
  },

  deleteUser: (userId: string): boolean => {
    const users = StorageService.getUsers();
    const userIndex = users.findIndex(u => u.id === userId);
    if (userIndex !== -1) {
      // No permitir eliminar al administrador principal
      if (users[userIndex].email === 'admin@cusco.gob.pe') {
        return false; // No se puede eliminar al administrador principal
      }
      users.splice(userIndex, 1);
      localStorage.setItem(KEYS.USERS, JSON.stringify(users));
      // Si es el usuario actual, cerrar sesión
      const currentUser = StorageService.getCurrentUser();
      if (currentUser && currentUser.id === userId) {
        StorageService.logout();
      }
      return true;
    }
    return false;
  },

  logout: () => localStorage.removeItem(KEYS.CURRENT_USER),

  getCurrentUser: (): User | null => {
    const stored = localStorage.getItem(KEYS.CURRENT_USER);
    return stored ? JSON.parse(stored) : null;
  }
};

// Inicializar el servicio de almacenamiento cuando se carga el módulo
StorageService.init();
