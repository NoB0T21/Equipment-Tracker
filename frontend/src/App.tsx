import { Navigate, Route, Routes } from 'react-router-dom';
import LoginPage from './features/auth/page/LoginPage.tsx';
import RegisterPage from './features/auth/page/RegisterPage.tsx';
import DashboardPage from './features/Dasboard/page/DashboardPage.tsx';
import AddEquipmentPage from './features/equipment/page/AddEquipmentPage.tsx';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/dashboard" element={<DashboardPage />} />
      <Route path="/equipment/new" element={<AddEquipmentPage />} />
    </Routes>
  );
}
