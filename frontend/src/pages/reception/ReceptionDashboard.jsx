import { useEffect, useState } from 'react';
import { DashboardLayout } from '../../layouts/DashboardLayout.jsx';
import { DataTable } from '../../components/DataTable.jsx';
import { StatusBadge } from '../../components/StatusBadge.jsx';
import { apiGet } from '../../api/client.js';

const isToday = (dateStr) => new Date(dateStr).toDateString() === new Date().toDateString();

export const ReceptionDashboard = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiGet('/appointments')
      .then((data) => setAppointments(data.filter((a) => isToday(a.appointment_date))))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const columns = [
    { key: 'appointment_time', label: 'Time' },
    { key: 'patient_name', label: 'Patient' },
    { key: 'doctor_name', label: 'Doctor' },
    { key: 'status', label: 'Status', render: (row) => <StatusBadge status={row.status} /> }
  ];

  return (
    <DashboardLayout>
      <div className="page">
        <h1>Today's Overview</h1>
        {error && <div className="error-box">{error}</div>}
        {loading ? <p>Loading...</p> : <DataTable columns={columns} rows={appointments} emptyMessage="No appointments today." />}
      </div>
    </DashboardLayout>
  );
};
