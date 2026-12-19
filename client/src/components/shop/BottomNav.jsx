import { useEffect, useRef, useState } from "react";
import { FaHome, FaShoppingBag, FaUser } from "react-icons/fa";
import { useDispatch } from "react-redux";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { openAuthDialog } from "@/store/authDialogSlice";
import CartButton from "./CartButton";
import WishlistButton from "./WishlistButton";

const tabClass = (active) => `flex min-w-12 flex-col items-center text-xs ${active ? "font-semibold" : "font-medium text-gray-600"}`;

/** Hides while scrolling down and returns on the way up, so it never covers what is being read. */
function useHideOnScroll() {
  const [visible, setVisible] = useState(true);
  const lastY = useRef(0);
  useEffect(() => {
    const onScroll = () => {
      const y = Math.max(0, window.scrollY); // iOS reports negative values while bouncing
      if (Math.abs(y - lastY.current) < 6) return;
      setVisible(y < lastY.current || y < 50);
      lastY.current = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return visible;
}

function Tab({ to, icon: Icon, label, color, text }) {
  return (
    <NavLink to={to} end={to === "/"} className={({ isActive }) => tabClass(isActive)}>
      {({ isActive }) => (
        <>
          <Icon className={`mb-1 text-2xl ${isActive ? "text-gray-900" : ""}`} />
          <span className={isActive ? text : ""}>{label}</span>
          <span className={`mt-1 h-1.5 w-1.5 rounded-full bg-gradient-to-br transition-transform ${color} ${isActive ? "scale-100" : "scale-0"}`} />
        </>
      )}
    </NavLink>
  );
}

export default function BottomNav() {
  const visible = useHideOnScroll();
  const { user } = useAuth();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  return (
    <nav
      aria-label="Main"
      className={`fixed inset-x-0 bottom-0 z-50 border-t border-gray-200 bg-white/90 pb-safe backdrop-blur-xl transition-transform duration-300 sm:hidden ${visible ? "translate-y-0" : "translate-y-full"}`}
    >
      <div className="flex items-center justify-around px-2 py-3">
        <Tab to="/" icon={FaHome} label="Home" color="from-emerald-500 to-cyan-500" text="bg-gradient-to-br from-emerald-500 to-cyan-500 bg-clip-text text-transparent" />
        <Tab to="/products" icon={FaShoppingBag} label="Shop" color="from-blue-500 to-violet-500" text="bg-gradient-to-br from-blue-500 to-violet-500 bg-clip-text text-transparent" />
        <CartButton />
        <WishlistButton />
        <button onClick={() => (user ? navigate(user.role === "admin" ? "/admin/dashboard" : "/account") : dispatch(openAuthDialog()))} className={tabClass(false)}>
          <FaUser className="mb-1 text-2xl" />
          Account
        </button>
      </div>
    </nav>
  );
}
