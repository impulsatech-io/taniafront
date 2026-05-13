import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom';
import { useAuth } from './hooks/useAuth';
import MainLayout from './layouts/MainLayout';
import LoginPage from './pages/Auth/LoginPage';
import PacienteList from './pages/Pacientes/PacienteList';
import PacienteForm from './pages/Pacientes/PacienteForm';
import PacienteDetail from './pages/Pacientes/PacienteDetail';
import TutorList from './pages/Tutores/TutorList';
import TutorForm from './pages/Tutores/TutorForm';
import TutorDetail from './pages/Tutores/TutorDetail';
import FichaList from './pages/Fichas/FichaList';
import FichaForm from './pages/Fichas/FichaForm';
import CalendarioPage from './pages/Calendario/CalendarioPage';
import DerivacionesPage from './pages/Derivaciones/DerivacionesPage';
import PagosPage from './pages/Pagos/PagosPage';
import NotificacionesPage from './pages/Notificaciones/NotificacionesPage';
import Spinner from './components/common/Spinner';
import { ReactNode } from 'react';

// QuickLink debe declararse antes de usarse
const QuickLink = ({ to, icon, title, description }: { to: string; icon: string; title: string; description: string }) => (
  <a href={to} style={{ textDecoration: 'none' }}>
    <div
      className="card"
      style={{ cursor: 'pointer', transition: 'transform 0.2s ease, box-shadow 0.2s ease', height: '100%' }}
      onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.transform = 'translateY(-4px)'; }}
      onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.transform = 'translateY(0)'; }}
    >
      <span style={{ fontSize: '2rem' }}>{icon}</span>
      <h3 style={{ margin: '0.5rem 0' }}>{title}</h3>
      <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem' }}>{description}</p>
    </div>
  </a>
);

const ProtectedRoute = ({ children }: { children: ReactNode }) => {
  const { isLogged } = useAuth();
  if (isLogged === undefined) return <Spinner text="Verificando sesión..." />;
  if (!isLogged) return <Navigate to="/login" replace />;
  return <>{children}</>;
};

const HomePage = () => (
  <div style={{ padding: '2rem' }}>
    <h1>Bienvenida a VetClinic</h1>
    <p style={{ color: 'var(--color-text-secondary)', marginTop: '1rem' }}>
      Sistema de gestión para clínica veterinaria especializada en Etología Clínica.
    </p>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem', marginTop: '2rem' }}>
      <QuickLink to="/pacientes" icon="🐾" title="Pacientes" description="Gestiona mascotas" />
      <QuickLink to="/tutores" icon="👤" title="Tutores" description="Dueños y familias" />
      <QuickLink to="/fichas" icon="📋" title="Fichas" description="Historial clínico" />
      <QuickLink to="/calendario" icon="📅" title="Calendario" description="Agenda y citas" />
      <QuickLink to="/derivaciones" icon="🏥" title="Derivaciones" description="Veterinarias y puntos" />
      <QuickLink to="/pagos" icon="💰" title="Pagos" description="Caja y transacciones" />
      <QuickLink to="/notificaciones" icon="📬" title="Notificaciones" description="Mensajes automáticos" />
    </div>
  </div>
);

const router = createBrowserRouter([
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/',
    element: (
      <ProtectedRoute>
        <MainLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <HomePage /> },
      { path: 'pacientes', element: <PacienteList /> },
      { path: 'pacientes/nuevo', element: <PacienteForm /> },
      { path: 'pacientes/:id', element: <PacienteDetail /> },
      { path: 'pacientes/:id/editar', element: <PacienteForm /> },
      { path: 'tutores', element: <TutorList /> },
      { path: 'tutores/nuevo', element: <TutorForm /> },
      { path: 'tutores/:id', element: <TutorDetail /> },
      { path: 'tutores/:id/editar', element: <TutorForm /> },
      { path: 'fichas', element: <FichaList /> },
      { path: 'fichas/nueva', element: <FichaForm /> },
      { path: 'fichas/:id/editar', element: <FichaForm /> },
      { path: 'calendario', element: <CalendarioPage /> },
      { path: 'derivaciones', element: <DerivacionesPage /> },
      { path: 'pagos', element: <PagosPage /> },
      { path: 'notificaciones', element: <NotificacionesPage /> },
    ],
  },
]);

const App = () => <RouterProvider router={router} />;

export default App;