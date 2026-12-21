import { useState } from "react";
import { Calendar, CreditCard, Info, MapPin, Package, Phone, Tag, User, Wallet } from "lucide-react";
import SmartImage from "@/components/common/SmartImage";
import ChannelBadge from "./ChannelBadge";
import StatusBadge from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "@/components/ui/use-toast";
import { orderStatuses } from "@/config";
import { formatDate, paymentLabel, plural, taka } from "@/lib/format";
import { useUpdateOrderStatusMutation } from "@/services/adminApi";
import { errorMessage } from "@/services/baseQuery";
import { primaryButton } from "./ui";

const Fact = ({ icon: Icon, label, children }) => (
  <div className="rounded-lg border border-gray-200 p-3 sm:p-4">
    <dt className="flex items-center gap-1.5 text-xs text-gray-500"><Icon className="h-3.5 w-3.5" /> {label}</dt>
    <dd className="mt-1 text-sm font-semibold text-gray-900">{children}</dd>
  </div>
);
const Line = ({ icon: Icon, label, children }) => (
  <div className="flex gap-3">
    <Icon className="mt-0.5 h-4 w-4 shrink-0 text-gray-400" />
    <div className="min-w-0">
      <dt className="text-xs text-gray-500">{label}</dt>
      <dd className="break-words text-sm text-gray-900">{children}</dd>
    </div>
  </div>
);
const Title = ({ children }) => <h3 className="mb-3 text-sm font-semibold text-gray-900">{children}</h3>;

function StatusForm({ order }) {
  const [status, setStatus] = useState("");
  const [updateStatus, { isLoading }] = useUpdateOrderStatusMutation();

  const submit = async (event) => {
    event.preventDefault();
    if (!status) return;
    try {
      const { message } = await updateStatus({ id: order._id, orderStatus: status }).unwrap();
      setStatus("");
      toast({ title: message });
    } catch (error) {
      toast({ title: errorMessage(error), variant: "destructive" });
    }
  };

  return (
    <form onSubmit={submit} className="rounded-lg border border-gray-200 bg-gray-50 p-4">
      <Label htmlFor="order-status" className="mb-2 block">Update Status</Label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger id="order-status" className="h-11 bg-white"><SelectValue placeholder="Select new status" /></SelectTrigger>
          <SelectContent>
            {orderStatuses.map(({ id, label }) => <SelectItem key={id} value={id} disabled={id === order.orderStatus}>{label}</SelectItem>)}
          </SelectContent>
        </Select>
        <Button type="submit" disabled={!status || isLoading} className={`h-11 shrink-0 ${primaryButton}`}>{isLoading ? "Updating..." : "Update Order Status"}</Button>
      </div>
      {status === "delivered" && (
        <p className="mt-3 flex items-start gap-2 text-sm text-green-800"><Info className="mt-0.5 h-4 w-4 shrink-0" /> The payment will also be marked as paid.</p>
      )}
      {status === "rejected" && (
        <p className="mt-3 flex items-start gap-2 text-sm text-amber-800"><Info className="mt-0.5 h-4 w-4 shrink-0" /> The items in this order go back into stock.</p>
      )}
      {status && status !== "rejected" && order.orderStatus === "rejected" && order.stockReturned && (
        <p className="mt-3 flex items-start gap-2 text-sm text-amber-800"><Info className="mt-0.5 h-4 w-4 shrink-0" /> Reopening takes the items from stock again.</p>
      )}
    </form>
  );
}

/** Everything about one order. Used in the quick-view window and on the order's own page. */
export default function OrderSummary({ order }) {
  const { addressInfo: address = {}, cartItems = [] } = order;
  const coupon = order.couponCode && `${order.couponCode}${order.discountPercentage ? ` (${order.discountPercentage}%)` : ""}`;
  return (
    <div className="space-y-6">
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <Fact icon={Package} label="Order Status"><StatusBadge status={order.orderStatus} /></Fact>
        <Fact icon={Wallet} label="Total Amount">{taka(order.totalAmount)}</Fact>
        {order.channel && <Fact icon={Package} label="Placed On"><span className="flex flex-wrap items-center gap-2"><ChannelBadge order={order} /> {order.externalId && <span className="font-mono text-xs text-gray-600">{order.externalId}</span>}</span></Fact>}
        <Fact icon={Calendar} label="Order Date">{formatDate(order.orderDate)}</Fact>
        <Fact icon={CreditCard} label="Payment Method">{paymentLabel(order.paymentMethod)}</Fact>
        <Fact icon={CreditCard} label="Payment Status"><span className={`capitalize ${order.paymentStatus === "paid" ? "text-green-700" : "text-amber-700"}`}>{order.paymentStatus}</span></Fact>
        <Fact icon={Tag} label="Coupon">{coupon || "None"}</Fact>
      </dl>

      <StatusForm order={order} />

      <div>
        <Title>Order Items ({plural(cartItems.length, "item")})</Title>
        <ul className="divide-y divide-gray-100 rounded-lg border border-gray-200">
          {cartItems.map((item, index) => (
            <li key={item._id || index} className="flex items-center gap-3 p-3">
              <SmartImage src={item.image} alt="" size="thumb" className="h-12 w-12 rounded object-cover" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-gray-900">{item.title}</p>
                <p className="text-xs text-gray-500">{item.quantity} × {taka(item.price)}{item.size ? `, size ${item.size}` : ""}</p>
              </div>
              <span className="whitespace-nowrap text-sm font-semibold tabular-nums">{taka(item.price * item.quantity)}</span>
            </li>
          ))}
          {order.discountAmount > 0 && (
            <li className="flex justify-between p-3 text-sm font-medium text-green-700"><span>Discount</span><span>-{taka(order.discountAmount)}</span></li>
          )}
          <li className="flex justify-between p-3 text-sm font-semibold"><span>Total, with shipping</span><span>{taka(order.totalAmount)}</span></li>
        </ul>
      </div>

      <div>
        <Title>Shipping Information</Title>
        <dl className="grid gap-4 rounded-lg border border-gray-200 p-4 sm:grid-cols-2">
          <Line icon={User} label="Customer Name">{address.name || "Not given"}</Line>
          <Line icon={Phone} label="Phone Number">{address.phone ? <a href={`tel:${address.phone}`} className="font-medium text-ht_primary hover:underline">{address.phone}</a> : "Not given"}</Line>
          <Line icon={MapPin} label="Address">{address.address}<br />{address.city} - {address.pincode}</Line>
          {address.notes && <Line icon={Info} label="Delivery Notes">{address.notes}</Line>}
        </dl>
      </div>
    </div>
  );
}
