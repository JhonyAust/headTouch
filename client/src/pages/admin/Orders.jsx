import { useMemo, useState } from "react";
import { CheckCircle, Clock, Eye, ShoppingCart, Wallet } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import ChannelBadge from "@/components/admin/ChannelBadge";
import OrderSummary from "@/components/admin/OrderSummary";
import { DataState, EmptyState, FilterTabs, PageHeader, Pagination, SearchField, Section, StatCard, StatGrid, usePagination } from "@/components/admin/ui";
import StatusBadge from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { orderStatuses } from "@/config";
import { formatDate, shortId, taka } from "@/lib/format";
import { useGetAdminOrdersQuery } from "@/services/adminApi";

const NO_ORDERS = [];
const OPEN_STATUSES = ["pending", "confirmed"];
const searchText = (order) => `${order._id} ${order.channel || ""} ${order.externalId || ""} ${order.addressInfo?.name} ${order.addressInfo?.phone} ${order.addressInfo?.city}`.toLowerCase();
const OrderLink = ({ order }) => (
  <span className="inline-flex items-center gap-2">
    <Link to={`/admin/orders/${order._id}`} className="font-mono text-sm font-semibold text-ink hover:underline">#{shortId(order._id)}</Link>
    <ChannelBadge order={order} />
  </span>
);

export default function Orders() {
  const query = useGetAdminOrdersQuery(undefined, { refetchOnMountOrArgChange: 30 });
  const orders = query.data || NO_ORDERS;
  const [search, setSearch] = useState("");
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState(() => (orderStatuses.some((entry) => entry.id === searchParams.get("status")) ? searchParams.get("status") : "all"));
  const [openId, setOpenId] = useState(null);
  const openOrder = orders.find((order) => order._id === openId);

  const stats = useMemo(() => ({
    delivered: orders.filter((order) => order.orderStatus === "delivered").length,
    open: orders.filter((order) => OPEN_STATUSES.includes(order.orderStatus)).length,
    revenue: orders.filter((order) => order.orderStatus !== "rejected").reduce((sum, order) => sum + (order.totalAmount || 0), 0),
  }), [orders]);

  const tabs = useMemo(() => [
    { id: "all", label: "All", count: orders.length },
    ...orderStatuses.map((entry) => ({ ...entry, count: orders.filter((order) => order.orderStatus === entry.id).length })),
  ], [orders]);

  const matching = useMemo(() => {
    const text = search.trim().toLowerCase().replace(/^#/, "");
    return orders.filter((order) => (status === "all" || order.orderStatus === status) && (!text || searchText(order).includes(text)));
  }, [orders, search, status]);
  const pages = usePagination(matching, 10);

  return (
    <>
      <PageHeader title="Orders" description="Manage and track all customer orders" />
      <StatGrid>
        <StatCard icon={ShoppingCart} label="Total Orders" value={orders.length} isLoading={query.isLoading} />
        <StatCard icon={CheckCircle} label="Delivered" value={stats.delivered} isLoading={query.isLoading} />
        <StatCard icon={Clock} label="Pending" value={stats.open} note="Pending and confirmed" isLoading={query.isLoading} />
        <StatCard icon={Wallet} label="Total Revenue" value={taka(stats.revenue)} note="Without rejected orders" isLoading={query.isLoading} />
      </StatGrid>

      <Section>
        <div className="flex flex-col gap-3 border-b border-gray-200 p-4 sm:px-5 xl:flex-row xl:items-center xl:justify-between">
          <FilterTabs label="Order status" options={tabs} value={status} onChange={setStatus} />
          <SearchField value={search} onChange={setSearch} placeholder="Search ID, name or phone" />
        </div>
        <DataState query={query} isEmpty={!matching.length} empty={<EmptyState icon={ShoppingCart} title="No orders found" text={orders.length ? "Try another status or search." : "Orders will appear here as soon as customers place them."} />}>
          <ul className="divide-y divide-gray-100 md:hidden">
            {pages.visible.map((order) => (
              <li key={order._id} className="space-y-3 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <OrderLink order={order} />
                    <p className="truncate text-sm text-gray-900">{order.addressInfo?.name}</p>
                    <p className="text-xs text-gray-500">{formatDate(order.orderDate)}</p>
                  </div>
                  <div className="flex flex-col items-end gap-2"><StatusBadge status={order.orderStatus} /><span className="text-sm font-semibold">{taka(order.totalAmount)}</span></div>
                </div>
                <Button variant="outline" onClick={() => setOpenId(order._id)} className="w-full gap-2"><Eye className="h-4 w-4" /> View</Button>
              </li>
            ))}
          </ul>
          <div className="hidden md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  {["Order ID", "Customer", "Date", "Status"].map((name) => <TableHead key={name}>{name}</TableHead>)}
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead><span className="sr-only">Actions</span></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pages.visible.map((order) => (
                  <TableRow key={order._id}>
                    <TableCell><OrderLink order={order} /></TableCell>
                    <TableCell><p className="max-w-[14rem] truncate font-medium text-gray-900">{order.addressInfo?.name}</p><p className="text-xs text-gray-500">{order.addressInfo?.phone}</p></TableCell>
                    <TableCell className="whitespace-nowrap text-gray-600">{formatDate(order.orderDate)}</TableCell>
                    <TableCell><StatusBadge status={order.orderStatus} /></TableCell>
                    <TableCell className="text-right font-semibold tabular-nums">{taka(order.totalAmount)}</TableCell>
                    <TableCell className="text-right"><Button variant="outline" size="sm" onClick={() => setOpenId(order._id)} className="gap-2"><Eye className="h-4 w-4" /> View</Button></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <Pagination {...pages} />
        </DataState>
      </Section>

      <Dialog open={Boolean(openOrder)} onOpenChange={(open) => !open && setOpenId(null)}>
        <DialogContent className="block overflow-y-auto overscroll-contain p-4 sm:max-w-2xl sm:p-6">
          {openOrder && (
            <>
              <DialogTitle className="mb-5 pr-8 text-lg font-semibold">Order #{shortId(openOrder._id)}</DialogTitle>
              <OrderSummary key={openOrder._id} order={openOrder} />
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
