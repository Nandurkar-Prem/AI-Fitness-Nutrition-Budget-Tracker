import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import { ThemeProvider } from "./context/ThemeProvider";
import DashboardLayout from "./components/dashboard/layout/DashboardLayout";
import Dashboard from "./components/pages/Dashboard";
import Nutrition from "./components/pages/Nutrition";
import { FoodLibraryPage } from "./components/pages/FoodLibraryPage";
import MealsPage from "./components/pages/MealsPage";

function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<DashboardLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/nutrition" element={<Nutrition />} />
            <Route path="/food" element={<FoodLibraryPage />} />
            <Route path="/meals" element={<MealsPage />} /> 
          </Route>

          <Route path="/" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;