import { db } from '../config/db.js';

// @route  GET /api/doctors/:doctorId/availability
export const getAvailability = async (req, res, next) => {
  try {
    const [rows] = await db.query(
      'SELECT * FROM availability WHERE doctor_id = ? ORDER BY FIELD(day_of_week, "Mon","Tue","Wed","Thu","Fri","Sat","Sun")',
      [req.params.doctorId]
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
};

// @route  POST /api/doctors/:doctorId/availability  (doctor only, own id)
export const addAvailability = async (req, res, next) => {
  try {
    const { day_of_week, start_time, end_time } = req.body;
    const { doctorId } = req.params;

    if (!day_of_week || !start_time || !end_time) {
      return res.status(400).json({ message: 'day_of_week, start_time and end_time are required.' });
    }

    const [result] = await db.query(
      'INSERT INTO availability (doctor_id, day_of_week, start_time, end_time) VALUES (?, ?, ?, ?)',
      [doctorId, day_of_week, start_time, end_time]
    );

    res.status(201).json({ id: result.insertId, doctor_id: Number(doctorId), day_of_week, start_time, end_time });
  } catch (err) {
    next(err);
  }
};

// @route  DELETE /api/availability/:id  (doctor only, own slot)
export const deleteAvailability = async (req, res, next) => {
  try {
    const [result] = await db.query('DELETE FROM availability WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Slot not found.' });
    res.json({ message: 'Availability slot removed.' });
  } catch (err) {
    next(err);
  }
};
