import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import HospitalDigitalTwin from './components/HospitalDigitalTwin';
import RealisticHospitalTwin from './components/RealisticHospitalTwin';
import PatientDashboard from './components/PatientDashboard';
import DoctorAvailability from './components/DoctorAvailability';
import AIDashboard from './components/AIDashboard';
import Navigation from './components/Navigation';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 text-white p-4">
  <Navigation />
  <div className="app-debug-banner">Debug: Tailwind temporarily disabled — basic styles applied.</div>
  <main className="container">
          <Routes>
            <Route path="/" element={<RealisticHospitalTwin />} />
            <Route path="/digital-twin" element={<HospitalDigitalTwin />} />
            <Route path="/patients" element={<PatientDashboard />} />
            <Route path="/doctors" element={<DoctorAvailability />} />
            <Route path="/ai" element={<AIDashboard />} />
          </Routes>
        </main>
        <Toaster 
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#1e293b',
              color: '#f1f5f9',
              border: '1px solid #3b82f6',
            },
          }}
        />
      </div>
    </Router>
  );
}

export default App;
