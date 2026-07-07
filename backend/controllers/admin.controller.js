import { db } from '../config/db.js';

// @route  GET /api/admin/stats
export const getStats = async (req, res, next) => {
  try {
    const [[{ count: doctorCount }]] = await db.query('SELECT COUNT(*) AS count FROM doctors');
    const [[{ count: patientCount }]] = await db.query('SELECT COUNT(*) AS count FROM patients');
    const [[{ count: appointmentCount }]] = await db.query(
      `SELECT COUNT(*) AS count FROM appointments WHERE appointment_date = CURDATE()`
    );
    const [[{ count: pendingInvoices }]] = await db.query(
      `SELECT COUNT(*) AS count FROM invoices WHERE status = 'pending'`
    );

    res.json({
      doctors: doctorCount,
      patients: patientCount,
      todayAppointments: appointmentCount,
      pendingInvoices
    });
  } catch (err) {
    next(err);
  }
};
