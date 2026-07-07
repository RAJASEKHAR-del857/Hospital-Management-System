# Hospital Management System

Role-based hospital management system: **React (Vite, plain CSS, fetch)** frontend + **Node/Express + MySQL** backend.

## Roles
- **Admin** — manages doctors, departments, views all patients
- **Doctor** — views appointments, patient EHR history, records visits/prescriptions, sets availability
- **Receptionist** — registers patients, books appointments, generates billing
- **Patient** — books appointments, views own history and invoices

## Tech Stack
- Frontend: React + React Router + Context API + plain CSS (no framework) + native `fetch` (no axios)
- Backend: Node.js + Express (ES Modules, arrow-function named exports throughout)
- Database: MySQL (raw SQL via `mysql2`, no ORM)
- Auth: JWT + bcrypt

## Setup

### 1. Database
```bash
mysql -u root -p < backend/sql/schema.sql
```
This creates the `hospital_db` database, all 8 tables, and seeds one demo account per role (password for all: `password123`):

| Role | Email |
|---|---|
| Admin | admin@hms.com |
| Doctor | doctor@hms.com |
| Doctor | doctor2@hms.com |
| Receptionist | reception@hms.com |
| Patient | patient@hms.com |
| Patient | patient2@hms.com |

### 2. Backend
```bash
cd backend
cp .env.example .env   # fill in your MySQL password + a JWT secret
npm install
npm run dev             # http://localhost:5000
```

### 3. Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev              # http://localhost:5173
```

## Architecture Notes (interview talking points)

- **Race-condition-safe booking**: `appointments` has a `UNIQUE(doctor_id, appointment_date, appointment_time)` constraint. Two simultaneous booking requests for the same slot can both pass an application-level check, but only one `INSERT` succeeds — the duplicate is caught centrally in `errorHandler` (`ER_DUP_ENTRY`) and returned as a friendly 409.
- **1:1 profile-extension pattern**: `users` holds auth + role; `doctors`/`patients` extend it 1:1 via `user_id`. Mirrors how most real systems separate "who can log in" from "what kind of record they are."
- **RBAC end-to-end**: role lives in the JWT payload, enforced by `verifyToken` + `authorize(...roles)` middleware on the backend, and mirrored by `ProtectedRoute` + role-based sidebar nav on the frontend. Backend enforcement is the real boundary — frontend hiding is just UX.
- **Booking flow as a state machine**: both `BookAppointment` pages (reception/patient) use `useReducer` instead of several `useState`s, since the multi-step flow (doctor → date/slot → confirm) is a natural state machine.
- **Billing tied to actual treatment**: invoice total is computed server-side (`consultation fee + ₹150 × prescriptions`), not manually typed in, so it can't drift from what was actually prescribed.

## Deliberately out of scope (medium build, not heavy)
- Pharmacy/inventory management
- Itemized multi-line invoices (single computed total instead)
- Real-time notifications/websockets
- File uploads (lab reports, etc.)
- Refresh token rotation (single access token with a reasonable expiry)
