import { useEffect, useState } from 'react';
import { DashboardLayout } from '../../layouts/DashboardLayout.jsx';
import { Card } from '../../components/Card.jsx';
import { apiGet } from '../../api/client.js';

export const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    apiGet('/admin/stats')
      .then(setStats)
      .catch((err) => setError(err.message));
  }, []);

  return (
    <DashboardLayout>
      <div className="page">
        <h1>Admin Dashboard</h1>
        {error && <div className="error-box">{error}</div>}
        {stats && (
          <div className="stats-grid">
            <Card value={stats.doctors} label="Total Doctors" />
            <Card value={stats.patients} label="Total Patients" />
            <Card value={stats.todayAppointments} label="Today's Appointments" />
            <Card value={stats.pendingInvoices} label="Pending Invoices" />
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};
