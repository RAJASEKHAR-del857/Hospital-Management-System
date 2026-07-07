import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { DashboardLayout } from '../../layouts/DashboardLayout.jsx';
import { DataTable } from '../../components/DataTable.jsx';
import { StatusBadge } from '../../components/StatusBadge.jsx';
import { apiGet } from '../../api/client.js';

const isToday = (dateStr) => {
  const d = new Date(dateStr);
  const today = new Date();
  return d.toDateString() === today.toDateString();
};

export const DoctorDashboard = () => {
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
    { key: 'status', label: 'Status', render: (row) => <StatusBadge status={row.status} /> },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => <Link to={`/doctor/patients/${row.patient_id}`}><button className="secondary">View Profile</button></Link>
    }
  ];

  return (
    <DashboardLayout>
      <div className="page">
        <h1>Today's Appointments</h1>
        {error && <div className="error-box">{error}</div>}
        {loading ? <p>Loading...</p> : <DataTable columns={columns} rows={appointments} emptyMessage="No appointments scheduled for today." />}
      </div>
    </DashboardLayout>
  );
};
