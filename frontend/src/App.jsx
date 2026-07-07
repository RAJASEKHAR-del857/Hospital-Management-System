import { Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute } from './components/ProtectedRoute.jsx';

import { Landing } from './pages/common/Landing.jsx';
import { Unauthorized } from './pages/common/Unauthorized.jsx';
import { Login } from './pages/auth/Login.jsx';
import { Register } from './pages/auth/Register.jsx';

import { AdminDashboard } from './pages/admin/AdminDashboard.jsx';
import { Doctors } from './pages/admin/Doctors.jsx';
import { Departments } from './pages/admin/Departments.jsx';
import { Patients as AdminPatients } from './pages/admin/Patients.jsx';

import { DoctorDashboard } from './pages/doctor/DoctorDashboard.jsx';
import { Appointments as DoctorAppointments } from './pages/doctor/Appointments.jsx';
import { PatientProfile } from './pages/doctor/PatientProfile.jsx';
import { Availability } from './pages/doctor/Availability.jsx';

import { ReceptionDashboard } from './pages/reception/ReceptionDashboard.jsx';
import { Patients as ReceptionPatients } from './pages/reception/Patients.jsx';
import { BookAppointment as ReceptionBookAppointment } from './pages/reception/BookAppointment.jsx';
import { Billing } from './pages/reception/Billing.jsx';

import { PatientDashboard } from './pages/patient/PatientDashboard.jsx';
import { BookAppointment as PatientBookAppointment } from './pages/patient/BookAppointment.jsx';
import { History } from './pages/patient/History.jsx';
import { Invoices } from './pages/patient/Invoices.jsx';

export const App = () => (
  <Routes>
    <Route path="/" element={<Landing />} />
    <Route path="/login" element={<Login />} />
    <Route path="/register" element={<Register />} />
    <Route path="/unauthorized" element={<Unauthorized />} />

    {/* Admin */}
    <Route path="/admin/dashboard" element={<ProtectedRoute allowedRoles={['admin']}><AdminDashboard /></ProtectedRoute>} />
    <Route path="/admin/doctors" element={<ProtectedRoute allowedRoles={['admin']}><Doctors /></ProtectedRoute>} />
    <Route path="/admin/departments" element={<ProtectedRoute allowedRoles={['admin']}><Departments /></ProtectedRoute>} />
    <Route path="/admin/patients" element={<ProtectedRoute allowedRoles={['admin']}><AdminPatients /></ProtectedRoute>} />

    {/* Doctor */}
    <Route path="/doctor/dashboard" element={<ProtectedRoute allowedRoles={['doctor']}><DoctorDashboard /></ProtectedRoute>} />
    <Route path="/doctor/appointments" element={<ProtectedRoute allowedRoles={['doctor']}><DoctorAppointments /></ProtectedRoute>} />
    <Route path="/doctor/patients/:id" element={<ProtectedRoute allowedRoles={['doctor']}><PatientProfile /></ProtectedRoute>} />
    <Route path="/doctor/availability" element={<ProtectedRoute allowedRoles={['doctor']}><Availability /></ProtectedRoute>} />

    {/* Receptionist */}
    <Route path="/reception/dashboard" element={<ProtectedRoute allowedRoles={['receptionist']}><ReceptionDashboard /></ProtectedRoute>} />
    <Route path="/reception/patients" element={<ProtectedRoute allowedRoles={['receptionist']}><ReceptionPatients /></ProtectedRoute>} />
    <Route path="/reception/appointments" element={<ProtectedRoute allowedRoles={['receptionist']}><ReceptionBookAppointment /></ProtectedRoute>} />
    <Route path="/reception/billing" element={<ProtectedRoute allowedRoles={['receptionist']}><Billing /></ProtectedRoute>} />

    {/* Patient */}
    <Route path="/patient/dashboard" element={<ProtectedRoute allowedRoles={['patient']}><PatientDashboard /></ProtectedRoute>} />
    <Route path="/patient/book" element={<ProtectedRoute allowedRoles={['patient']}><PatientBookAppointment /></ProtectedRoute>} />
    <Route path="/patient/history" element={<ProtectedRoute allowedRoles={['patient']}><History /></ProtectedRoute>} />
    <Route path="/patient/invoices" element={<ProtectedRoute allowedRoles={['patient']}><Invoices /></ProtectedRoute>} />

    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
);
