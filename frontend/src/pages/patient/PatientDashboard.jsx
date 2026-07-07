import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { DashboardLayout } from '../../layouts/DashboardLayout.jsx';
import { DataTable } from '../../components/DataTable.jsx';
import { StatusBadge } from '../../components/StatusBadge.jsx';
import { apiGet } from '../../api/client.js';

export const PatientDashboard = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiGet('/appointments')
      .then((data) => setAppointments(data.filter((a) => a.status === 'scheduled')))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const columns = [
    { key: 'appointment_date', label: 'Date' },
    { key: 'appointment_time', label: 'Time' },
    { key: 'doctor_name', label: 'Doctor' },
    { key: 'specialization', label: 'Specialization' },
    { key: 'status', label: 'Status', render: (row) => <StatusBadge status={row.status} /> }
  ];

  return (
    <DashboardLayout>
      <div className="page">
        <h1>My Upcoming Appointments</h1>
        {error && <div className="error-box">{error}</div>}
        {loading ? <p>Loading...</p> : <DataTable columns={columns} rows={appointments} emptyMessage="No upcoming appointments." />}
        <div style={{ marginTop: 20 }}>
          <Link to="/patient/book"><button>Book New Appointment</button></Link>
        </div>
      </div>
    </DashboardLayout>
  );
};
