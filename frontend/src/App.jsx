import { Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { DashboardLayout } from "./layouts/DashboardLayout";
import { LoginPage } from "./pages/LoginPage";
import { RegisterPage } from "./pages/RegisterPage";
import { ForgotPasswordPage } from "./pages/ForgotPasswordPage";
import { ResetPasswordPage } from "./pages/ResetPasswordPage";
import { HomeRedirect } from "./pages/HomeRedirect";
import { PlaceholderPage } from "./pages/PlaceholderPage";
import { DashboardHomePage } from "./pages/DashboardHomePage";
import { GestionPersonnelPage } from "./pages/GestionPersonnelPage";
import { AdministrationPage } from "./pages/administration/AdministrationPage";
import { UsinePage } from "./pages/usine/UsinePage";
import { DepotPage } from "./pages/depot/DepotPage";
import { SavPage } from "./pages/sav/SavPage";

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />

        <Route
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/" element={<HomeRedirect />} />
          <Route path="/dashboard" element={<DashboardHomePage />} />
          <Route
            path="/usine"
            element={
              <ProtectedRoute module="USINE">
                <UsinePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/personnel"
            element={
              <ProtectedRoute module="USINE">
                <GestionPersonnelPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/depot"
            element={
              <ProtectedRoute module="DEPOT">
                <DepotPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/client"
            element={
              <ProtectedRoute module="CLIENT">
                <PlaceholderPage title="Client" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/sav"
            element={
              <ProtectedRoute module="SAV">
                <SavPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/administration"
            element={
              <ProtectedRoute module="ADMINISTRATION">
                <AdministrationPage />
              </ProtectedRoute>
            }
          />
        </Route>
      </Routes>
    </AuthProvider>
  );
}
