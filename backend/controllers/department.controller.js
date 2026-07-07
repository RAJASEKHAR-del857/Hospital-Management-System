import { db } from '../config/db.js';

// @route  GET /api/departments
export const getDepartments = async (req, res, next) => {
  try {
    const [rows] = await db.query('SELECT * FROM departments ORDER BY name');
    res.json(rows);
  } catch (err) {
    next(err);
  }
};

// @route  POST /api/departments  (admin only)
export const createDepartment = async (req, res, next) => {
  try {
    const { name } = req.body;
    if (!name) return res.status(400).json({ message: 'Department name is required.' });

    const [result] = await db.query('INSERT INTO departments (name) VALUES (?)', [name]);
    res.status(201).json({ id: result.insertId, name });
  } catch (err) {
    next(err);
  }
};

// @route  DELETE /api/departments/:id  (admin only)
export const deleteDepartment = async (req, res, next) => {
  try {
    const [result] = await db.query('DELETE FROM departments WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Department not found.' });
    res.json({ message: 'Department deleted successfully.' });
  } catch (err) {
    next(err);
  }
};
