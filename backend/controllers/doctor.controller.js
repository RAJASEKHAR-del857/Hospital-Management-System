import bcrypt from 'bcryptjs';
import { db } from '../config/db.js';

const DOCTOR_SELECT = `
  SELECT d.id, d.specialization, d.contact, d.department_id,
         u.name, u.email, dep.name AS department_name
  FROM doctors d
  JOIN users u ON d.user_id = u.id
  LEFT JOIN departments dep ON d.department_id = dep.id
`;

// @route  GET /api/doctors  (optionally ?department_id=)
export const getDoctors = async (req, res, next) => {
  try {
    const { department_id } = req.query;
    const params = [];
    let query = DOCTOR_SELECT;

    if (department_id) {
      query += ' WHERE d.department_id = ?';
      params.push(department_id);
    }
    query += ' ORDER BY u.name';

    const [rows] = await db.query(query, params);
    res.json(rows);
  } catch (err) {
    next(err);
  }
};

// @route  GET /api/doctors/:id
export const getDoctorById = async (req, res, next) => {
  try {
    const [rows] = await db.query(`${DOCTOR_SELECT} WHERE d.id = ?`, [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: 'Doctor not found.' });
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
};

// @route  POST /api/doctors  (admin only) — creates the linked user + doctor row
export const createDoctor = async (req, res, next) => {
  const connection = await db.getConnection();
  try {
    const { name, email, password, specialization, department_id, contact } = req.body;

    if (!name || !email || !password || !specialization) {
      return res.status(400).json({ message: 'Name, email, password and specialization are required.' });
    }

    await connection.beginTransaction();

    const [existing] = await connection.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length > 0) {
      await connection.rollback();
      return res.status(409).json({ message: 'An account with that email already exists.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const [userResult] = await connection.query(
      'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
      [name, email, hashedPassword, 'doctor']
    );

    const [doctorResult] = await connection.query(
      'INSERT INTO doctors (user_id, specialization, department_id, contact) VALUES (?, ?, ?, ?)',
      [userResult.insertId, specialization, department_id || null, contact || null]
    );

    await connection.commit();
    res.status(201).json({ id: doctorResult.insertId, name, email, specialization, department_id, contact });
  } catch (err) {
    await connection.rollback();
    next(err);
  } finally {
    connection.release();
  }
};

// @route  DELETE /api/doctors/:id  (admin only) — cascades to user row too
export const deleteDoctor = async (req, res, next) => {
  try {
    const [[doctor]] = await db.query('SELECT user_id FROM doctors WHERE id = ?', [req.params.id]);
    if (!doctor) return res.status(404).json({ message: 'Doctor not found.' });

    await db.query('DELETE FROM users WHERE id = ?', [doctor.user_id]); // cascades to doctors row
    res.json({ message: 'Doctor deleted successfully.' });
  } catch (err) {
    next(err);
  }
};
