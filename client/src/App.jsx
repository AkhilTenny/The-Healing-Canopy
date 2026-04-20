import React, { lazy, Suspense } from 'react';
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import NotFound from "./pages/NotFound";
const AdminLogin = lazy(() => import("./pages/Admin/AdminLogin"));
const AdminDashboard = lazy(() => import("./pages/Admin/AdminDashboard"));
const AddCategory = lazy(() => import("./pages/Admin/AddCategory"));
const AddProduct = lazy(() => import("./pages/Admin/AddProduct"));
const EditProducts = lazy(() => import("./pages/Admin/EditProducts"));
const EditProduct = lazy(() => import("./pages/Admin/EditProduct"));
const AdminLayout = lazy(() => import("./layouts/AdminLayout"));
import { AdminTokenProvider } from './context/TokenContext';
import { KartContextProvider } from './context/KartContext';
import Verifyopt from './pages/PlaceOrder/Verifyopt';
import EnterAddress from './pages/PlaceOrder/EnterAddress';
import { Toaster } from "@/components/ui/toaster"
import PaymentSuccess from './pages/PlaceOrder/PaymentSuccess';
import TopProducts from './pages/Admin/TopProducts';
const ManageOrders = lazy(() => import('./pages/Admin/ManageOrders'));
const CreateConsignment = lazy(() => import('./pages/Admin/CreateConsignment'));
const SelectCarrier = lazy(() => import('./pages/Admin/SelectCarrier'));
const AddCoupon = lazy(() => import('./pages/Admin/AddCoupon'));
const RegisterProduct = lazy(() => import('./pages/Admin/RegisterProduct'));
const Policy = lazy(() => import('./pages/Policy'));
const TermsAndConditions = lazy(() => import('./pages/TermsAndConditions'));
const RefundPolicy = lazy(() => import('./pages/RefundPolicy'));
import ShipppingPolicy from "./pages/ShipppingPolicy";
import ManageOrdersManaully from './pages/Admin/ManageOrdersManaully';
import Mahakota from './pages/MahaKota';
import UserAnalytics from './pages/Admin/UserAnalytics';
import Home from './pages/Home';
const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AdminTokenProvider>
      <KartContextProvider>
        <BrowserRouter>
          <Toaster />
          <Suspense fallback={<div>Loading...</div>}>
            <Routes>
              {/* Public Routes */}

              <Route path="/" element={<Home />} />
              <Route path="/mahakota" element={<Mahakota />} />
              <Route path="/verify-otp/:orderId" element={<Verifyopt />} />
              <Route path="/enter-address/:orderId/:phone" element={<EnterAddress />} />
              <Route path="/payment-success" element={<PaymentSuccess />} />
              <Route path="/privacy-policy" element={<Policy />} />
              <Route path="/terms-and-conditions" element={<TermsAndConditions />} />
              <Route path="/shipping-policy" element={<ShipppingPolicy />} />
              <Route path="/refund-policy" element={<RefundPolicy />} />

              {/* Admin Routes */}
              <Route path="/admin/login" element={<AdminLogin />} />
              <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<AdminDashboard />} />
                <Route path="dashboard" element={<AdminDashboard />} />
                <Route path="add-category" element={<AddCategory />} />
                <Route path="add-product" element={<AddProduct />} />
                <Route path="edit-products" element={<EditProducts />} />
                <Route path="manage-orders" element={<ManageOrders />} />
                <Route path="manage-orders-manually" element={<ManageOrdersManaully />} />
                <Route path="edit-product/:id" element={<EditProduct />} />
                <Route path="top-products" element={<TopProducts />} />
                <Route path="add-coupon" element={<AddCoupon />} />
                <Route path="register-product" element={<RegisterProduct />} />
                <Route path="manage-orders/create-consignment/:orderId" element={<CreateConsignment />} />
                <Route path="user-analytics" element={<UserAnalytics />} />
                <Route path="manage-orders/select-carrier/:orderId" element={<SelectCarrier />} />
              </Route>

              {/* 404 Route */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </KartContextProvider>
    </AdminTokenProvider>
  </QueryClientProvider>
);

export default App;
