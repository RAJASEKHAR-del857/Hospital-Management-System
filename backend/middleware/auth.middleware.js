import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config();

// Verifies the JWT sent in the Authorization header: "Bearer <token>"
export const verifyToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Access denied. No token provided.' });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(403).json({ message: 'Invalid or expired token.' });
    }
    req.user = decoded; // { id, name, email, role, doctorId?/patientId? }
    next();
  });
};
