import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import {Toaster} from "react-hot-toast"
import ProtectedRoute from './components/protectedRoute.jsx';
import PublicRoute from './components/publicRoute.jsx';
import Landing from './pages/Auth/landing.jsx';
import DriverRegister from './pages/Auth/registerDriver.jsx';
import CompanyRegister from './pages/Auth/registerCompany.jsx';
import Login from './pages/Auth/login.jsx';
import ThemeToggle from './components/themeToggle.jsx';
import CompanyDashboard from './pages/Company/companyDashboard.jsx';
import DriverDashboard from './pages/Driver/driverDashboard.jsx';

function App() {
  return (
       <Router>
        <Toaster 
        position="top-center" 
        toastOptions={{
          style: {
            background: 'var(--bg-card)',
            color: 'var(--text-main)',
            border: '1px solid var(--border-color)',
            backdropFilter: 'blur(16px)',
            borderRadius: '12px',
          },
          success: {
            iconTheme: { primary: '#10B981', secondary: '#fff' },
          },
          error: {
            iconTheme: { primary: '#EF4444', secondary: '#fff' },
          }
        }} 
      />
      <ThemeToggle/>
      <Routes>
        
        {/* पब्लिक राउट */}
       <Route path="/" element={<PublicRoute>
              <Landing />
            </PublicRoute>} />
  <Route path="/login" element={<PublicRoute>
              <Login />
            </PublicRoute>} />
  
  {/* 🎯 दो अलग-अलग रजिस्ट्रेशन रूट्स */}
  <Route path="/register/driver" element={<PublicRoute>
              <DriverRegister />
            </PublicRoute>} />
  <Route path="/register/company" element={<PublicRoute>
              <CompanyRegister />
            </PublicRoute>} />

        {/* सुरक्षित ड्राइवर राउट्स */}
        <Route 
          path="/driver-dashboard" 
          element={
            <ProtectedRoute allowedRole="driver">
              <DriverDashboard />
            </ProtectedRoute>
          } 
        />

        {/* सुरक्षित कंपनी राउट्स */}
        <Route 
          path="/company-dashboard" 
          element={
            <ProtectedRoute allowedRole="company">
              <CompanyDashboard />
            </ProtectedRoute>
          } 
        />

        {/* डिफ़ॉल्ट रूप से लॉगिन पर भेजें */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
      </Router>
 
  );
}

export default App;
