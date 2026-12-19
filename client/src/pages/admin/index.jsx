import { Navigate, Route, Routes } from "react-router-dom";
import AdminLayout from "@/layouts/AdminLayout";
import Banners from "./Banners";
import Coupons from "./Coupons";
import Dashboard from "./Dashboard";
import OrderDetails from "./OrderDetails";
import Orders from "./Orders";
import Products from "./Products";
import Settings from "./Settings";
import Users from "./Users";

/** The whole panel is one download, so moving between sections is instant. */
export default function Admin() {
  return (
    <Routes>
      <Route element={<AdminLayout />}>
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="products" element={<Products />} />
        <Route path="orders" element={<Orders />} />
        <Route path="orders/:orderId" element={<OrderDetails />} />
        <Route path="users" element={<Users />} />
        <Route path="features" element={<Banners />} />
        <Route path="coupons" element={<Coupons />} />
        <Route path="settings" element={<Settings />} />
        <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
      </Route>
    </Routes>
  );
}
