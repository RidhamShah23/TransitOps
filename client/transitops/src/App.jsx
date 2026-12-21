import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'sonner';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute, AuthLayout, adminRoutes, fleetManagerRoutes, dispatcherRoutes, safetyOfficerRoutes, financialAnalystRoutes, operationalRoutes, operationalViewRoutes, financialOperationalRoutes, allAuthenticatedRoutes } from './components/Auth';

import MainLayout from './layouts/MainLayout';
import Dashboard from './pages/Dashboard/dashboard';
import Fleet from './pages/Fleet/Fleet';
import Drivers from './pages/Drivers/Drivers';
import Trips from './pages/Trips/Trips';
import Maintenance from './pages/Maintenance/Maintenance';
import FuelExpenses from './pages/FuelExpenses/FuelExpenses';
import Analytics from './pages/Analytics/Analytics';
import Settings from './pages/Settings/index';
import SignIn from './pages/Auth/SignIn';
import SignUp from './pages/Auth/SignUp';
import AdminUserManagement from './pages/Admin/UserManagement';
import AdminOverview from './pages/Admin/Overview';

function AppRoutes() {
  return (
    <Routes>
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<SignIn />} />
        <Route path="/signup" element={<SignUp />} />
      </Route>

      {/* Dashboard - All authenticated roles */}
      <Route element={<ProtectedRoute allowedRoles={allAuthenticatedRoutes}><MainLayout /></ProtectedRoute>}>
        <Route path="/dashboard" element={<Dashboard />} />
      </Route>

      {/* Fleet - Admin + Fleet Manager */}
      <Route element={<ProtectedRoute allowedRoles={operationalRoutes}><MainLayout /></ProtectedRoute>}>
        <Route path="/fleet" element={<Fleet />} />
      </Route>

      {/* Drivers - Admin + Fleet Manager + Safety Officer + Dispatcher */}
      <Route element={<ProtectedRoute allowedRoles={operationalViewRoutes}><MainLayout /></ProtectedRoute>}>
        <Route path="/drivers" element={<Drivers />} />
      </Route>

      {/* Trips - Admin + Fleet Manager + Dispatcher + Safety Officer */}
      <Route element={<ProtectedRoute allowedRoles={operationalViewRoutes}><MainLayout /></ProtectedRoute>}>
        <Route path="/trips" element={<Trips />} />
      </Route>

      {/* Maintenance - Admin + Fleet Manager */}
      <Route element={<ProtectedRoute allowedRoles={operationalRoutes}><MainLayout /></ProtectedRoute>}>
        <Route path="/maintenance" element={<Maintenance />} />
      </Route>

      {/* Fuel & Expenses - Admin + Fleet Manager + Financial Analyst */}
      <Route element={<ProtectedRoute allowedRoles={financialOperationalRoutes}><MainLayout /></ProtectedRoute>}>
        <Route path="/fuel" element={<FuelExpenses />} />
      </Route>

      {/* Analytics - Admin + Fleet Manager + Financial Analyst */}
      <Route element={<ProtectedRoute allowedRoles={financialOperationalRoutes}><MainLayout /></ProtectedRoute>}>
        <Route path="/analytics" element={<Analytics />} />
      </Route>

      {/* Settings - All authenticated */}
      <Route element={<ProtectedRoute allowedRoles={allAuthenticatedRoutes}><MainLayout /></ProtectedRoute>}>
        <Route path="/settings" element={<Settings />} />
      </Route>

      {/* Admin Routes - Admin only */}
      <Route element={<ProtectedRoute allowedRoles={adminRoutes}><MainLayout /></ProtectedRoute>}>
        <Route path="/admin/users" element={<AdminUserManagement />} />
        <Route path="/admin/overview" element={<AdminOverview />} />
      </Route>

      <Route index element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster
          position="top-right"
          richColors
          closeButton
          duration={4000}
          toastOptions={{
            style: {
              borderRadius: '12px',
              padding: '16px',
            },
          }}
        />
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
