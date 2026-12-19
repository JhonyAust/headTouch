import { lazy, Suspense, useEffect, useRef } from "react";
import { useSelector } from "react-redux";
import { Navigate, Route, Routes, useLocation, useNavigate, useNavigationType } from "react-router-dom";
import RequireAuth from "@/components/common/RequireAuth";
import PageLoader from "@/components/common/PageLoader";
import { useAuth } from "@/hooks/useAuth";
import { useMaintenance } from "@/hooks/useMaintenance";
import ShopLayout from "@/layouts/ShopLayout";
import { lazyPage, whenIdle } from "@/lib/lazyPage";
import { trackPageView } from "@/lib/pixel";
import Home from "@/pages/shop/Home";

const Listing = lazyPage(() => import("@/pages/shop/Listing"));
const ProductDetails = lazyPage(() => import("@/pages/shop/ProductDetails"));
const Search = lazyPage(() => import("@/pages/shop/Search"));
const Wishlist = lazyPage(() => import("@/pages/shop/Wishlist"));
const Checkout = lazyPage(() => import("@/pages/shop/Checkout"));
const Account = lazyPage(() => import("@/pages/shop/Account"));
const OrderConfirmation = lazyPage(() => import("@/pages/shop/OrderConfirmation"));
const AboutUs = lazyPage(() => import("@/pages/shop/AboutUs"));
const ContactUs = lazyPage(() => import("@/pages/shop/ContactUs"));
const Terms = lazyPage(() => import("@/pages/shop/Terms"));
const ResetPassword = lazyPage(() => import("@/pages/auth/ResetPassword"));
const NotFound = lazyPage(() => import("@/pages/errors/NotFound"));
const Unauthorized = lazyPage(() => import("@/pages/errors/Unauthorized"));
const Admin = lazyPage(() => import("@/pages/admin"));
const AuthDialog = lazy(() => import("@/components/shop/AuthDialog"));
const Maintenance = lazy(() => import("@/pages/Maintenance"));

/** New pages start at the top; going back keeps the browser's own scroll position. */
function useScrollToTop(pathname) {
  const action = useNavigationType();
  useEffect(() => {
    if (action !== "POP") window.scrollTo(0, 0);
  }, [pathname, action]);
}

function usePageViews(location) {
  const isFirst = useRef(true); // index.html already counts the first page
  useEffect(() => {
    if (isFirst.current) isFirst.current = false;
    else trackPageView();
  }, [location]);
}

export default function App() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isLoading: authLoading } = useAuth();
  const inAdmin = location.pathname.startsWith("/admin");
  const { maintenance, isClosed } = useMaintenance();
  // Admins and password-reset links get through; everyone else sees the maintenance page.
  const showMaintenance = isClosed && user?.role !== "admin" && !inAdmin && !location.pathname.startsWith("/reset-password");

  useScrollToTop(location.pathname);
  usePageViews(location);

  // An admin goes to the dashboard right after signing in. Opening the shop later (View store, a
  // product link, a reload) stays on the shop, so admins can check it like a customer.
  const signedInAs = useRef(undefined);
  useEffect(() => {
    if (authLoading) return;
    const before = signedInAs.current;
    signedInAs.current = user?.id || null;
    const justSignedIn = before === null && user?.role === "admin";
    if (justSignedIn && !inAdmin) navigate("/admin/dashboard", { replace: true });
  }, [user, authLoading, inAdmin, navigate]);

  useEffect(() => {
    if (inAdmin || showMaintenance) return;
    // The next likely pages are fetched while the visitor is still looking at this one.
    whenIdle(() => [Listing, ProductDetails, Checkout].forEach((page) => page.preload()));
  }, [inAdmin, showMaintenance]);

  if (showMaintenance) {
    return (
      <>
        <Suspense fallback={<div className="surface-navy min-h-dvh" />}>
          <Maintenance settings={maintenance} />
        </Suspense>
        <Suspense fallback={null}>
          <AuthDialogHost />
        </Suspense>
      </>
    );
  }

  return (
    <>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route element={<ShopLayout />}>
            <Route index element={<Home />} />
            <Route path="products" element={<Listing />} />
            <Route path="product/:category/:slug" element={<ProductDetails />} />
            <Route path="search" element={<Search />} />
            <Route path="wishlist" element={<Wishlist />} />
            <Route path="checkout" element={<Checkout />} />
            <Route path="order-confirmation" element={<OrderConfirmation />} />
            <Route path="about" element={<AboutUs />} />
            <Route path="contact" element={<ContactUs />} />
            <Route path="terms" element={<Terms />} />
            <Route path="account" element={<RequireAuth><Account /></RequireAuth>} />
          </Route>
          {/* Links shared before the move to short addresses still work. */}
          <Route path="/shop/*" element={<OldShopAddress />} />
          <Route path="/admin/*" element={<RequireAuth role="admin"><Admin /></RequireAuth>} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />
          <Route path="/unauth-page" element={<Unauthorized />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
      <Suspense fallback={null}>
        <AuthDialogHost />
      </Suspense>
    </>
  );
}

const OLD_NAMES = { home: "", listing: "products" };

/** /shop/home → /, /shop/listing?category=new → /products?category=new, /shop/product/… → /product/… */
function OldShopAddress() {
  const { pathname, search, hash } = useLocation();
  const [first = "", ...rest] = pathname.replace(/^\/shop\/?/, "").split("/");
  const name = first in OLD_NAMES ? OLD_NAMES[first] : first;
  const target = "/" + [name, ...rest].filter(Boolean).join("/");
  return <Navigate to={target + search + hash} replace />;
}

/** The sign-in window is downloaded the first time it is opened. */
function AuthDialogHost() {
  const isOpen = useSelector((state) => state.authDialog.isOpen);
  const wasOpened = useRef(false);
  if (isOpen) wasOpened.current = true;
  return wasOpened.current ? <AuthDialog /> : null;
}
