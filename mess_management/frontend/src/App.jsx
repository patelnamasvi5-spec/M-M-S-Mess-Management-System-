import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './components/Login';
import Register from './components/Register';
import AdminLogin from './components/AdminLogin';
import LandingPage from './components/LandingPage';
import StudentDashboard from './components/StudentDashboard';
import StudentMenu from './components/StudentMenu';
import StudentBills from './components/StudentBills';
import StudentFeedback from './components/StudentFeedback';
import PaymentProcessor from './components/PaymentProcessor';
import StudentProfile from './components/StudentProfile';
import FeeReceipt from './components/FeeReceipt';
import StudentVoting from './components/StudentVoting';
import StudentLeave from './components/StudentLeave';
import AdminDashboard from './components/AdminDashboard';
import AdminMenu from './components/AdminMenu';
import AdminInventory from './components/AdminInventory';
import AdminReports from './components/AdminReports';
import AdminHistory from './components/AdminHistory';
import AdminAttendance from './components/AdminAttendance';
import AdminStudents from './components/AdminStudents';
import StaffDashboard from './components/StaffDashboard';
import ForgotPassword from './components/ForgotPassword';
import ResetPassword from './components/ResetPassword';
import Sidebar from './components/Sidebar';
import { NotificationProvider } from './context/NotificationContext';
import './App.css';

const App = () => {
  const [auth, setAuth] = useState({
    token: localStorage.getItem('token'),
    role: localStorage.getItem('role'),
    username: localStorage.getItem('username')
  });

  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme(prev => prev === 'dark' ? 'light' : 'dark');

  const logout = () => {
    localStorage.clear();
    setAuth({ token: null, role: null, username: null });
  };

  const ProtectedRoute = ({ children, allowedRoles }) => {
    if (!auth.token) return <Navigate to="/login" />;
    if (allowedRoles && !allowedRoles.includes(auth.role)) return <Navigate to="/login" />;
    return (
      <div className="dashboard-layout">
        <Sidebar
          role={auth.role}
          logout={logout}
          theme={theme}
          toggleTheme={toggleTheme}
          isOpen={isMobileMenuOpen}
          setIsOpen={setIsMobileMenuOpen}
        />
        {isMobileMenuOpen && (
          <div
            className="mobile-overlay"
            onClick={() => setIsMobileMenuOpen(false)}
            style={{
              position: 'fixed',
              top: 0, left: 0, right: 0, bottom: 0,
              background: 'rgba(0,0,0,0.5)',
              zIndex: 90,
              backdropFilter: 'blur(4px)'
            }}
          ></div>
        )}
        <div className="main-content">
          <header className="mobile-only-header" style={{
            position: 'fixed',
            top: 0, left: 0, right: 0,
            height: '60px',
            background: 'var(--bg-sidebar)',
            display: 'none',
            alignItems: 'center',
            padding: '0 1.5rem',
            borderBottom: 'var(--glass-border)',
            zIndex: 80,
            backdropFilter: 'blur(10px)',
            justifyContent: 'space-between'
          }}>
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              style={{ background: 'none', border: 'none', fontSize: '1.5rem', color: 'var(--text-main)' }}
            >
              ☰
            </button>
            <span style={{ fontWeight: 'bold' }}>MessMgmt</span>
            <div style={{ width: '24px' }}></div> {/* Spacer */}
          </header>
          {children}
        </div>
        <style>{`
          @media (max-width: 768px) {
            .mobile-only-header { display: flex !important; }
          }
        `}</style>
      </div>
    );
  };

  return (
    <NotificationProvider>
      <Router>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={!auth.token ? <Login setAuth={setAuth} /> : <Navigate to={`/${auth.role.toLowerCase()}`} />} />
          <Route path="/admin/login" element={!auth.token ? <AdminLogin setAuth={setAuth} /> : <Navigate to="/admin" />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />

          {/* Student Routes */}
          <Route path="/student" element={
            <ProtectedRoute allowedRoles={['Student']}>
              <StudentDashboard />
            </ProtectedRoute>
          } />
          <Route path="/student/menu" element={
            <ProtectedRoute allowedRoles={['Student']}>
              <StudentMenu />
            </ProtectedRoute>
          } />
          <Route path="/student/bills" element={
            <ProtectedRoute allowedRoles={['Student']}>
              <StudentBills />
            </ProtectedRoute>
          } />
          <Route path="/student/feedback" element={
            <ProtectedRoute allowedRoles={['Student']}>
              <StudentFeedback />
            </ProtectedRoute>
          } />
          <Route path="/student/checkout/:billId" element={
            <ProtectedRoute allowedRoles={['Student']}>
              <PaymentProcessor />
            </ProtectedRoute>
          } />
          <Route path="/student/profile" element={
            <ProtectedRoute allowedRoles={['Student']}>
              <StudentProfile />
            </ProtectedRoute>
          } />
          <Route path="/student/receipt/:billId" element={
            <ProtectedRoute allowedRoles={['Student']}>
              <FeeReceipt />
            </ProtectedRoute>
          } />
          <Route path="/student/voting" element={
            <ProtectedRoute allowedRoles={['Student']}>
              <StudentVoting />
            </ProtectedRoute>
          } />
          <Route path="/student/leaves" element={
            <ProtectedRoute allowedRoles={['Student']}>
              <StudentLeave />
            </ProtectedRoute>
          } />

          {/* Admin Routes */}
          <Route path="/admin" element={
            <ProtectedRoute allowedRoles={['Admin']}>
              <AdminDashboard />
            </ProtectedRoute>
          } />
          <Route path="/admin/menu" element={
            <ProtectedRoute allowedRoles={['Admin']}>
              <AdminMenu />
            </ProtectedRoute>
          } />
          <Route path="/admin/inventory" element={
            <ProtectedRoute allowedRoles={['Admin']}>
              <AdminInventory />
            </ProtectedRoute>
          } />
          <Route path="/admin/reports" element={
            <ProtectedRoute allowedRoles={['Admin']}>
              <AdminReports />
            </ProtectedRoute>
          } />
          <Route path="/admin/attendance" element={
            <ProtectedRoute allowedRoles={['Admin']}>
              <AdminAttendance />
            </ProtectedRoute>
          } />
          <Route path="/admin/students" element={
            <ProtectedRoute allowedRoles={['Admin']}>
              <AdminStudents />
            </ProtectedRoute>
          } />
          <Route path="/admin/history" element={
            <ProtectedRoute allowedRoles={['Admin']}>
              <AdminHistory />
            </ProtectedRoute>
          } />

          {/* Staff Routes */}
          <Route path="/staff" element={
            <ProtectedRoute allowedRoles={['Staff']}>
              <StaffDashboard />
            </ProtectedRoute>
          } />

          {/* Redirects */}
          <Route path="/menu" element={<Navigate to="/student/menu" />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Router>
    </NotificationProvider>
  );
};

export default App;
