import { Routes, Route, Navigate } from 'react-router-dom';

import PublicLayout from './components/PublicLayout.jsx';

import Home from './pages/Home.jsx';
import About from './pages/About.jsx';
import BloodCamps from './pages/BloodCamps.jsx';
import DonationCenters from './pages/DonationCenters.jsx';
import FindDonor from './pages/FindDonor.jsx';
import Contact from './pages/Contact.jsx';

import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';

import DonorDashboard from './pages/dashboards/DonorDashboard.jsx';
import HospitalDashboard from './pages/dashboards/HospitalDashboard.jsx';
import AdminDashboard from './pages/dashboards/AdminDashboard.jsx';
import StaffDashboard from './pages/dashboards/StaffDashboard.jsx';

import ProtectedRoute from './components/ProtectedRoute.jsx';
import ChatBot from './components/ChatBot.jsx';

export default function App() {
  return (
    <>
      <Routes>

        {/* ================= PUBLIC PAGES ================= */}

        <Route element={<PublicLayout />}>

          <Route path="/" element={<Home />} />

          <Route path="/about" element={<About />} />

          <Route path="/blood-camps" element={<BloodCamps />} />

          <Route
            path="/donation-centers"
            element={<DonationCenters />}
          />

          <Route
            path="/find-donor"
            element={<FindDonor />}
          />

          <Route path="/contact" element={<Contact />} />

        </Route>


        {/* ================= AUTH PAGES ================= */}

        <Route
          path="/login"
          element={<Login />}
        />

        <Route
          path="/register"
          element={<Register />}
        />


        {/* ================= DONOR DASHBOARD ================= */}

        <Route
          path="/donor-dashboard"
          element={
            <ProtectedRoute role="donor">
              <DonorDashboard />
            </ProtectedRoute>
          }
        />


        {/* ================= HOSPITAL DASHBOARD ================= */}

        <Route
          path="/hospital-dashboard"
          element={
            <ProtectedRoute role="hospital">
              <HospitalDashboard />
            </ProtectedRoute>
          }
        />


        {/* ================= ADMIN DASHBOARD ================= */}

        <Route
          path="/admin-dashboard"
          element={
            <ProtectedRoute role="admin">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />


        {/* ================= STAFF DASHBOARD ================= */}

        <Route
          path="/staff-dashboard"
          element={
            <ProtectedRoute role="staff">
              <StaffDashboard />
            </ProtectedRoute>
          }
        />


        {/* ================= INVALID URL ================= */}

        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />

      </Routes>

      {/* ================= LIFEFLOW CHATBOT ================= */}

      <ChatBot />

    </>
  );
}