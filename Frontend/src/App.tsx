import { Routes, Route, Navigate } from 'react-router-dom';

import { ProtectedRoute } from './routes/ProtectedRoute';
import { PublicOnlyRoute } from './routes/PublicOnlyRoute';
import { LoginPage } from './components/pages/LoginPage';
import { RegisterPage } from './components/pages/RegisterPage';
import DashboardLayout from './components/dashboard/layout/DashboardLayout';
import Dashboard from './components/pages/Dashboard';
import Nutrition from './components/pages/Nutrition';
import { FoodLibraryPage } from './components/pages/FoodLibraryPage';
import MealsPage from './components/pages/MealsPage';
import { WorkoutsPage } from "./components/pages/WorkoutsPage";
import { BudgetPage } from "./components/pages/BudgetPage";
import { GoalsPage } from "./components/pages/GoalsPage";

function App() {
  return (
    <Routes>
      {/* Public-only auth routes */}
      <Route element={<PublicOnlyRoute />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>

      {/* Protected app routes */}
      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/nutrition" element={<Nutrition />} />
          <Route path="/food" element={<FoodLibraryPage />} />
          <Route path="/meals" element={<MealsPage />} />
          <Route path="/workouts" element={<WorkoutsPage />} />
          <Route path="/budget" element={<BudgetPage />} />
          <Route path="/goals" element={<GoalsPage />} />
        </Route>
      </Route>

      {/* Default & fallback redirects */}
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

export default App;