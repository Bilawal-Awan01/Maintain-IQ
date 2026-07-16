import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import AssetDetails from './pages/AssetDetails'; // Ensure ye file src/pages/AssetDetails.jsx ho
import TechnicianPortal from './pages/TechnicianPortal'; 

export default function App() {
  return (
    <Routes>
      {/* 1. PUBLIC ROUTE: Ye sabse upar hona chahiye */}
      <Route path="/public/asset/:id" element={<AssetDetails />} />
      
      {/* 2. TECHNICIAN ROUTE */}
      <Route path="/technician" element={<TechnicianPortal />} />
      
      {/* 3. LOGIN & ADMIN ROUTES */}
      <Route path="/login" element={<Login />} />
      <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      
      {/* 4. FALLBACK ROUTE: Ye hamesha sabse end mein hona chahiye */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}