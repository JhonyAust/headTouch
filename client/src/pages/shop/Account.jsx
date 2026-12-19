import { LogOut, Mail, MapPin, Package, Shield } from "lucide-react";
import { useNavigate } from "react-router-dom";
import banner from "@/assets/account.webp";
import Reveal from "@/components/common/Reveal";
import AddressBook from "@/components/shop/AddressBook";
import OrderHistory from "@/components/shop/OrderHistory";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth, useSignOut } from "@/hooks/useAuth";
import { useGetAddressesQuery, useGetMyOrdersQuery } from "@/services/api";

const tabClass = "h-full flex-1 gap-2 rounded-lg text-xs font-semibold data-[state=active]:bg-gradient-to-br data-[state=active]:from-ht_secondary data-[state=active]:to-[#23438c] data-[state=active]:text-white data-[state=active]:shadow-md md:text-sm";

function Stat({ icon: Icon, label, value, delay }) {
  return (
    <Reveal delay={delay} className="card-soft flex items-center gap-4 rounded-2xl p-4 md:p-6">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-50 md:h-12 md:w-12"><Icon className="h-5 w-5 text-ht_primary md:h-6 md:w-6" /></div>
      <div>
        <p className="text-xs font-semibold text-gray-600 md:text-sm">{label}</p>
        <p className="text-xl font-bold text-gray-900 md:text-2xl">{value}</p>
      </div>
    </Reveal>
  );
}

export default function Account() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [signOut, isSigningOut] = useSignOut();
  const orders = useGetMyOrdersQuery(user.id, { refetchOnMountOrArgChange: true });
  const { data: addresses = [] } = useGetAddressesQuery(user.id);

  const leave = async () => {
    navigate("/");
    await signOut();
  };

  return (
    <div className="mt-16 flex min-h-screen flex-col bg-slate-50 sm:mt-0">
      <div className="relative h-[280px] w-full overflow-hidden md:h-[400px]">
        <img src={banner} className="h-full w-full object-cover object-center" alt="" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a1533] via-[#11224D]/60 to-transparent" />
        <div className="absolute inset-x-0 bottom-6 p-3 md:bottom-8 md:p-8">
          <div className="container mx-auto flex items-center gap-3 px-0 md:items-end md:gap-6 md:px-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border-4 border-white/90 bg-gradient-to-br from-ht_primary to-orange-700 text-2xl shadow-xl font-bold text-white md:h-32 md:w-32 md:rounded-2xl md:text-5xl">
              {user.userName?.[0]?.toUpperCase()}
            </div>
            <div className="min-w-0 flex-1 text-white">
              <h1 className="truncate text-lg font-bold md:mb-2 md:text-4xl">{user.userName}</h1>
              <p className="flex items-center gap-2 text-xs text-white/90 md:text-sm"><Mail className="h-4 w-4 shrink-0" /> <span className="truncate">{user.email}</span></p>
            </div>
            <button onClick={leave} disabled={isSigningOut} className="flex shrink-0 items-center gap-2 rounded-full border border-white/40 bg-white/10 px-4 backdrop-blur py-2 text-sm font-semibold text-white hover:bg-black/40 md:px-6 md:py-3 md:text-base">
              <LogOut className="h-4 w-4 md:h-5 md:w-5" /> Sign Out
            </button>
          </div>
        </div>
      </div>

      <div className="container relative z-10 mx-auto -mt-6 w-full px-3 py-6 md:px-6 md:py-8">
        <div className="card-soft overflow-hidden rounded-3xl">
          <Tabs defaultValue="orders">
            <div className="border-b border-gray-200 bg-slate-50 p-2 md:p-6">
              <TabsList className="flex h-12 w-full gap-2 border border-gray-200 bg-white">
                <TabsTrigger value="orders" className={tabClass}><Package className="h-4 w-4" /> Orders</TabsTrigger>
                <TabsTrigger value="address" className={tabClass}><MapPin className="h-4 w-4" /> Addresses</TabsTrigger>
              </TabsList>
            </div>
            <div className="p-3 md:p-6">
              <TabsContent value="orders" className="mt-0">
                <h2 className="mb-4 text-lg font-bold text-gray-900 md:text-xl">Your Orders</h2>
                <OrderHistory orders={orders.data} isLoading={orders.isLoading} isError={orders.isError} onRetry={orders.refetch} />
              </TabsContent>
              <TabsContent value="address" className="mt-0">
                <h2 className="mb-4 text-lg font-bold text-gray-900 md:text-xl">Saved Addresses</h2>
                <AddressBook userId={user.id} address={addresses[0]} />
              </TabsContent>
            </div>
          </Tabs>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 md:mt-6 md:grid-cols-3 md:gap-4">
          <Stat icon={Package} label="Total Orders" value={orders.data?.length || 0} />
          <Stat icon={MapPin} delay={80} label="Saved Addresses" value={addresses.length} />
          <Stat icon={Shield} delay={160} label="Account Status" value="Active" />
        </div>
      </div>
    </div>
  );
}
