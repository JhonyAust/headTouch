import { Suspense } from "react";
import { Outlet } from "react-router-dom";
import PageLoader from "@/components/common/PageLoader";
import BottomNav from "@/components/shop/BottomNav";
import Footer from "@/components/shop/Footer";
import Header from "@/components/shop/Header";
import Subheader from "@/components/shop/Subheader";

export default function ShopLayout() {
  return (
    <div className="flex min-h-dvh flex-col overflow-hidden bg-white">
      <Header />
      <Subheader />
      <main className="flex w-full flex-1 flex-col">
        <Suspense fallback={<PageLoader />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
      <BottomNav />
    </div>
  );
}
