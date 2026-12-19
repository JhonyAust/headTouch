import { Calendar, CreditCard, MapPin, Package, Phone, Truck, User, Wallet } from "lucide-react";
import SmartImage from "@/components/common/SmartImage";
import StatusBadge from "@/components/common/StatusBadge";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { formatDate, paymentLabel, taka } from "@/lib/format";

const InfoCard = ({ icon: Icon, label, children }) => (
  <div className="rounded-xl border border-gray-200 bg-slate-50 p-4">
    <dt className="mb-1 flex items-center gap-2 text-sm font-semibold text-gray-600"><Icon className="h-4 w-4 text-ink" /> {label}</dt>
    <dd className="font-bold text-gray-900">{children}</dd>
  </div>
);
const ShippingLine = ({ icon: Icon, label, children }) => (
  <div className="flex items-start gap-3">
    <Icon className="mt-0.5 h-5 w-5 shrink-0 text-ink" />
    <div className="min-w-0">
      <dt className="text-xs font-semibold uppercase text-gray-600">{label}</dt>
      <dd className="break-words font-semibold text-gray-900">{children}</dd>
    </div>
  </div>
);

export default function OrderDetailsDialog({ order, onClose }) {
  const address = order?.addressInfo || {};
  const paid = order?.paymentStatus === "paid";
  return (
    <Dialog open={Boolean(order)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="block overflow-y-auto overscroll-contain p-0 sm:max-w-[700px]">
        {order && (
          <>
            <div className="surface-navy p-6 pr-12 text-white">
              <DialogTitle className="mb-1 text-2xl font-bold">Order Details</DialogTitle>
              <p className="break-all text-sm text-white/80">Order ID: {order._id}</p>
            </div>
            <div className="space-y-6 p-4 sm:p-6">
              <div className="flex items-center justify-between rounded-2xl border border-gray-200 bg-gray-50 p-5">
                <p className="text-sm font-semibold text-gray-600">Current Status</p>
                <StatusBadge status={order.orderStatus} className="px-4 py-2 text-sm" />
              </div>
              <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <InfoCard icon={Calendar} label="Order Date">{formatDate(order.orderDate)}</InfoCard>
                <InfoCard icon={Wallet} label="Total Amount">{taka(order.totalAmount)}</InfoCard>
                <InfoCard icon={CreditCard} label="Payment Method">{paymentLabel(order.paymentMethod)}</InfoCard>
                <InfoCard icon={CreditCard} label="Payment Status"><span className={`capitalize ${paid ? "text-green-700" : "text-amber-700"}`}>{order.paymentStatus}</span></InfoCard>
              </dl>
              <div>
                <h3 className="mb-3 flex items-center gap-2 text-lg font-bold text-gray-900"><Package className="h-5 w-5 text-ink" /> Order Items</h3>
                <ul className="space-y-2">
                  {(order.cartItems || []).map((item, index) => (
                    <li key={item._id || index} className="flex items-center gap-3 rounded-lg border border-gray-200 p-3">
                      <SmartImage src={item.image} alt="" size="thumb" className="h-14 w-14 rounded object-cover" />
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-gray-900">{item.title}</p>
                        <p className="text-sm text-gray-600">Qty: {item.quantity}</p>
                      </div>
                      <span className="whitespace-nowrap font-semibold">{taka(item.price)}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="mb-3 flex items-center gap-2 text-lg font-bold text-gray-900"><Truck className="h-5 w-5 text-ink" /> Shipping Information</h3>
                <dl className="space-y-4 rounded-2xl border border-gray-200 bg-slate-50 p-5">
                  <ShippingLine icon={User} label="Recipient">{address.name}</ShippingLine>
                  <ShippingLine icon={MapPin} label="Address">{address.address}<br />{address.city}, {address.pincode}</ShippingLine>
                  <ShippingLine icon={Phone} label="Phone">{address.phone}</ShippingLine>
                  {address.notes && <ShippingLine icon={Package} label="Delivery Notes">{address.notes}</ShippingLine>}
                </dl>
              </div>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
