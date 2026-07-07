import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { db } from '../config/db.js';

const signToken = (user) =>
  jwt.sign(
    { id: user.id, name: user.name, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
  );

// @route  POST /api/auth/login
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
    if (rows.length === 0) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const user = rows[0];
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const token = signToken(user);

    res.json({
      message: 'Login successful',
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role }
    });
  } catch (err) {
    next(err);
  }
};

// @route  POST /api/auth/register
// @desc   Self-registration for patients only. Admin creates doctor/receptionist
//         accounts via the admin routes instead.
export const register = async (req, res, next) => {
  try {
    const { name, email, password, dob, gender, contact, blood_group, address } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email and password are required.' });
    }

    const [existing] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length > 0) {
      return res.status(409).json({ message: 'An account with that email already exists.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const [userResult] = await db.query(
      'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
      [name, email, hashedPassword, 'patient']
    );

    await db.query(
      'INSERT INTO patients (user_id, dob, gender, contact, blood_group, address) VALUES (?, ?, ?, ?, ?, ?)',
      [userResult.insertId, dob || null, gender || 'Other', contact || null, blood_group || null, address || null]
    );

    const user = { id: userResult.insertId, name, email, role: 'patient' };
    const token = signToken(user);

    res.status(201).json({ message: 'Account created successfully.', token, user });
  } catch (err) {
    next(err);
  }
};
