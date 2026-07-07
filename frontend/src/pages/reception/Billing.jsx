import { useEffect, useState } from 'react';
import { DashboardLayout } from '../../layouts/DashboardLayout.jsx';
import { DataTable } from '../../components/DataTable.jsx';
import { StatusBadge } from '../../components/StatusBadge.jsx';
import { apiGet, apiPost, apiPatch } from '../../api/client.js';

export const Billing = () => {
  const [invoices, setInvoices] = useState([]);
  const [visitId, setVisitId] = useState('');
  const [fee, setFee] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchInvoices = async () => {
    try {
      setLoading(true);
      setInvoices(await apiGet('/invoices'));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInvoices();
  }, []);

  const handleGenerate = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await apiPost('/invoices', { visit_id: visitId, consultation_fee: fee || undefined });
      setSuccess('Invoice generated.');
      setVisitId('');
      setFee('');
      fetchInvoices();
    } catch (err) {
      setError(err.message);
    }
  };

  const markPaid = async (id) => {
    try {
      await apiPatch(`/invoices/${id}/status`, { status: 'paid' });
      fetchInvoices();
    } catch (err) {
      setError(err.message);
    }
  };

  const columns = [
    { key: 'id', label: 'Invoice #' },
    { key: 'patient_name', label: 'Patient' },
    { key: 'doctor_name', label: 'Doctor' },
    { key: 'total_amount', label: 'Total (₹)' },
    { key: 'status', label: 'Status', render: (row) => <StatusBadge status={row.status} /> },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => row.status === 'pending'
        ? <button onClick={() => markPaid(row.id)}>Mark Paid</button>
        : null
    }
  ];

  return (
    <DashboardLayout>
      <div className="page">
        <h1>Billing</h1>
        {error && <div className="error-box">{error}</div>}
        {success && <div className="badge badge-completed" style={{ marginBottom: 16 }}>{success}</div>}

        <form className="entity-form" onSubmit={handleGenerate}>
          <input placeholder="Visit ID (from patient history)" value={visitId} onChange={(e) => setVisitId(e.target.value)} required />
          <input placeholder="Consultation fee (default ₹500)" value={fee} onChange={(e) => setFee(e.target.value)} />
          <div className="form-actions">
            <button type="submit">Generate Invoice</button>
          </div>
        </form>
        <p className="empty-state" style={{ marginTop: -12 }}>
          Total auto-adds ₹150 per prescribed medicine on top of the consultation fee.
        </p>

        {loading ? <p>Loading invoices...</p> : <DataTable columns={columns} rows={invoices} emptyMessage="No invoices yet." />}
      </div>
    </DashboardLayout>
  );
};
