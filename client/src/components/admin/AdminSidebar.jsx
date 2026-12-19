import { ExternalLink } from "lucide-react";
import { Link, NavLink } from "react-router-dom";
import logo from "@/assets/logo-light.webp";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";
import { navGroups } from "./nav";

const Brand = () => (
  <span className="block text-left">
    <img src={logo} width="640" height="322" alt="HeadTouch" className="h-11 w-auto" />
    <span className="mt-2 block text-[11px] font-medium uppercase tracking-[0.22em] text-white/50">Admin Panel</span>
  </span>
);

function Navigation({ newOrders, onNavigate }) {
  return (
    <nav aria-label="Admin" className="mt-7 flex-1 space-y-6">
      {navGroups.map((group) => (
        <div key={group.label}>
          <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/40">{group.label}</p>
          <div className="flex flex-col gap-1">
            {group.items.map(({ label, path, icon: Icon, badge }) => (
              <NavLink
                key={path}
                to={path}
                onClick={onNavigate}
                className={({ isActive }) =>
                  cn(
                    "group relative flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-all",
                    isActive ? "bg-gradient-to-r from-ht_primary to-orange-600 text-white shadow-lg shadow-black/20" : "text-white/70 hover:bg-white/10 hover:text-white"
                  )
                }
              >
                <Icon className="h-5 w-5 transition-transform group-hover:scale-110" /> <span className="flex-1">{label}</span>
                {badge === "orders" && newOrders > 0 && (
                  <span className="relative flex">
                    <span className="absolute inset-0 animate-ping rounded-full bg-white/60 motion-reduce:hidden" />
                    <span className="relative rounded-full bg-white px-2 py-0.5 text-xs font-bold text-ht_primary">{newOrders}</span>
                  </span>
                )}
              </NavLink>
            ))}
          </div>
        </div>
      ))}
    </nav>
  );
}

function Footer({ onNavigate }) {
  const { user } = useAuth();
  return (
    <div className="mt-6 space-y-3 border-t border-white/10 pt-4">
      <Link to="/" onClick={onNavigate} className="flex h-10 items-center gap-3 rounded-xl px-3 text-sm text-white/70 transition-colors hover:bg-white/10 hover:text-white">
        <ExternalLink className="h-4 w-4" /> View store
      </Link>
      <div className="flex items-center gap-3 rounded-xl bg-white/5 p-3 ring-1 ring-inset ring-white/10">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-ht_primary to-orange-600 text-sm font-bold">
          {(user?.userName || "A").charAt(0).toUpperCase()}
        </span>
        <span className="min-w-0">
          <span className="block truncate text-sm font-medium text-white">{user?.userName}</span>
          <span className="block truncate text-xs text-white/50">{user?.email}</span>
        </span>
      </div>
    </div>
  );
}

export default function AdminSidebar({ open, onOpenChange, newOrders }) {
  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col overflow-y-auto surface-navy p-4 pt-6 lg:flex">
        <div className="px-3"><Brand /></div>
        <Navigation newOrders={newOrders} />
        <Footer />
      </aside>
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent
          side="left"
          className="flex h-dvh max-h-dvh w-72 max-w-[85vw] flex-col overflow-y-auto surface-navy border-0 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-[max(1.5rem,env(safe-area-inset-top))] text-white"
        >
          <SheetTitle className="px-3"><Brand /></SheetTitle>
          <Navigation newOrders={newOrders} onNavigate={() => onOpenChange(false)} />
          <Footer onNavigate={() => onOpenChange(false)} />
        </SheetContent>
      </Sheet>
    </>
  );
}
