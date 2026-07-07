import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const NAV_ITEMS_BY_ROLE = {
  admin: [
    { to: '/admin/dashboard', label: 'Dashboard' },
    { to: '/admin/doctors', label: 'Doctors' },
    { to: '/admin/departments', label: 'Departments' },
    { to: '/admin/patients', label: 'Patients' }
  ],
  doctor: [
    { to: '/doctor/dashboard', label: 'Dashboard' },
    { to: '/doctor/appointments', label: 'Appointments' },
    { to: '/doctor/availability', label: 'Availability' }
  ],
  receptionist: [
    { to: '/reception/dashboard', label: 'Dashboard' },
    { to: '/reception/patients', label: 'Patients' },
    { to: '/reception/appointments', label: 'Book Appointment' }
  ],
  patient: [
    { to: '/patient/dashboard', label: 'Dashboard' },
    { to: '/patient/book', label: 'Book Appointment' },
    { to: '/patient/history', label: 'My History' },
    { to: '/patient/invoices', label: 'My Invoices' }
  ]
};

export const Sidebar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const items = NAV_ITEMS_BY_ROLE[user?.role] || [];

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">🏥 HMS</div>
      <nav>
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) => (isActive ? 'active' : '')}
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-footer">
        <span className="user-name">{user?.name} ({user?.role})</span>
        <button className="secondary" onClick={handleLogout}>Logout</button>
      </div>
    </aside>
  );
};
