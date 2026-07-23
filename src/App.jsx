import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import AssetDetails from './pages/AssetDetails'; 
import TechnicianPortal from './pages/TechnicianPortal'; 

export default function App() {
  return (
    <Routes>
      {/* 1. PUBLIC ROUTE*/}
      <Route path="/public/asset/:id" element={<AssetDetails />} />
      
      {/* 2. TECHNICIAN ROUTE */}
      <Route path="/technician" element={<TechnicianPortal />} />
      
      {/* 3. LOGIN & ADMIN ROUTES */}
      <Route path="/login" element={<Login />} />
      <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      
      {/* 4. FALLBACK ROUTE*/}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}