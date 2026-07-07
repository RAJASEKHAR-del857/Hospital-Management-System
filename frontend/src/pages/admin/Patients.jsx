import { useEffect, useState } from 'react';
import { DashboardLayout } from '../../layouts/DashboardLayout.jsx';
import { DataTable } from '../../components/DataTable.jsx';
import { apiGet } from '../../api/client.js';

export const Patients = () => {
  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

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

  const handleSearch = (e) => {
    e.preventDefault();
    fetchPatients(search);
  };

  const columns = [
    { key: 'id', label: 'ID' },
    { key: 'name', label: 'Name' },
    { key: 'gender', label: 'Gender' },
    { key: 'blood_group', label: 'Blood Group' },
    { key: 'contact', label: 'Contact' },
    { key: 'email', label: 'Email' }
  ];

  return (
    <DashboardLayout>
      <div className="page">
        <h1>Patients</h1>
        {error && <div className="error-box">{error}</div>}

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
