import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import PublicReport from './pages/PublicReport';

export default function App() {
  return (
    <Routes>
      {/* 1. Public Routes (Bagair Login ke) */}
      <Route path="/login" element={<Login />} />
      <Route path="/public/asset/:id" element={<PublicReport />} />

      {/* 2. Protected Routes (Login Zaroori) */}
      <Route 
        path="/dashboard" 
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        } 
      />

      {/* 3. Fallback Route (Agar koi galat link dale toh Dashboard pe bhej do) */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}