import { useEffect, useState } from 'react';
import { DashboardLayout } from '../../layouts/DashboardLayout.jsx';
import { DataTable } from '../../components/DataTable.jsx';
import { apiGet, apiPost } from '../../api/client.js';

const emptyForm = { name: '', email: '', password: '', dob: '', gender: 'Male', contact: '', blood_group: '', address: '' };

export const Patients = () => {
  const [patients, setPatients] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchPatients = async (query = '') => {
    try {
      setLoading(true);
      setPatients(await apiGet(`/patients${query ? `?search=${encodeURIComponent(query)}` : ''}`));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatients();
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await apiPost('/patients', form);
      setSuccess('Patient registered successfully.');
      setForm(emptyForm);
      fetchPatients();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchPatients(search);
  };

  const columns = [
    { key: 'id', label: 'ID' },
    { key: 'name', label: 'Name' },
    { key: 'gender', label: 'Gender' },
    { key: 'contact', label: 'Contact' },
    { key: 'email', label: 'Email' }
  ];

  return (
    <DashboardLayout>
      <div className="page">
        <h1>Patients</h1>
        {error && <div className="error-box">{error}</div>}
        {success && <div className="badge badge-completed" style={{ marginBottom: 16 }}>{success}</div>}

        <form className="entity-form" onSubmit={handleSubmit}>
          <input name="name" placeholder="Full Name" value={form.name} onChange={handleChange} required />
          <input name="email" type="email" placeholder="Email" value={form.email} onChange={handleChange} required />
          <input name="password" type="password" placeholder="Password" value={form.password} onChange={handleChange} required />
          <input name="dob" type="date" value={form.dob} onChange={handleChange} />
          <select name="gender" value={form.gender} onChange={handleChange}>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
          </select>
          <input name="contact" placeholder="Contact" value={form.contact} onChange={handleChange} />
          <input name="blood_group" placeholder="Blood Group" value={form.blood_group} onChange={handleChange} />
          <input name="address" placeholder="Address" value={form.address} onChange={handleChange} />
          <div className="form-actions">
            <button type="submit">Register Patient</button>
          </div>
        </form>

        <form className="entity-form" onSubmit={handleSearch}>
          <input placeholder="Search by name..." value={search} onChange={(e) => setSearch(e.target.value)} />
          <div className="form-actions">
            <button type="submit">Search</button>
          </div>
        </form>

        {loading ? <p>Loading patients...</p> : <DataTable columns={columns} rows={patients} emptyMessage="No patients found." />}
      </div>
    </DashboardLayout>
  );
};
