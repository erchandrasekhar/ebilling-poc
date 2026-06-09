import { Navigate, Route, Routes } from 'react-router-dom';
import { Suspense, lazy } from 'react';
import { Box, CircularProgress } from '@mui/material';
import MainLayout from '../layouts/MainLayout.jsx';

const DashboardPage = lazy(() => import('../pages/dashboard/DashboardPage.jsx'));
const BillingPage = lazy(() => import('../pages/billing/BillingPage.jsx'));
const CustomersPage = lazy(() => import('../pages/customers/CustomersPage.jsx'));
const InventoryPage = lazy(() => import('../pages/inventory/InventoryPage.jsx'));
const InvoiceHistoryPage = lazy(() => import('../pages/billing/InvoiceHistoryPage.jsx'));
const ProductFormPage = lazy(() => import('../pages/products/ProductFormPage.jsx'));
const ProductListPage = lazy(() => import('../pages/products/ProductListPage.jsx'));
const ReportsPage = lazy(() => import('../pages/reports/ReportsPage.jsx'));

function Loader() {
  return (
    <Box sx={{ minHeight: 360, display: 'grid', placeItems: 'center' }}>
      <CircularProgress />
    </Box>
  );
}

export default function AppRoutes({ mode, onToggleMode }) {
  return (
    <Suspense fallback={<Loader />}>
      <Routes>
        <Route element={<MainLayout mode={mode} onToggleMode={onToggleMode} />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/products" element={<ProductListPage />} />
          <Route path="/products/new" element={<ProductFormPage />} />
          <Route path="/products/:id/edit" element={<ProductFormPage />} />
          <Route path="/inventory" element={<InventoryPage />} />
          <Route path="/billing" element={<BillingPage />} />
          <Route path="/invoices" element={<InvoiceHistoryPage />} />
          <Route path="/customers" element={<CustomersPage />} />
          <Route path="/reports" element={<ReportsPage />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
