import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import AdminHeader from "@/components/admin/AdminHeader";
import AdminSidebar from "@/components/admin/AdminSidebar";
import QuickJump from "@/components/admin/QuickJump";
import { sectionFor } from "@/components/admin/nav";
import { useOrderAlerts } from "@/hooks/useOrderAlerts";

export default function AdminLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [jumpOpen, setJumpOpen] = useState(false);
  const orderAlerts = useOrderAlerts();
  const { pathname } = useLocation();
  const newOrders = orderAlerts.alerts.length;

  // The tab title names the section and counts new orders, so it is useful even in a background tab.
  useEffect(() => {
    const shopTitle = document.title;
    return () => {
      document.title = shopTitle;
    };
  }, []);
  useEffect(() => {
    document.title = `${newOrders ? `(${newOrders}) ` : ""}${sectionFor(pathname).label} · HeadTouch Admin`;
  }, [pathname, newOrders]);

  return (
    <div className="min-h-dvh bg-slate-50 lg:pl-64">
      <AdminSidebar open={menuOpen} onOpenChange={setMenuOpen} newOrders={newOrders} />
      <AdminHeader onOpenMenu={() => setMenuOpen(true)} onOpenJump={() => setJumpOpen(true)} {...orderAlerts} />
      <main key={pathname} className="mx-auto w-full max-w-7xl p-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] animate-in fade-in slide-in-from-bottom-2 duration-300 motion-reduce:animate-none sm:p-6">
        <Outlet />
      </main>
      <QuickJump open={jumpOpen} onOpenChange={setJumpOpen} />
    </div>
  );
}
