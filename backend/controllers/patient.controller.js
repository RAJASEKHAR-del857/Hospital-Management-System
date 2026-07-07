import bcrypt from 'bcryptjs';
import { db } from '../config/db.js';

const PATIENT_SELECT = `
  SELECT p.id, p.dob, p.gender, p.contact, p.blood_group, p.address,
         u.name, u.email
  FROM patients p
  JOIN users u ON p.user_id = u.id
`;

// @route  GET /api/patients  (admin/receptionist/doctor — read access, ?search=name)
export const getPatients = async (req, res, next) => {
  try {
    const { search } = req.query;
    const params = [];
    let query = PATIENT_SELECT;

    if (search) {
      query += ' WHERE u.name LIKE ?';
      params.push(`%${search}%`);
    }
    query += ' ORDER BY u.name';

    const [rows] = await db.query(query, params);
    res.json(rows);
  } catch (err) {
    next(err);
  }
};

// Resolves the ":id" route param -- patients pass the literal string "me" to
// mean "look up my own patient row from my JWT", since a patient doesn't
// know their own internal patients.id. Staff pass a real numeric id.
const resolvePatientId = async (req) => {
  if (req.params.id === 'me') {
    const [[row]] = await db.query('SELECT id FROM patients WHERE user_id = ?', [req.user.id]);
    return row?.id || null;
  }
  return req.params.id;
};

// @route  GET /api/patients/:id  (:id can be "me" for a patient)
export const getPatientById = async (req, res, next) => {
  try {
    const patientId = await resolvePatientId(req);
    if (!patientId) return res.status(404).json({ message: 'Patient not found.' });

    const [rows] = await db.query(`${PATIENT_SELECT} WHERE p.id = ?`, [patientId]);
    if (rows.length === 0) return res.status(404).json({ message: 'Patient not found.' });
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
};

// @route  GET /api/patients/:id/history  (:id can be "me" for a patient)
// @desc   The EHR view — every visit for this patient, with prescriptions nested.
export const getPatientHistory = async (req, res, next) => {
  try {
    const patientId = await resolvePatientId(req);
    if (!patientId) return res.json([]);

    const [visits] = await db.query(
      `SELECT v.id AS visit_id, v.diagnosis, v.notes, v.created_at,
              a.appointment_date, a.appointment_time,
              du.name AS doctor_name, d.specialization
       FROM visits v
       JOIN appointments a ON v.appointment_id = a.id
       JOIN doctors d ON a.doctor_id = d.id
       JOIN users du ON d.user_id = du.id
       WHERE a.patient_id = ?
       ORDER BY a.appointment_date DESC, a.appointment_time DESC`,
      [patientId]
    );

    if (visits.length === 0) return res.json([]);

    const visitIds = visits.map((v) => v.visit_id);
    const [prescriptions] = await db.query(
      `SELECT * FROM prescriptions WHERE visit_id IN (?)`,
      [visitIds]
    );

    const historyWithPrescriptions = visits.map((visit) => ({
      ...visit,
      prescriptions: prescriptions.filter((p) => p.visit_id === visit.visit_id)
    }));

    res.json(historyWithPrescriptions);
  } catch (err) {
    next(err);
  }
};

// @route  POST /api/patients  (receptionist registers a walk-in patient)
export const createPatient = async (req, res, next) => {
  const connection = await db.getConnection();
  try {
    const { name, email, password, dob, gender, contact, blood_group, address } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email and password are required.' });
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
      [name, email, hashedPassword, 'patient']
    );

    const [patientResult] = await connection.query(
      'INSERT INTO patients (user_id, dob, gender, contact, blood_group, address) VALUES (?, ?, ?, ?, ?, ?)',
      [userResult.insertId, dob || null, gender || 'Other', contact || null, blood_group || null, address || null]
    );

    await connection.commit();
    res.status(201).json({ id: patientResult.insertId, name, email, dob, gender, contact, blood_group, address });
  } catch (err) {
    await connection.rollback();
    next(err);
  } finally {
    connection.release();
  }
};
