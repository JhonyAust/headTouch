import { Bell, ChevronRight, LogOut, Menu, Package, Search, Store, Wrench } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useAuth, useSignOut } from "@/hooks/useAuth";
import { shortId, taka } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useGetAdminSettingsQuery } from "@/services/adminApi";
import { sectionFor } from "./nav";

const STATUS = {
  connected: ["bg-green-500", "Live notifications"],
  connecting: ["bg-amber-500", "Connecting..."],
  offline: ["bg-red-500", "Notifications off"],
};
const timeFormat = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit" });

function Alerts({ alerts, dismiss }) {
  const navigate = useNavigate();
  const open = (id) => {
    dismiss(id);
    navigate(`/admin/orders/${id}`);
  };
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" aria-label={`${alerts.length} new orders`} className="relative">
          <Bell className="h-5 w-5 text-gray-600" />
          {alerts.length > 0 && <span className="absolute right-0.5 top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[11px] font-bold text-white">{alerts.length}</span>}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="max-h-96 w-[min(20rem,calc(100vw-2rem))] overflow-y-auto p-0">
        <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3">
          <span className="font-semibold">New Orders</span>
          {alerts.length > 0 && <button onClick={() => dismiss()} className="text-xs font-medium text-ht_primary hover:underline">Clear all</button>}
        </div>
        {alerts.length ? (
          <div className="p-1">
            {alerts.map((order) => (
              <DropdownMenuItem key={order._id} onClick={() => open(order._id)} className="cursor-pointer justify-between gap-3 px-3 py-3">
                <span>
                  <span className="block font-medium text-gray-900">Order #{shortId(order._id)}</span>
                  <span className="text-xs text-gray-500">{timeFormat.format(new Date(order.orderDate || Date.now()))}</span>
                </span>
                <span className="font-semibold">{taka(order.totalAmount)}</span>
              </DropdownMenuItem>
            ))}
          </div>
        ) : (
          <div className="px-4 py-8 text-center text-sm text-gray-500"><Package className="mx-auto mb-2 h-8 w-8 text-gray-300" /> New orders will appear here</div>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default function AdminHeader({ onOpenMenu, onOpenJump, alerts, status, dismiss }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [signOut, isSigningOut] = useSignOut();
  const [color, label] = STATUS[status];
  const section = sectionFor(pathname);
  const maintenanceOn = Boolean(useGetAdminSettingsQuery().data?.maintenance?.enabled);
  const isMac = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform || "");

  const leave = async () => {
    await signOut();
    navigate("/", { replace: true });
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 pt-safe backdrop-blur-xl">
      <div className="flex h-16 items-center justify-between gap-2 px-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-2">
          <Button variant="ghost" size="icon" onClick={onOpenMenu} aria-label="Open menu" className="lg:hidden"><Menu className="h-5 w-5" /></Button>
          <div className="min-w-0">
            <p className="flex items-center gap-1 text-xs text-gray-500"><span className="hidden sm:inline">Admin</span><ChevronRight className="hidden h-3 w-3 sm:block" /><span className="truncate">{section.hint}</span></p>
            <p className="truncate text-base font-semibold text-ink">{section.label}</p>
          </div>
        </div>

        <div className="flex items-center gap-1 sm:gap-2">
          {maintenanceOn && (
            <Link to="/admin/settings" className="flex h-9 items-center gap-1.5 rounded-full bg-orange-50 px-3 text-xs font-semibold text-orange-800 ring-1 ring-inset ring-orange-600/20 hover:bg-orange-100" title="The store is closed to shoppers">
              <Wrench className="h-3.5 w-3.5" /> <span className="hidden sm:inline">Maintenance on</span>
            </Link>
          )}
          <button
            onClick={onOpenJump}
            className="hidden h-10 w-56 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-gray-400 transition-colors hover:border-slate-300 hover:bg-white md:flex xl:w-72"
          >
            <Search className="h-4 w-4" /> <span className="flex-1 text-left">Quick search...</span>
            <kbd className="rounded-md border border-gray-200 bg-white px-1.5 py-0.5 text-[11px] font-medium text-gray-500">{isMac ? "⌘" : "Ctrl"} K</kbd>
          </button>
          <Button variant="ghost" size="icon" onClick={onOpenJump} aria-label="Quick search" className="md:hidden"><Search className="h-5 w-5 text-gray-600" /></Button>
          <span className="hidden items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-gray-600 sm:flex" role="status">
            <span className={cn("h-2 w-2 rounded-full", color, status === "connected" && "animate-pulse")} /> {label}
          </span>
          <Alerts alerts={alerts} dismiss={dismiss} />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button aria-label="Account menu" className="ml-1 flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-ht_primary to-orange-600 text-sm font-bold text-white shadow-md shadow-orange-600/20 outline-none ring-offset-2 focus-visible:ring-2 focus-visible:ring-ht_primary">
                {(user?.userName || "A").charAt(0).toUpperCase()}
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-60 p-1">
              <div className="px-3 py-2.5">
                <p className="truncate text-sm font-semibold text-gray-900">{user?.userName}</p>
                <p className="truncate text-xs text-gray-500">{user?.email}</p>
                <p className="mt-2 flex items-center gap-1.5 text-xs text-gray-500 sm:hidden"><span className={cn("h-2 w-2 rounded-full", color)} /> {label}</p>
              </div>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => navigate("/")} className="cursor-pointer gap-2 py-2.5"><Store className="h-4 w-4" /> View store</DropdownMenuItem>
              <DropdownMenuItem onClick={leave} disabled={isSigningOut} className="cursor-pointer gap-2 py-2.5 text-red-600 focus:text-red-700"><LogOut className="h-4 w-4" /> {isSigningOut ? "Logging out..." : "Logout"}</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
