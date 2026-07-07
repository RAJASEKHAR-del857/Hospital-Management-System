import { useEffect, useState } from 'react';
import { DashboardLayout } from '../../layouts/DashboardLayout.jsx';
import { DataTable } from '../../components/DataTable.jsx';
import { apiGet, apiPost, apiDelete } from '../../api/client.js';

export const Departments = () => {
  const [departments, setDepartments] = useState([]);
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDepartments = async () => {
    try {
      setDepartments(await apiGet('/departments'));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDepartments();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await apiPost('/departments', { name });
      setName('');
      fetchDepartments();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this department?')) return;
    try {
      await apiDelete(`/departments/${id}`);
      fetchDepartments();
    } catch (err) {
      setError(err.message);
    }
  };

  const columns = [
    { key: 'id', label: 'ID' },
    { key: 'name', label: 'Name' },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => <button className="danger" onClick={() => handleDelete(row.id)}>Delete</button>
    }
  ];

  return (
    <DashboardLayout>
      <div className="page">
        <h1>Departments</h1>
        {error && <div className="error-box">{error}</div>}

        <form className="entity-form" onSubmit={handleSubmit}>
          <input placeholder="Department Name" value={name} onChange={(e) => setName(e.target.value)} required />
          <div className="form-actions">
            <button type="submit">Add Department</button>
          </div>
        </form>

        {loading ? <p>Loading departments...</p> : <DataTable columns={columns} rows={departments} emptyMessage="No departments found." />}
      </div>
    </DashboardLayout>
  );
};
