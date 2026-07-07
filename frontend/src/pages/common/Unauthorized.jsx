import { Link } from 'react-router-dom';

export const Unauthorized = () => (
  <div className="auth-page">
    <div className="auth-card">
      <h2>403 — Not Authorized</h2>
      <p className="hint">You don't have access to that page with your current role.</p>
      <Link to="/login">Back to login</Link>
    </div>
  </div>
);
