import { ArrowLeft, Home, ShoppingBag } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import CapArt from "@/components/shop/CapArt";

const base = "inline-flex items-center justify-center gap-2 rounded-full px-8 py-4 font-semibold transition-colors";

export default function NotFound() {
  const navigate = useNavigate();
  return (
    <div className="flex min-h-dvh items-center justify-center surface-navy px-4 py-12 text-center">
      <div className="max-w-4xl">
        <CapArt className="mx-auto w-56 text-white/80 md:w-72" />
        <p className="mb-2 mt-6 text-sm font-semibold uppercase tracking-[0.2em] text-[#ffab6b]">Error 404</p>
        <h1 className="mb-5 text-4xl font-bold tracking-tight md:text-6xl">Page Not Found</h1>
        <p className="mx-auto mb-12 max-w-2xl text-lg text-white/75">The page you are looking for does not exist or has been moved.</p>
        <div className="flex flex-col justify-center gap-4 sm:flex-row">
          <button onClick={() => navigate(-1)} className={`${base} bg-white/10 ring-1 ring-white/25 hover:bg-white/20`}><ArrowLeft className="h-5 w-5" /> Go Back</button>
          <Link to="/" className={`${base} btn-shine`}><Home className="h-5 w-5" /> Go to Homepage</Link>
          <Link to="/products" className={`${base} bg-white/10 ring-1 ring-white/25 hover:bg-white/20`}><ShoppingBag className="h-5 w-5" /> Browse Products</Link>
        </div>
      </div>
    </div>
  );
}
