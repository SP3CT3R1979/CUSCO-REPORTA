
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { DashboardLayout } from './components/Layout';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { CitizenDashboard } from './pages/CitizenDashboard';
import { AuthorityDashboard } from './pages/AuthorityDashboard';
import { CreateReportPage } from './pages/CreateReportPage';
import { UserRole } from './types';

// Componente para proteger rutas según el rol
// Fixed: children is now optional to prevent TS errors when wrapping components in JSX
const ProtectedRoute = ({ children, allowedRoles }: { children?: React.ReactNode, allowedRoles?: UserRole[] }) => {
  const { user, isLoading } = useAuth();

  if (isLoading) return <div className="h-screen flex items-center justify-center">Cargando...</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(user.role)) return <Navigate to="/dashboard" replace />;

  return <>{children}</>; 
};

// Redirección inteligente del Dashboard inicial
const DashboardHome = () => {
  const { user } = useAuth();
  if (user?.role === UserRole.CIUDADANO) return <Navigate to="/dashboard/citizen" />;
  return <Navigate to="/dashboard/authority" />;
};

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          
          <Route path="/dashboard" element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
            <Route index element={<DashboardHome />} />

            {/* Rutas para Ciudadanos */}
            <Route path="citizen" element={<ProtectedRoute allowedRoles={[UserRole.CIUDADANO]}><CitizenDashboard /></ProtectedRoute>} />
            <Route path="create" element={<CreateReportPage />} />

            {/* Rutas para Autoridades y Admins */}
            <Route path="authority" element={<ProtectedRoute allowedRoles={[UserRole.AUTORIDAD, UserRole.ADMIN]}><AuthorityDashboard /></ProtectedRoute>} />
            <Route path="stats" element={<ProtectedRoute allowedRoles={[UserRole.AUTORIDAD, UserRole.ADMIN]}><AuthorityDashboard /></ProtectedRoute>} />
            <Route path="admin" element={<ProtectedRoute allowedRoles={[UserRole.ADMIN]}><AuthorityDashboard /></ProtectedRoute>} />
          </Route>

          {/* Ruta para reporte anónimo - no protegida */}
          <Route path="/create-anonymous" element={<CreateReportPage />} />

          {/* Ruta para reporte anónimo desde LandingPage - no protegida */}
          <Route path="/dashboard/create" element={<CreateReportPage />} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}
