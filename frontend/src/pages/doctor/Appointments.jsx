import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { DashboardLayout } from '../../layouts/DashboardLayout.jsx';
import { DataTable } from '../../components/DataTable.jsx';
import { StatusBadge } from '../../components/StatusBadge.jsx';
import { apiGet } from '../../api/client.js';

export const Appointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiGet('/appointments')
      .then(setAppointments)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const columns = [
    { key: 'appointment_date', label: 'Date' },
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
        <h1>All Appointments</h1>
        {error && <div className="error-box">{error}</div>}
        {loading ? <p>Loading...</p> : <DataTable columns={columns} rows={appointments} emptyMessage="No appointments found." />}
      </div>
    </DashboardLayout>
  );
};
