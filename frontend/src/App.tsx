import { Navigate, Route, Routes } from 'react-router-dom';
import LoginPage from './features/auth/page/LoginPage.tsx';
import RegisterPage from './features/auth/page/RegisterPage.tsx';
import DashboardPage from './features/Dasboard/page/DashboardPage.tsx';
import AddEquipmentPage from './features/equipment/page/AddEquipmentPage.tsx';
import EditEquipmentPage from './features/equipment/page/EditEquipmentPage.tsx';
import ViewEquipmentPage from './features/equipment/page/ViewEquipmentPage.tsx';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/dashboard" element={<DashboardPage />} />
      <Route path="/equipment/new" element={<AddEquipmentPage />} />
      <Route path="/equipment/:id" element={<ViewEquipmentPage />} />
      <Route path="/equipment/:id/edit" element={<EditEquipmentPage />} />
    </Routes>
  );
}
