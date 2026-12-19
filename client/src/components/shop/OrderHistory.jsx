import { useState } from "react";
import { Calendar, Eye } from "lucide-react";
import { Link } from "react-router-dom";
import LoadError from "@/components/common/LoadError";
import StatusBadge from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import { formatDate, shortId, taka } from "@/lib/format";
import EmptyMessage from "./EmptyMessage";
import OrderDetailsDialog from "./OrderDetailsDialog";

export default function OrderHistory({ orders = [], isLoading, isError, onRetry }) {
  const [selected, setSelected] = useState(null);

  if (isError) return <LoadError title="Could not load your orders" onRetry={onRetry} />;
  if (isLoading) {
    return <div className="space-y-4" aria-label="Loading orders">{[1, 2, 3].map((row) => <div key={row} className="h-28 animate-pulse rounded-xl bg-slate-100" />)}</div>;
  }
  if (!orders.length) {
    return (
      <EmptyMessage title="No Orders Yet" text="Your orders will appear here.">
        <Button asChild variant="shine" className="h-11 rounded-full px-7 font-semibold"><Link to="/products">Start Shopping</Link></Button>
      </EmptyMessage>
    );
  }
  return (
    <>
      <ul className="space-y-4">
        {orders.map((order) => (
          <li key={order._id} className="flex flex-col justify-between gap-4 card-lift rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 md:flex-row md:items-center">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-gray-600">
                <span className="font-semibold">Order ID: <span className="font-mono font-bold text-ink">#{shortId(order._id)}</span></span>
                <span className="flex items-center gap-2"><Calendar className="h-4 w-4 text-gray-400" /> {formatDate(order.orderDate)}</span>
              </div>
              <div className="flex flex-wrap items-center gap-4">
                <StatusBadge status={order.orderStatus} />
                <span className="text-2xl font-bold text-gray-900">{taka(order.totalAmount)}</span>
              </div>
            </div>
            <Button variant="navy" onClick={() => setSelected(order)} className="h-11 gap-2 rounded-full px-6"><Eye className="h-4 w-4" /> View Details</Button>
          </li>
        ))}
      </ul>
      <OrderDetailsDialog order={selected} onClose={() => setSelected(null)} />
    </>
  );
}
