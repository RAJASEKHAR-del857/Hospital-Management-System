import mysql from 'mysql2';
import dotenv from 'dotenv';

dotenv.config();

// Create a connection pool (reused across requests, better than a single connection)
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'hospital_db',
  port: process.env.DB_PORT || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Promise wrapper so every query site can use async/await
export const db = pool.promise();
