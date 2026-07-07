import { useEffect, useState } from 'react';
import { DashboardLayout } from '../../layouts/DashboardLayout.jsx';
import { DataTable } from '../../components/DataTable.jsx';
import { StatusBadge } from '../../components/StatusBadge.jsx';
import { apiGet } from '../../api/client.js';

export const Invoices = () => {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiGet('/invoices')
      .then(setInvoices)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const columns = [
    { key: 'id', label: 'Invoice #' },
    { key: 'appointment_date', label: 'Visit Date' },
    { key: 'doctor_name', label: 'Doctor' },
    { key: 'total_amount', label: 'Total (₹)' },
    { key: 'status', label: 'Status', render: (row) => <StatusBadge status={row.status} /> }
  ];

  return (
    <DashboardLayout>
      <div className="page">
        <h1>My Invoices</h1>
        {error && <div className="error-box">{error}</div>}
        {loading ? <p>Loading...</p> : <DataTable columns={columns} rows={invoices} emptyMessage="No invoices yet." />}
      </div>
    </DashboardLayout>
  );
};
