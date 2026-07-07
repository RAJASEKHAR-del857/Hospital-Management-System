-- =========================================================
-- Hospital Management System - Database Schema
-- Roles: admin, doctor, receptionist, patient
-- =========================================================

CREATE DATABASE IF NOT EXISTS hospital_db;
USE hospital_db;

-- ---------------------------------------------------------
-- Drop tables in dependency order (safe re-run during dev)
-- ---------------------------------------------------------
DROP TABLE IF EXISTS invoices;
DROP TABLE IF EXISTS prescriptions;
DROP TABLE IF EXISTS visits;
DROP TABLE IF EXISTS appointments;
DROP TABLE IF EXISTS availability;
DROP TABLE IF EXISTS doctors;
DROP TABLE IF EXISTS patients;
DROP TABLE IF EXISTS departments;
DROP TABLE IF EXISTS users;

-- ---------------------------------------------------------
-- users: auth + role. patients/doctors extend this 1:1.
-- ---------------------------------------------------------
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,       -- bcrypt hash
  role ENUM('admin', 'doctor', 'receptionist', 'patient') NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ---------------------------------------------------------
-- departments
-- ---------------------------------------------------------
CREATE TABLE departments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE
);

-- ---------------------------------------------------------
-- doctors: 1:1 extension of users
-- ---------------------------------------------------------
CREATE TABLE doctors (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL UNIQUE,
  specialization VARCHAR(100) NOT NULL,
  department_id INT,
  contact VARCHAR(20),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE SET NULL
);

-- ---------------------------------------------------------
-- patients: 1:1 extension of users
-- ---------------------------------------------------------
CREATE TABLE patients (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL UNIQUE,
  dob DATE,
  gender ENUM('Male', 'Female', 'Other') NOT NULL DEFAULT 'Other',
  contact VARCHAR(20),
  blood_group VARCHAR(5),
  address VARCHAR(255),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ---------------------------------------------------------
-- availability: doctor's weekly recurring slots
-- ---------------------------------------------------------
CREATE TABLE availability (
  id INT AUTO_INCREMENT PRIMARY KEY,
  doctor_id INT NOT NULL,
  day_of_week ENUM('Mon','Tue','Wed','Thu','Fri','Sat','Sun') NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE
);

-- ---------------------------------------------------------
-- appointments: the join point. Unique constraint is the
-- conflict-safe booking mechanism -- DB rejects a double
-- booking for the same doctor/date/time even under a race.
-- ---------------------------------------------------------
CREATE TABLE appointments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  patient_id INT NOT NULL,
  doctor_id INT NOT NULL,
  appointment_date DATE NOT NULL,
  appointment_time TIME NOT NULL,
  status ENUM('scheduled', 'completed', 'cancelled') DEFAULT 'scheduled',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
  FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE,
  UNIQUE KEY unique_doctor_slot (doctor_id, appointment_date, appointment_time)
);

-- ---------------------------------------------------------
-- visits: 1:1 with a completed appointment
-- ---------------------------------------------------------
CREATE TABLE visits (
  id INT AUTO_INCREMENT PRIMARY KEY,
  appointment_id INT NOT NULL UNIQUE,
  diagnosis VARCHAR(255),
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (appointment_id) REFERENCES appointments(id) ON DELETE CASCADE
);

-- ---------------------------------------------------------
-- prescriptions: many per visit
-- ---------------------------------------------------------
CREATE TABLE prescriptions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  visit_id INT NOT NULL,
  medicine_name VARCHAR(150) NOT NULL,
  dosage VARCHAR(100),
  duration VARCHAR(100),
  FOREIGN KEY (visit_id) REFERENCES visits(id) ON DELETE CASCADE
);

-- ---------------------------------------------------------
-- invoices: 1:1 with a visit, computed total
-- ---------------------------------------------------------
CREATE TABLE invoices (
  id INT AUTO_INCREMENT PRIMARY KEY,
  visit_id INT NOT NULL UNIQUE,
  consultation_fee DECIMAL(10,2) NOT NULL DEFAULT 500.00,
  total_amount DECIMAL(10,2) NOT NULL,
  status ENUM('paid', 'pending') DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (visit_id) REFERENCES visits(id) ON DELETE CASCADE
);

-- =========================================================
-- Seed data — one demo account per role, password: password123
-- =========================================================

INSERT INTO users (name, email, password, role) VALUES
('Admin User',        'admin@hms.com',      '$2b$10$23BnbPDJm68I9Yb3NDvjhe4wgAIGUfh5KTFHqDeCk1ZMj/QWx/leq', 'admin'),
('Dr. Sarah Johnson', 'doctor@hms.com',     '$2b$10$23BnbPDJm68I9Yb3NDvjhe4wgAIGUfh5KTFHqDeCk1ZMj/QWx/leq', 'doctor'),
('Dr. Raj Mehta',     'doctor2@hms.com',    '$2b$10$23BnbPDJm68I9Yb3NDvjhe4wgAIGUfh5KTFHqDeCk1ZMj/QWx/leq', 'doctor'),
('Reception Desk',    'reception@hms.com',  '$2b$10$23BnbPDJm68I9Yb3NDvjhe4wgAIGUfh5KTFHqDeCk1ZMj/QWx/leq', 'receptionist'),
('John Patient',      'patient@hms.com',    '$2b$10$23BnbPDJm68I9Yb3NDvjhe4wgAIGUfh5KTFHqDeCk1ZMj/QWx/leq', 'patient'),
('Priya Sharma',      'patient2@hms.com',   '$2b$10$23BnbPDJm68I9Yb3NDvjhe4wgAIGUfh5KTFHqDeCk1ZMj/QWx/leq', 'patient');

INSERT INTO departments (name) VALUES
('Cardiology'), ('Orthopedics'), ('Pediatrics');

INSERT INTO doctors (user_id, specialization, department_id, contact) VALUES
((SELECT id FROM users WHERE email = 'doctor@hms.com'),  'Cardiology',   1, '9876543210'),
((SELECT id FROM users WHERE email = 'doctor2@hms.com'), 'Orthopedics',  2, '9876543211');

INSERT INTO patients (user_id, dob, gender, contact, blood_group, address) VALUES
((SELECT id FROM users WHERE email = 'patient@hms.com'),  '1995-04-12', 'Male',   '9998887770', 'O+', '12 Green Street'),
((SELECT id FROM users WHERE email = 'patient2@hms.com'), '1998-08-23', 'Female', '9998887771', 'B+', '45 Lake View');

INSERT INTO availability (doctor_id, day_of_week, start_time, end_time) VALUES
(1, 'Mon', '10:00:00', '13:00:00'),
(1, 'Wed', '10:00:00', '13:00:00'),
(1, 'Fri', '10:00:00', '13:00:00'),
(2, 'Tue', '14:00:00', '17:00:00'),
(2, 'Thu', '14:00:00', '17:00:00');

INSERT INTO appointments (patient_id, doctor_id, appointment_date, appointment_time, status) VALUES
(1, 1, '2026-07-10', '10:00:00', 'scheduled'),
(2, 2, '2026-07-09', '14:00:00', 'completed');

INSERT INTO visits (appointment_id, diagnosis, notes) VALUES
(2, 'Knee sprain', 'Mild swelling, prescribed rest and anti-inflammatory.');

INSERT INTO prescriptions (visit_id, medicine_name, dosage, duration) VALUES
(1, 'Ibuprofen', '400mg twice daily', '5 days');

INSERT INTO invoices (visit_id, consultation_fee, total_amount, status) VALUES
(1, 500.00, 650.00, 'pending');
