import { db } from '../config/db.js';

const PER_PRESCRIPTION_FEE = 150;
const DEFAULT_CONSULTATION_FEE = 500;

// @route  POST /api/invoices  (receptionist)
// @desc   Auto-computes total = consultation fee + (prescription count * flat fee).
//         Keeps billing tied to what was actually done in the visit, instead
//         of a manually typed-in number.
export const createInvoice = async (req, res, next) => {
  try {
    const { visit_id, consultation_fee } = req.body;
    if (!visit_id) return res.status(400).json({ message: 'visit_id is required.' });

    const fee = consultation_fee || DEFAULT_CONSULTATION_FEE;

    const [[{ prescriptionCount }]] = await db.query(
      'SELECT COUNT(*) AS prescriptionCount FROM prescriptions WHERE visit_id = ?',
      [visit_id]
    );

    const total = Number(fee) + Number(prescriptionCount) * PER_PRESCRIPTION_FEE;

    const [result] = await db.query(
      'INSERT INTO invoices (visit_id, consultation_fee, total_amount, status) VALUES (?, ?, ?, ?)',
      [visit_id, fee, total, 'pending']
    );

    res.status(201).json({ id: result.insertId, visit_id, consultation_fee: fee, total_amount: total, status: 'pending' });
  } catch (err) {
    next(err);
  }
};

// @route  GET /api/invoices?patientId=
export const getInvoices = async (req, res, next) => {
  try {
    const { role, id: userId } = req.user;
    let query = `
      SELECT i.id, i.consultation_fee, i.total_amount, i.status, i.created_at,
             v.diagnosis, a.appointment_date, du.name AS doctor_name, pu.name AS patient_name
      FROM invoices i
      JOIN visits v ON i.visit_id = v.id
      JOIN appointments a ON v.appointment_id = a.id
      JOIN doctors d ON a.doctor_id = d.id
      JOIN users du ON d.user_id = du.id
      JOIN patients p ON a.patient_id = p.id
      JOIN users pu ON p.user_id = pu.id
    `;
    const params = [];

    if (role === 'patient') {
      query += ' WHERE p.user_id = ?';
      params.push(userId);
    }
    query += ' ORDER BY i.created_at DESC';

    const [rows] = await db.query(query, params);
    res.json(rows);
  } catch (err) {
    next(err);
  }
};

// @route  PATCH /api/invoices/:id/status  (receptionist marks paid)
export const updateInvoiceStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['paid', 'pending'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status value.' });
    }

    const [result] = await db.query('UPDATE invoices SET status = ? WHERE id = ?', [status, req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Invoice not found.' });

    res.json({ message: 'Invoice status updated.' });
  } catch (err) {
    next(err);
  }
};
