import { useEffect, useRef } from "react";
import { ArrowRight, Building2, CheckCircle2, CreditCard, FileText, Hash, MapPin, Package, Phone } from "lucide-react";
import { Link, Navigate, useLocation } from "react-router-dom";
import PageHero from "@/components/shop/PageHero";
import Panel from "@/components/shop/Panel";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { shortId, taka } from "@/lib/format";
import { trackPurchase } from "@/lib/pixel";

function Detail({ icon: Icon, label, value }) {
  if (!value) return null;
  return (
    <div className="flex items-start gap-3">
      <Icon className="mt-1 h-4 w-4 shrink-0 text-gray-500" />
      <div className="min-w-0">
        <dt className="text-xs font-medium text-gray-500">{label}</dt>
        <dd className="break-words font-medium text-gray-900">{value}</dd>
      </div>
    </div>
  );
}

const trackedKey = (order) => `ht:purchase:${order._id}`;

export default function OrderConfirmation() {
  const { state } = useLocation();
  const { user } = useAuth();
  const order = state?.order;

  // Counted once per order, even when the page is reloaded.
  const isCounted = useRef(false);
  useEffect(() => {
    if (!order || isCounted.current || sessionStorage.getItem(trackedKey(order))) return;
    isCounted.current = true;
    sessionStorage.setItem(trackedKey(order), "1");
    trackPurchase(order.cartItems, order.totalAmount);
  }, [order]);

  if (!order) return <Navigate to="/" replace />;
  const { addressInfo: address, cartItems } = order;

  return (
    <div className="mt-16 min-h-screen bg-slate-50 sm:mt-0">
      <PageHero
        eyebrow="Order Received"
        title={<><CheckCircle2 className="mx-auto mb-4 h-16 w-16 text-green-400 animate-in zoom-in-50 duration-700" /> Thank You!</>}
        text="Your order has been received and is being processed"
      >
        <p className="mt-6 inline-flex items-center gap-2 rounded-full bg-white/10 px-6 py-3 font-medium text-white ring-1 ring-white/20">
          <Package className="h-5 w-5 text-[#ffab6b]" /> Order ID: #{shortId(order._id)}
        </p>
      </PageHero>
      <div className="mx-auto max-w-4xl px-4 py-8 md:py-12">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <Panel icon={MapPin} title="Shipping Details">
            <dl className="space-y-4">
              <Detail icon={MapPin} label="Address" value={address.address} />
              <Detail icon={Building2} label="City" value={address.city} />
              <Detail icon={Hash} label="Post Code" value={address.pincode} />
              <Detail icon={Phone} label="Phone" value={address.phone} />
              <Detail icon={FileText} label="Notes" value={address.notes} />
            </dl>
          </Panel>
          <Panel icon={CreditCard} title="Payment Details">
            <div className="mb-4 rounded-2xl border border-green-200 bg-green-50 p-5">
              <p className="font-semibold text-gray-900">Cash on Delivery</p>
              <p className="text-sm text-gray-600">Pay when you receive</p>
            </div>
            <p className="rounded-xl border border-gray-200 bg-slate-50 p-4 text-sm leading-relaxed text-gray-700">
              Your order will be delivered within 2-4 business days. Our delivery partner will contact you before delivery.
            </p>
          </Panel>
        </div>

        <div className="mt-6">
          <Panel icon={Package} title="Order Summary">
            <ul className="mb-6 space-y-3">
              {cartItems.map((item) => (
                <li key={item.productId} className="flex items-center justify-between gap-4 rounded-xl bg-gray-50 p-4">
                  <div className="min-w-0">
                    <p className="font-medium text-gray-900">{item.title}</p>
                    <p className="mt-1 text-sm text-gray-600">Quantity: {item.quantity}</p>
                  </div>
                  <p className="whitespace-nowrap font-semibold text-ink">{taka(item.price)} × {item.quantity}</p>
                </li>
              ))}
            </ul>
            <div className="flex items-center justify-between border-t border-dashed border-slate-300 pt-6">
              <span className="text-xl font-bold text-gray-900">Total Amount</span>
              <span className="text-3xl font-bold text-ink">{taka(order.totalAmount)}</span>
            </div>
            <Button asChild variant="navy" className="mt-6 h-12 w-full gap-2 rounded-xl font-semibold">
              <Link to={user ? "/account" : "/products"}>{user ? "View Order History" : "Continue Shopping"} <ArrowRight className="h-5 w-5" /></Link>
            </Button>
          </Panel>
        </div>
      </div>
    </div>
  );
}
