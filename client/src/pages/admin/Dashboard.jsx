import { useMemo, useState } from "react";
import {
  ArrowRight, ImageIcon, PackageCheck, PackageSearch, Plus, ShoppingBag, ShoppingCart, Tag, Truck, UserPlus, Users, Wallet,
} from "lucide-react";
import { Link } from "react-router-dom";
import { RevenueChart, StatusBreakdown } from "@/components/admin/charts";
import { DataState, EmptyState, FilterTabs, Section, StatCard, StatGrid } from "@/components/admin/ui";
import SmartImage from "@/components/common/SmartImage";
import StatusBadge from "@/components/common/StatusBadge";
import { LOW_STOCK, orderStatuses } from "@/config";
import { useAuth } from "@/hooks/useAuth";
import { formatDate, shortId, taka } from "@/lib/format";
import { useGetAdminOrdersQuery, useGetAdminProductsQuery, useGetUsersQuery } from "@/services/adminApi";

const DAY = 86_400_000;
const fresh = { refetchOnMountOrArgChange: 30 };
const RANGES = [
  { id: 7, label: "7 days" },
  { id: 30, label: "30 days" },
  { id: 90, label: "90 days" },
];
const dayFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });
const longDate = new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });

const startOfDay = (time) => {
  const date = new Date(time);
  date.setHours(0, 0, 0, 0);
  return date.getTime();
};
const timeOf = (value) => new Date(value || 0).getTime();
/** Rejected orders never brought money in, so they are left out of sales figures. */
const counts = (order) => order.orderStatus !== "rejected";
const sum = (orders) => orders.reduce((total, order) => total + (order.totalAmount || 0), 0);
const change = (now, before) => (before > 0 ? ((now - before) / before) * 100 : now > 0 ? 100 : null);

function greeting() {
  const hour = new Date().getHours();
  return hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
}

/** Daily columns for 7 and 30 days; weekly columns for 90 days, so the bars stay readable. */
function buildSeries(orders, days, today) {
  const bucket = days > 30 ? 7 : 1;
  const first = today - (days - 1) * DAY;
  const points = Array.from({ length: Math.ceil(days / bucket) }, (_, index) => {
    const start = first + index * bucket * DAY;
    const end = Math.min(start + bucket * DAY, today + DAY);
    const label = bucket === 1 ? dayFormat.format(start) : `${dayFormat.format(start)} – ${dayFormat.format(end - DAY)}`;
    return { key: start, start, end, label, short: dayFormat.format(start), revenue: 0, orders: 0 };
  });
  for (const order of orders) {
    const time = timeOf(order.orderDate);
    const point = points.find((entry) => time >= entry.start && time < entry.end);
    if (point) {
      point.revenue += order.totalAmount || 0;
      point.orders += 1;
    }
  }
  return points;
}

/** Best sellers by pieces sold in the period. */
function topProducts(orders, products) {
  const byId = new Map(products.map((product) => [product._id, product]));
  const tally = new Map();
  for (const order of orders) {
    for (const item of order.cartItems || []) {
      const entry = tally.get(item.productId) || { id: item.productId, title: item.title, image: item.image, quantity: 0, revenue: 0 };
      entry.quantity += item.quantity || 0;
      entry.revenue += (Number(item.price) || 0) * (item.quantity || 0);
      tally.set(item.productId, entry);
    }
  }
  return [...tally.values()]
    .map((entry) => ({ ...entry, image: byId.get(entry.id)?.images?.[0] || entry.image, title: byId.get(entry.id)?.title || entry.title }))
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 5);
}

const More = ({ to, children = "View all" }) => (
  <Link to={to} className="flex items-center gap-1 text-sm font-medium text-ht_primary hover:underline">{children} <ArrowRight className="h-4 w-4" /></Link>
);

const actions = [
  { label: "Add product", to: "/admin/products?new=1", icon: Plus },
  { label: "New orders", to: "/admin/orders?status=pending", icon: ShoppingBag },
  { label: "Coupons", to: "/admin/coupons", icon: Tag },
  { label: "Banners", to: "/admin/features", icon: ImageIcon },
];

export default function Dashboard() {
  const { user } = useAuth();
  const [range, setRange] = useState(30);
  const orderQuery = useGetAdminOrdersQuery(undefined, fresh);
  const productQuery = useGetAdminProductsQuery(undefined, fresh);
  const userQuery = useGetUsersQuery(undefined, fresh);

  const view = useMemo(() => {
    const orders = orderQuery.data || [];
    const products = productQuery.data || [];
    const users = userQuery.data || [];
    const today = startOfDay(Date.now());
    const from = today - (range - 1) * DAY;
    const before = from - range * DAY;
    const inRange = (time) => time >= from;
    const inPrevious = (time) => time >= before && time < from;

    const sold = orders.filter(counts);
    const current = sold.filter((order) => inRange(timeOf(order.orderDate)));
    const previous = sold.filter((order) => inPrevious(timeOf(order.orderDate)));
    const revenue = sum(current);
    const average = current.length ? revenue / current.length : 0;
    const previousAverage = previous.length ? sum(previous) / previous.length : 0;
    const newUsers = users.filter((entry) => inRange(timeOf(entry.createdAt))).length;
    const previousUsers = users.filter((entry) => inPrevious(timeOf(entry.createdAt))).length;
    const periodOrders = orders.filter((order) => inRange(timeOf(order.orderDate)));

    return {
      orders,
      products,
      users,
      revenue,
      revenueChange: change(revenue, sum(previous)),
      orderCount: current.length,
      orderChange: change(current.length, previous.length),
      average,
      averageChange: change(average, previousAverage),
      newUsers,
      userChange: change(newUsers, previousUsers),
      pending: orders.filter((order) => order.orderStatus === "pending").length,
      delivered: orders.filter((order) => order.orderStatus === "delivered").length,
      series: buildSeries(current, range, today),
      statuses: orderStatuses.map(({ id }) => ({ id, count: periodOrders.filter((order) => order.orderStatus === id).length })),
      statusTotal: periodOrders.length,
      top: topProducts(current, products),
      lowStock: products.filter((product) => product.totalStock <= LOW_STOCK).sort((a, b) => a.totalStock - b.totalStock),
    };
  }, [orderQuery.data, productQuery.data, userQuery.data, range]);

  const loadingOrders = orderQuery.isLoading;
  const period = `last ${range} days`;

  return (
    <>
      <section className="surface-navy relative mb-6 overflow-hidden rounded-3xl p-5 text-white sm:p-7">
        <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-ht_primary/30 blur-3xl" aria-hidden="true" />
        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0">
            <p className="text-sm text-white/60">{longDate.format(new Date())}</p>
            <h1 className="mt-1 truncate text-2xl font-bold tracking-tight sm:text-3xl">{greeting()}, {user?.userName?.split(" ")[0] || "Admin"}</h1>
            <p className="mt-1 text-sm text-white/70">
              {loadingOrders ? "Loading your store..." : view.pending ? `${view.pending} ${view.pending === 1 ? "order is" : "orders are"} waiting for confirmation.` : "No orders are waiting. Everything is up to date."}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:flex">
            {actions.map(({ label, to, icon: Icon }) => (
              <Link key={label} to={to} className="flex h-11 items-center justify-center gap-2 rounded-xl bg-white/10 px-4 text-sm font-medium ring-1 ring-inset ring-white/15 transition-colors hover:bg-white/20">
                <Icon className="h-4 w-4" /> {label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-lg font-semibold text-ink">Performance</h2>
        <FilterTabs label="Period" options={RANGES} value={range} onChange={setRange} />
      </div>

      <StatGrid>
        <StatCard icon={Wallet} label="Revenue" value={view.revenue} format={taka} change={view.revenueChange} note={`vs previous ${range} days`} isLoading={loadingOrders} />
        <StatCard icon={ShoppingCart} label="Orders" value={view.orderCount} change={view.orderChange} note="without rejected" tone="navy" isLoading={loadingOrders} />
        <StatCard icon={ShoppingBag} label="Average Order" value={view.average} format={taka} change={view.averageChange} tone="blue" isLoading={loadingOrders} />
        <StatCard icon={UserPlus} label="New Customers" value={view.newUsers} change={view.userChange} tone="green" isLoading={userQuery.isLoading} />
      </StatGrid>

      <div className="mb-6 grid gap-6 lg:grid-cols-3">
        <Section title="Revenue" description={`Sales in the ${period}${range > 30 ? ", by week" : ", by day"}`} className="lg:col-span-2">
          <DataState query={orderQuery} isEmpty={false} rows={4}>
            {view.revenue > 0 ? (
              <RevenueChart points={view.series} caption={`Revenue in the ${period}`} />
            ) : (
              <EmptyState icon={Wallet} title="No sales in this period" text="Choose a longer period to see earlier sales." />
            )}
          </DataState>
        </Section>
        <Section title="Order Status" description={`${view.statusTotal} orders in the ${period}`}>
          <DataState query={orderQuery} isEmpty={!view.statusTotal} rows={4} empty={<EmptyState icon={ShoppingCart} title="No orders in this period" />}>
            <StatusBreakdown counts={view.statuses} total={view.statusTotal} />
          </DataState>
        </Section>
      </div>

      <StatGrid className="md:grid-cols-4">
        <StatCard icon={Users} label="Total Users" value={view.users.length} tone="navy" isLoading={userQuery.isLoading} />
        <StatCard icon={PackageCheck} label="Total Products" value={view.products.length} tone="blue" isLoading={productQuery.isLoading} />
        <StatCard icon={PackageSearch} label="New Orders" value={view.pending} note="Waiting for confirmation" tone="amber" isLoading={loadingOrders} />
        <StatCard icon={Truck} label="Delivered Orders" value={view.delivered} note="All time" tone="green" isLoading={loadingOrders} />
      </StatGrid>

      <div className="grid gap-6 lg:grid-cols-3">
        <Section title="Recent Orders" action={<More to="/admin/orders" />} className="lg:col-span-2">
          <DataState query={orderQuery} isEmpty={!view.orders.length} empty={<EmptyState icon={ShoppingCart} title="No orders yet" />}>
            <ul className="divide-y divide-gray-100">
              {view.orders.slice(0, 6).map((order) => (
                <li key={order._id}>
                  <Link to={`/admin/orders/${order._id}`} className="flex items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-slate-50 sm:px-5">
                    <span className="flex min-w-0 items-center gap-3">
                      <span className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-sm font-semibold text-ink sm:flex">
                        {(order.addressInfo?.name || "C").trim().charAt(0).toUpperCase()}
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-medium text-gray-900">{order.addressInfo?.name || "Customer"}</span>
                        <span className="text-xs text-gray-500">#{shortId(order._id)}, {formatDate(order.orderDate)}</span>
                      </span>
                    </span>
                    <span className="flex shrink-0 flex-col items-end gap-1 sm:flex-row sm:items-center sm:gap-4">
                      <StatusBadge status={order.orderStatus} />
                      <span className="text-sm font-semibold tabular-nums sm:w-20 sm:text-right">{taka(order.totalAmount)}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </DataState>
        </Section>

        <div className="space-y-6">
          <Section title="Top Products" description={`Most pieces sold, ${period}`}>
            <DataState query={orderQuery} isEmpty={!view.top.length} rows={3} empty={<EmptyState icon={PackageCheck} title="No sales in this period" />}>
              <ol className="divide-y divide-gray-100">
                {view.top.map((product, index) => (
                  <li key={product.id || index} className="flex items-center gap-3 px-4 py-3 sm:px-5">
                    <span className="w-4 text-center text-xs font-bold text-gray-400">{index + 1}</span>
                    <SmartImage src={product.image} alt="" size="thumb" className="h-10 w-10 rounded-lg object-cover" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-gray-900">{product.title}</span>
                      <span className="text-xs text-gray-500">{taka(product.revenue)}</span>
                    </span>
                    <span className="whitespace-nowrap text-sm font-semibold tabular-nums text-ink">{product.quantity} sold</span>
                  </li>
                ))}
              </ol>
            </DataState>
          </Section>

          <Section title="Low Stock" action={<More to="/admin/products?stock=low" />}>
            <DataState query={productQuery} isEmpty={!view.lowStock.length} rows={3} empty={<EmptyState icon={PackageCheck} title="All products are well stocked" />}>
              <ul className="divide-y divide-gray-100">
                {view.lowStock.slice(0, 5).map((product) => (
                  <li key={product._id} className="flex items-center gap-3 px-4 py-3 sm:px-5">
                    <SmartImage src={product.images?.[0]} alt="" size="thumb" className="h-10 w-10 rounded-lg object-cover" />
                    <span className="min-w-0 flex-1 truncate text-sm text-gray-900">{product.title}</span>
                    <span className={`whitespace-nowrap text-sm font-semibold ${product.totalStock <= 0 ? "text-red-600" : "text-amber-700"}`}>{product.totalStock <= 0 ? "Out of stock" : `${product.totalStock} left`}</span>
                  </li>
                ))}
              </ul>
            </DataState>
          </Section>
        </div>
      </div>
    </>
  );
}
