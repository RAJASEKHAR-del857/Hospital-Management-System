import { useEffect, useState } from 'react';
import { DashboardLayout } from '../../layouts/DashboardLayout.jsx';
import { apiGet } from '../../api/client.js';

export const History = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiGet('/patients/me/history')
      .then(setHistory)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout>
      <div className="page">
        <h1>My History</h1>
        {error && <div className="error-box">{error}</div>}
        {loading && <p>Loading...</p>}
        {!loading && history.length === 0 && <p className="empty-state">No past visits yet.</p>}
        {history.map((visit) => (
          <div className="visit-card" key={visit.visit_id}>
            <div className="visit-card-header">
              <strong>{visit.diagnosis}</strong>
              <span className="visit-card-meta">{visit.appointment_date} • Dr. {visit.doctor_name} ({visit.specialization})</span>
            </div>
            <p style={{ fontSize: 13, margin: '4px 0' }}>{visit.notes}</p>
            {visit.prescriptions.map((p) => (
              <div className="prescription-row" key={p.id}>
                💊 {p.medicine_name} — {p.dosage} for {p.duration}
              </div>
            ))}
          </div>
        ))}
      </div>
    </DashboardLayout>
  );
};
