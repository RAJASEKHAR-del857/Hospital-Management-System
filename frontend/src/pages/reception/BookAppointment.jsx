import { useEffect, useReducer, useState } from 'react';
import { DashboardLayout } from '../../layouts/DashboardLayout.jsx';
import { apiGet, apiPost } from '../../api/client.js';

const initialState = { step: 1, patientId: '', doctorId: '', date: '', slot: '' };

const bookingReducer = (state, action) => {
  switch (action.type) {
    case 'SET_PATIENT':
      return { ...state, patientId: action.payload, step: 2 };
    case 'SET_DOCTOR':
      return { ...state, doctorId: action.payload, step: 3 };
    case 'SET_DATE':
      return { ...state, date: action.payload, slot: '' };
    case 'SET_SLOT':
      return { ...state, slot: action.payload, step: 4 };
    case 'BACK':
      return { ...state, step: Math.max(1, state.step - 1) };
    case 'RESET':
      return initialState;
    default:
      return state;
  }
};

export const BookAppointment = () => {
  const [state, dispatch] = useReducer(bookingReducer, initialState);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [slots, setSlots] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    Promise.all([apiGet('/patients'), apiGet('/doctors')])
      .then(([p, d]) => {
        setPatients(p);
        setDoctors(d);
      })
      .catch((err) => setError(err.message));
  }, []);

  useEffect(() => {
    if (state.doctorId && state.date) {
      apiGet(`/appointments/available-slots?doctorId=${state.doctorId}&date=${state.date}`)
        .then(setSlots)
        .catch((err) => setError(err.message));
    }
  }, [state.doctorId, state.date]);

  const selectedPatient = patients.find((p) => String(p.id) === String(state.patientId));
  const selectedDoctor = doctors.find((d) => String(d.id) === String(state.doctorId));

  const handleConfirm = async () => {
    setError('');
    try {
      await apiPost('/appointments', {
        patient_id: state.patientId,
        doctor_id: state.doctorId,
        appointment_date: state.date,
        appointment_time: state.slot
      });
      setSuccess('Appointment booked successfully.');
      dispatch({ type: 'RESET' });
    } catch (err) {
      setError(err.message); // e.g. "slot was just booked by someone else"
    }
  };

  return (
    <DashboardLayout>
      <div className="page">
        <h1>Book Appointment</h1>
        {error && <div className="error-box">{error}</div>}
        {success && <div className="badge badge-completed" style={{ marginBottom: 16 }}>{success}</div>}

        <div className="booking-steps">
          <span className={`booking-step ${state.step === 1 ? 'active' : ''}`}>1. Patient</span>
          <span className={`booking-step ${state.step === 2 ? 'active' : ''}`}>2. Doctor</span>
          <span className={`booking-step ${state.step === 3 ? 'active' : ''}`}>3. Date & Time</span>
          <span className={`booking-step ${state.step === 4 ? 'active' : ''}`}>4. Confirm</span>
        </div>

        {state.step === 1 && (
          <div className="entity-form" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
            <select onChange={(e) => dispatch({ type: 'SET_PATIENT', payload: e.target.value })} defaultValue="">
              <option value="" disabled>Select a patient</option>
              {patients.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.email})</option>)}
            </select>
          </div>
        )}

        {state.step === 2 && (
          <div className="entity-form" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
            <select onChange={(e) => dispatch({ type: 'SET_DOCTOR', payload: e.target.value })} defaultValue="">
              <option value="" disabled>Select a doctor</option>
              {doctors.map((d) => <option key={d.id} value={d.id}>{d.name} — {d.specialization}</option>)}
            </select>
            <button className="secondary" onClick={() => dispatch({ type: 'BACK' })}>Back</button>
          </div>
        )}

        {state.step === 3 && (
          <div className="entity-form" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
            <input type="date" value={state.date} onChange={(e) => dispatch({ type: 'SET_DATE', payload: e.target.value })} />
            {state.date && (
              <div className="slot-grid">
                {slots.length === 0 && <p className="empty-state">No open slots on this date.</p>}
                {slots.map((s) => (
                  <button
                    key={s}
                    type="button"
                    className={`slot-btn ${state.slot === s ? 'selected' : ''}`}
                    onClick={() => dispatch({ type: 'SET_SLOT', payload: s })}
                  >
                    {s.slice(0, 5)}
                  </button>
                ))}
              </div>
            )}
            <button className="secondary" onClick={() => dispatch({ type: 'BACK' })}>Back</button>
          </div>
        )}

        {state.step === 4 && (
          <div className="entity-form" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
            <p><strong>Patient:</strong> {selectedPatient?.name}</p>
            <p><strong>Doctor:</strong> {selectedDoctor?.name} ({selectedDoctor?.specialization})</p>
            <p><strong>Date:</strong> {state.date} at {state.slot?.slice(0, 5)}</p>
            <div className="form-actions">
              <button onClick={handleConfirm}>Confirm Booking</button>
              <button className="secondary" onClick={() => dispatch({ type: 'BACK' })}>Back</button>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};
