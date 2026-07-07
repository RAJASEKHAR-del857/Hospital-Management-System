import { db } from '../config/db.js';

// @route  POST /api/visits  (doctor only)
// @desc   Creates the visit record for a completed appointment, plus any
//         prescriptions given, in one request. Also marks the appointment
//         completed so it drops off the doctor's "upcoming" list.
export const createVisit = async (req, res, next) => {
  const connection = await db.getConnection();
  try {
    const { appointment_id, diagnosis, notes, prescriptions = [] } = req.body;

    if (!appointment_id) {
      return res.status(400).json({ message: 'appointment_id is required.' });
    }

    await connection.beginTransaction();

    const [visitResult] = await connection.query(
      'INSERT INTO visits (appointment_id, diagnosis, notes) VALUES (?, ?, ?)',
      [appointment_id, diagnosis || null, notes || null]
    );

    const visitId = visitResult.insertId;

    for (const med of prescriptions) {
      await connection.query(
        'INSERT INTO prescriptions (visit_id, medicine_name, dosage, duration) VALUES (?, ?, ?, ?)',
        [visitId, med.medicine_name, med.dosage || null, med.duration || null]
      );
    }

    await connection.query(
      `UPDATE appointments SET status = 'completed' WHERE id = ?`,
      [appointment_id]
    );

    await connection.commit();
    res.status(201).json({ id: visitId, message: 'Visit recorded successfully.' });
  } catch (err) {
    await connection.rollback();
    next(err);
  } finally {
    connection.release();
  }
};

// @route  GET /api/visits/:id
export const getVisitById = async (req, res, next) => {
  try {
    const [[visit]] = await db.query('SELECT * FROM visits WHERE id = ?', [req.params.id]);
    if (!visit) return res.status(404).json({ message: 'Visit not found.' });

    const [prescriptions] = await db.query('SELECT * FROM prescriptions WHERE visit_id = ?', [req.params.id]);
    res.json({ ...visit, prescriptions });
  } catch (err) {
    next(err);
  }
};
