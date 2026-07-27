import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { AppShell } from './components/layout/AppShell';
import { ProtectedRoute, RoleRoute, PublicOnlyRoute } from './components/layout/RouteGuards';

import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import OtpVerifyPage from './pages/auth/OtpVerifyPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';

import DashboardPage from './pages/DashboardPage';
import ProfilePage from './pages/ProfilePage';
import AnalyticsPage from './pages/AnalyticsPage';

import FeedPlanWizardPage from './pages/feedplan/FeedPlanWizardPage';
import FeedPlanResultPage from './pages/feedplan/FeedPlanResultPage';
import FeedPlanHistoryPage from './pages/feedplan/FeedPlanHistoryPage';
import FeedPlanDetailPage from './pages/feedplan/FeedPlanDetailPage';

import CropRecommendationPage from './pages/crops/CropRecommendationPage';
import CropResultPage from './pages/crops/CropResultPage';
import CropPlansPage from './pages/crops/CropPlansPage';
import CropPlanDetailPage from './pages/crops/CropPlanDetailPage';

import AdminIngredientsPage from './pages/admin/AdminIngredientsPage';
import AdminIngredientPricesPage from './pages/admin/AdminIngredientPricesPage';
import AdminCropsPage from './pages/admin/AdminCropsPage';
import AdminUsersPage from './pages/admin/AdminUsersPage';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <Routes>
            <Route
              path="/login"
              element={
                <PublicOnlyRoute>
                  <LoginPage />
                </PublicOnlyRoute>
              }
            />
            <Route
              path="/register"
              element={
                <PublicOnlyRoute>
                  <RegisterPage />
                </PublicOnlyRoute>
              }
            />
            <Route path="/register/verify" element={<OtpVerifyPage />} />
            <Route
              path="/forgot-password"
              element={
                <PublicOnlyRoute>
                  <ForgotPasswordPage />
                </PublicOnlyRoute>
              }
            />

            <Route
              element={
                <ProtectedRoute>
                  <AppShell />
                </ProtectedRoute>
              }
            >
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/analytics" element={<AnalyticsPage />} />

              <Route path="/feed-plan" element={<FeedPlanWizardPage />} />
              <Route path="/feed-plan/result" element={<FeedPlanResultPage />} />
              <Route path="/feed-plans" element={<FeedPlanHistoryPage />} />
              <Route path="/feed-plans/:id" element={<FeedPlanDetailPage />} />

              <Route path="/crops" element={<CropRecommendationPage />} />
              <Route path="/crops/result" element={<CropResultPage />} />
              <Route path="/crop-plans" element={<CropPlansPage />} />
              <Route path="/crop-plans/:id" element={<CropPlanDetailPage />} />

              <Route
                path="/admin/ingredients"
                element={
                  <RoleRoute minRole="VET_EXPERT">
                    <AdminIngredientsPage />
                  </RoleRoute>
                }
              />
              <Route
                path="/admin/ingredients/:id/prices"
                element={
                  <RoleRoute minRole="VET_EXPERT">
                    <AdminIngredientPricesPage />
                  </RoleRoute>
                }
              />
              <Route
                path="/admin/crops"
                element={
                  <RoleRoute minRole="VET_EXPERT">
                    <AdminCropsPage />
                  </RoleRoute>
                }
              />
              <Route
                path="/admin/users"
                element={
                  <RoleRoute minRole="ADMIN">
                    <AdminUsersPage />
                  </RoleRoute>
                }
              />
            </Route>

            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
