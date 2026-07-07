import { db } from '../config/db.js';

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const SELECT_WITH_JOIN = `
  SELECT
    a.id, a.appointment_date, a.appointment_time, a.status, a.created_at,
    p.id AS patient_id, pu.name AS patient_name,
    d.id AS doctor_id, du.name AS doctor_name, d.specialization
  FROM appointments a
  JOIN patients p ON a.patient_id = p.id
  JOIN users pu ON p.user_id = pu.id
  JOIN doctors d ON a.doctor_id = d.id
  JOIN users du ON d.user_id = du.id
`;

// @route  GET /api/appointments
// @desc   Admin/receptionist see all; doctor sees own; patient sees own.
export const getAppointments = async (req, res, next) => {
  try {
    const { role, id: userId } = req.user;
    let query = SELECT_WITH_JOIN;
    const params = [];

    if (role === 'doctor') {
      query += ' WHERE d.user_id = ?';
      params.push(userId);
    } else if (role === 'patient') {
      query += ' WHERE p.user_id = ?';
      params.push(userId);
    }

    query += ' ORDER BY a.appointment_date DESC, a.appointment_time DESC';

    const [rows] = await db.query(query, params);
    res.json(rows);
  } catch (err) {
    next(err);
  }
};

// @route  GET /api/appointments/available-slots?doctorId=&date=YYYY-MM-DD
// @desc   Computes free slots: doctor's recurring availability for that
//         weekday, minus 30-min chunks already booked on that exact date.
export const getAvailableSlots = async (req, res, next) => {
  try {
    const { doctorId, date } = req.query;
    if (!doctorId || !date) {
      return res.status(400).json({ message: 'doctorId and date are required.' });
    }

    const dayOfWeek = DAY_NAMES[new Date(date).getUTCDay()];

    const [availabilityRows] = await db.query(
      'SELECT start_time, end_time FROM availability WHERE doctor_id = ? AND day_of_week = ?',
      [doctorId, dayOfWeek]
    );

    if (availabilityRows.length === 0) {
      return res.json([]);
    }

    const [bookedRows] = await db.query(
      `SELECT appointment_time FROM appointments
       WHERE doctor_id = ? AND appointment_date = ? AND status != 'cancelled'`,
      [doctorId, date]
    );
    const bookedTimes = new Set(bookedRows.map((r) => r.appointment_time));

    // Break each availability window into 30-minute slots
    const slots = [];
    for (const window of availabilityRows) {
      let [h, m] = window.start_time.split(':').map(Number);
      const [endH, endM] = window.end_time.split(':').map(Number);

      while (h < endH || (h === endH && m < endM)) {
        const slot = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:00`;
        if (!bookedTimes.has(slot)) slots.push(slot);

        m += 30;
        if (m >= 60) {
          m -= 60;
          h += 1;
        }
      }
    }

    res.json(slots);
  } catch (err) {
    next(err);
  }
};

// @route  POST /api/appointments
// @desc   Book a slot. Relies on the DB-level UNIQUE(doctor_id, date, time)
//         constraint as the real safety net against race conditions --
//         two simultaneous requests for the same slot can both pass an
//         application-level check, but only one INSERT will succeed here.
//         The duplicate is caught centrally in errorHandler (ER_DUP_ENTRY).
export const createAppointment = async (req, res, next) => {
  try {
    const { patient_id, doctor_id, appointment_date, appointment_time } = req.body;
    let finalPatientId = patient_id;

    // Patients booking for themselves don't send patient_id -- derive it from their token
    if (req.user.role === 'patient') {
      const [[patientRow]] = await db.query('SELECT id FROM patients WHERE user_id = ?', [req.user.id]);
      if (!patientRow) return res.status(404).json({ message: 'Patient profile not found.' });
      finalPatientId = patientRow.id;
    }

    if (!finalPatientId || !doctor_id || !appointment_date || !appointment_time) {
      return res.status(400).json({ message: 'patient_id, doctor_id, date and time are required.' });
    }

    const [result] = await db.query(
      'INSERT INTO appointments (patient_id, doctor_id, appointment_date, appointment_time, status) VALUES (?, ?, ?, ?, ?)',
      [finalPatientId, doctor_id, appointment_date, appointment_time, 'scheduled']
    );

    res.status(201).json({ id: result.insertId, message: 'Appointment booked successfully.' });
  } catch (err) {
    next(err); // ER_DUP_ENTRY (double-booked slot) is handled in errorHandler
  }
};

// @route  PATCH /api/appointments/:id/status  (doctor/receptionist)
export const updateAppointmentStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['scheduled', 'completed', 'cancelled'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status value.' });
    }

    const [result] = await db.query('UPDATE appointments SET status = ? WHERE id = ?', [status, req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Appointment not found.' });

    res.json({ message: 'Appointment status updated.' });
  } catch (err) {
    next(err);
  }
};
