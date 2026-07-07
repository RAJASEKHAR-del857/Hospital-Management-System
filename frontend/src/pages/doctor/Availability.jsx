import { useEffect, useState } from 'react';
import { DashboardLayout } from '../../layouts/DashboardLayout.jsx';
import { DataTable } from '../../components/DataTable.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { apiGet, apiPost, apiDelete } from '../../api/client.js';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const emptyForm = { day_of_week: 'Mon', start_time: '', end_time: '' };

export const Availability = () => {
  const { user } = useAuth();
  const [doctorId, setDoctorId] = useState(null);
  const [slots, setSlots] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchAll = async () => {
    try {
      setLoading(true);
      const doctors = await apiGet('/doctors');
      const self = doctors.find((d) => d.email === user.email);
      if (!self) return setError('Doctor profile not found.');
      setDoctorId(self.id);
      setSlots(await apiGet(`/doctors/${self.id}/availability`));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await apiPost(`/doctors/${doctorId}/availability`, form);
      setForm(emptyForm);
      fetchAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    try {
      await apiDelete(`/availability/${id}`);
      fetchAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const columns = [
    { key: 'day_of_week', label: 'Day' },
    { key: 'start_time', label: 'Start' },
    { key: 'end_time', label: 'End' },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => <button className="danger" onClick={() => handleDelete(row.id)}>Remove</button>
    }
  ];

  return (
    <DashboardLayout>
      <div className="page">
        <h1>My Availability</h1>
        {error && <div className="error-box">{error}</div>}

        <form className="entity-form" onSubmit={handleSubmit}>
          <select name="day_of_week" value={form.day_of_week} onChange={handleChange}>
            {DAYS.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
          <input name="start_time" type="time" value={form.start_time} onChange={handleChange} required />
          <input name="end_time" type="time" value={form.end_time} onChange={handleChange} required />
          <div className="form-actions">
            <button type="submit">Add Slot</button>
          </div>
        </form>

        {loading ? <p>Loading...</p> : <DataTable columns={columns} rows={slots} emptyMessage="No availability set yet." />}
      </div>
    </DashboardLayout>
  );
};
