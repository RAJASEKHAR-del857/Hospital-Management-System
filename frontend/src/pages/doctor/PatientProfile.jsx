import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { DashboardLayout } from '../../layouts/DashboardLayout.jsx';
import { apiGet, apiPost } from '../../api/client.js';

const emptyVisitForm = { appointment_id: '', diagnosis: '', notes: '' };
const emptyMed = { medicine_name: '', dosage: '', duration: '' };

export const PatientProfile = () => {
  const { id } = useParams();
  const [patient, setPatient] = useState(null);
  const [history, setHistory] = useState([]);
  const [scheduledAppointments, setScheduledAppointments] = useState([]);
  const [visitForm, setVisitForm] = useState(emptyVisitForm);
  const [medicines, setMedicines] = useState([{ ...emptyMed }]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchAll = async () => {
    try {
      setLoading(true);
      const [patientData, historyData, appointmentsData] = await Promise.all([
        apiGet(`/patients/${id}`),
        apiGet(`/patients/${id}/history`),
        apiGet('/appointments')
      ]);
      setPatient(patientData);
      setHistory(historyData);
      setScheduledAppointments(
        appointmentsData.filter((a) => String(a.patient_id) === String(id) && a.status === 'scheduled')
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleVisitChange = (e) => setVisitForm({ ...visitForm, [e.target.name]: e.target.value });

  const handleMedChange = (index, field, value) => {
    const updated = [...medicines];
    updated[index] = { ...updated[index], [field]: value };
    setMedicines(updated);
  };

  const addMedRow = () => setMedicines([...medicines, { ...emptyMed }]);
  const removeMedRow = (index) => setMedicines(medicines.filter((_, i) => i !== index));

  const handleSubmitVisit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      const prescriptions = medicines.filter((m) => m.medicine_name.trim() !== '');
      await apiPost('/visits', { ...visitForm, prescriptions });
      setSuccess('Visit recorded successfully.');
      setVisitForm(emptyVisitForm);
      setMedicines([{ ...emptyMed }]);
      fetchAll();
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <DashboardLayout><p>Loading patient profile...</p></DashboardLayout>;
  if (!patient) return <DashboardLayout><p>Patient not found.</p></DashboardLayout>;

  return (
    <DashboardLayout>
      <div className="page">
        <h1>{patient.name}</h1>
        {error && <div className="error-box">{error}</div>}
        {success && <div className="badge badge-completed" style={{ marginBottom: 16 }}>{success}</div>}

        <div className="patient-summary">
          <div><span>Gender</span>{patient.gender}</div>
          <div><span>DOB</span>{patient.dob ? patient.dob.slice(0, 10) : '—'}</div>
          <div><span>Blood Group</span>{patient.blood_group || '—'}</div>
          <div><span>Contact</span>{patient.contact || '—'}</div>
          <div><span>Email</span>{patient.email}</div>
        </div>

        {scheduledAppointments.length > 0 && (
          <>
            <h1 style={{ fontSize: 18 }}>Record a Visit</h1>
            <form className="entity-form" onSubmit={handleSubmitVisit} style={{ flexDirection: 'column', alignItems: 'stretch' }}>
              <select name="appointment_id" value={visitForm.appointment_id} onChange={handleVisitChange} required>
                <option value="">Select scheduled appointment</option>
                {scheduledAppointments.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.appointment_date} at {a.appointment_time}
                  </option>
                ))}
              </select>
              <input name="diagnosis" placeholder="Diagnosis" value={visitForm.diagnosis} onChange={handleVisitChange} required />
              <textarea name="notes" placeholder="Notes" value={visitForm.notes} onChange={handleVisitChange} rows={3} />

              <div>
                <strong style={{ fontSize: 13 }}>Prescriptions</strong>
                {medicines.map((med, i) => (
                  <div key={i} style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                    <input placeholder="Medicine name" value={med.medicine_name} onChange={(e) => handleMedChange(i, 'medicine_name', e.target.value)} />
                    <input placeholder="Dosage" value={med.dosage} onChange={(e) => handleMedChange(i, 'dosage', e.target.value)} />
                    <input placeholder="Duration" value={med.duration} onChange={(e) => handleMedChange(i, 'duration', e.target.value)} />
                    {medicines.length > 1 && (
                      <button type="button" className="danger" onClick={() => removeMedRow(i)}>Remove</button>
                    )}
                  </div>
                ))}
                <button type="button" className="secondary" onClick={addMedRow} style={{ marginTop: 8 }}>+ Add Medicine</button>
              </div>

              <div className="form-actions">
                <button type="submit">Save Visit</button>
              </div>
            </form>
          </>
        )}

        <h1 style={{ fontSize: 18 }}>Visit History</h1>
        {history.length === 0 && <p className="empty-state">No past visits recorded.</p>}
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
