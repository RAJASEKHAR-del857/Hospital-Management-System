import { Link } from 'react-router-dom';

export const Landing = () => (
  <div className="auth-page">
    <div className="auth-card" style={{ textAlign: 'center' }}>
      <h2>🏥 Hospital Management System</h2>
      <p className="hint">Role-based portal for admins, doctors, receptionists, and patients.</p>
      <Link to="/login"><button style={{ width: '100%' }}>Login</button></Link>
      <p className="switch-link">
        New patient? <Link to="/register">Register here</Link>
      </p>
    </div>
  </div>
);
