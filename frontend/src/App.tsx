import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import Dashboard from './pages/Dashboard';
import Suppliers from './pages/Suppliers';
import SupplierProfile from './pages/SupplierProfile';
import Materials from './pages/Materials';
import PurchaseRequests from './pages/PurchaseRequests';
import Quotations from './pages/Quotations';
import PurchaseOrders from './pages/PurchaseOrders';
import Deliveries from './pages/Deliveries';
import Analytics from './pages/Analytics';
import AiInsights from './pages/AiInsights';
import SupplierDiscovery from './pages/SupplierDiscovery';
import Login from './pages/Login';
import { AuthProvider, useAuth } from './context/AuthContext';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-white">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-sm font-medium text-slate-400">Loading Automated Vendor & Procurement Management System...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <MainLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Dashboard />} />
            <Route path="suppliers" element={<Suppliers />} />
            <Route path="suppliers/:id" element={<SupplierProfile />} />
            <Route path="materials" element={<Materials />} />
            <Route path="requests" element={<PurchaseRequests />} />
            <Route path="quotations" element={<Quotations />} />
            <Route path="discover" element={<SupplierDiscovery />} />
            <Route path="orders" element={<PurchaseOrders />} />
            <Route path="deliveries" element={<Deliveries />} />
            <Route path="analytics" element={<Analytics />} />
            <Route path="ai-insights" element={<AiInsights />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
