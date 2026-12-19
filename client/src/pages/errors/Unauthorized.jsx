import { Home, LogIn, ShieldAlert } from "lucide-react";
import { useDispatch } from "react-redux";
import { Link } from "react-router-dom";
import { openAuthDialog } from "@/store/authDialogSlice";

const base = "inline-flex items-center justify-center gap-2 rounded-full px-8 py-4 font-semibold transition-colors";

export default function Unauthorized() {
  const dispatch = useDispatch();
  return (
    <div className="flex min-h-dvh items-center justify-center surface-navy px-4 py-12 text-center">
      <div className="max-w-xl">
        <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-white/10 ring-1 ring-white/20"><ShieldAlert className="h-12 w-12 text-[#ffab6b]" strokeWidth={1.5} /></div>
        <p className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-[#ffab6b]">Access Denied</p>
        <h1 className="mb-4 text-3xl font-bold tracking-tight md:text-5xl">Unauthorized Access</h1>
        <p className="mb-8 text-white/75 md:text-lg">This area is only for authorized accounts. If you have one, please sign in with it.</p>
        <div className="flex flex-col justify-center gap-4 sm:flex-row">
          <button onClick={() => dispatch(openAuthDialog())} className={`${base} btn-shine`}><LogIn className="h-5 w-5" /> Sign In</button>
          <Link to="/" className={`${base} bg-white/10 ring-1 ring-white/25 hover:bg-white/20`}><Home className="h-5 w-5" /> Return to Homepage</Link>
        </div>
        <p className="mt-8 text-sm text-white/60">Need help? Write to <a href="mailto:headtouchbd@gmail.com" className="font-semibold text-white hover:underline">headtouchbd@gmail.com</a></p>
      </div>
    </div>
  );
}
