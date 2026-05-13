import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
  FiHome, FiUsers, FiFileText, FiCalendar, FiShare2, FiDollarSign, FiBell, FiLogOut, FiMenu, FiX
} from 'react-icons/fi';
import { useAuth } from '../hooks/useAuth';
import { useState } from 'react';
import styles from './Sidebar.module.css';

const navItems = [
  { to: '/', icon: <FiHome />, label: 'Inicio' },
  { to: '/pacientes', icon: <FiUsers />, label: 'Pacientes' },
  { to: '/tutores', icon: <FiUsers />, label: 'Tutores' },
  { to: '/fichas', icon: <FiFileText />, label: 'Fichas' },
  { to: '/calendario', icon: <FiCalendar />, label: 'Calendario' },
  { to: '/derivaciones', icon: <FiShare2 />, label: 'Derivaciones' },
  { to: '/pagos', icon: <FiDollarSign />, label: 'Pagos' },
  { to: '/notificaciones', icon: <FiBell />, label: 'Notificaciones' },
];

const Sidebar = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const sidebarContent = (
    <>
      <div className={styles.logo}>
        <span className={styles.logoIcon}>🐾</span>
        VetClinic
      </div>
      <nav className={styles.nav}>
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) =>
              `${styles.link} ${isActive ? styles.active : ''}`
            }
            onClick={() => setMobileOpen(false)}
          >
            {item.icon}
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
      <div className={styles.footer}>
        <button className={styles.logoutBtn} onClick={handleLogout}>
          <FiLogOut />
          <span>Cerrar sesión</span>
        </button>
      </div>
    </>
  );

  return (
    <>
      <button className={styles.mobileToggle} onClick={() => setMobileOpen(!mobileOpen)}>
        {mobileOpen ? <FiX size={24} /> : <FiMenu size={24} />}
      </button>
      <aside className={`${styles.sidebar} ${mobileOpen ? styles.mobileOpen : ''}`}>
        {sidebarContent}
      </aside>
      {mobileOpen && <div className={styles.overlay} onClick={() => setMobileOpen(false)} />}
    </>
  );
};

export default Sidebar;