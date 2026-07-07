import { useEffect, useState } from 'react';
import { DashboardLayout } from '../../layouts/DashboardLayout.jsx';
import { DataTable } from '../../components/DataTable.jsx';
import { apiGet, apiPost, apiDelete } from '../../api/client.js';

const emptyForm = { name: '', email: '', password: '', specialization: '', department_id: '', contact: '' };

export const Doctors = () => {
  const [doctors, setDoctors] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchAll = async () => {
    try {
      const [doctorsData, departmentsData] = await Promise.all([
        apiGet('/doctors'),
        apiGet('/departments')
      ]);
      setDoctors(doctorsData);
      setDepartments(departmentsData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await apiPost('/doctors', form);
      setForm(emptyForm);
      fetchAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this doctor?')) return;
    try {
      await apiDelete(`/doctors/${id}`);
      fetchAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const columns = [
    { key: 'id', label: 'ID' },
    { key: 'name', label: 'Name' },
    { key: 'specialization', label: 'Specialization' },
    { key: 'department_name', label: 'Department' },
    { key: 'email', label: 'Email' },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => <button className="danger" onClick={() => handleDelete(row.id)}>Delete</button>
    }
  ];

  return (
    <DashboardLayout>
      <div className="page">
        <h1>Doctors</h1>
        {error && <div className="error-box">{error}</div>}

        <form className="entity-form" onSubmit={handleSubmit}>
          <input name="name" placeholder="Doctor Name" value={form.name} onChange={handleChange} required />
          <input name="email" type="email" placeholder="Email" value={form.email} onChange={handleChange} required />
          <input name="password" type="password" placeholder="Password" value={form.password} onChange={handleChange} required />
          <input name="specialization" placeholder="Specialization" value={form.specialization} onChange={handleChange} required />
          <select name="department_id" value={form.department_id} onChange={handleChange}>
            <option value="">Select Department</option>
            {departments.map((d) => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>
          <input name="contact" placeholder="Contact" value={form.contact} onChange={handleChange} />
          <div className="form-actions">
            <button type="submit">Add Doctor</button>
          </div>
        </form>

        {loading ? <p>Loading doctors...</p> : <DataTable columns={columns} rows={doctors} emptyMessage="No doctors found." />}
      </div>
    </DashboardLayout>
  );
};
