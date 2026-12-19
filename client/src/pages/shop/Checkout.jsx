import { useEffect, useRef, useState } from "react";
import { CreditCard, Package, Shield, ShoppingBag, Truck, User } from "lucide-react";
import { useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import Reveal from "@/components/common/Reveal";
import AddressFields from "@/components/shop/AddressFields";
import CartItem from "@/components/shop/CartItem";
import CouponBox from "@/components/shop/CouponBox";
import PageHero from "@/components/shop/PageHero";
import Panel from "@/components/shop/Panel";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "@/components/ui/use-toast";
import { shippingOptions } from "@/config";
import { useAuth } from "@/hooks/useAuth";
import { useCart } from "@/hooks/useCart";
import { addressProblem, cleanPhone, emptyAddress, toAddressForm } from "@/lib/customer";
import { taka } from "@/lib/format";
import { trackInitiateCheckout } from "@/lib/pixel";
import { useCreateOrderMutation, useGetAddressesQuery, useSaveAddressMutation } from "@/services/api";
import { errorMessage } from "@/services/baseQuery";
import { clearGuestCart, repriceGuestCart } from "@/store/guestSlice";

const money = (value) => Math.round(value * 100) / 100;

function PriceLine({ label, value, className = "text-gray-900" }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <dt className="font-medium text-gray-700">{label}</dt>
      <dd className={`font-semibold ${className}`}>{value}</dd>
    </div>
  );
}

function ShippingOption({ option, checked, onSelect }) {
  return (
    <label className={`flex cursor-pointer items-center justify-between gap-3 rounded-2xl border-2 p-4 transition-all duration-300 ${checked ? "border-ht_primary bg-orange-50 shadow-[0_10px_24px_-14px_rgb(238_117_26/0.7)]" : "border-slate-200 hover:border-slate-300"}`}>
      <span className="flex items-center gap-3">
        <input type="radio" name="shipping" value={option.id} checked={checked} onChange={onSelect} className="h-4 w-4 accent-ht_primary" />
        <span>
          <span className="block text-sm font-medium text-gray-900">{option.label}</span>
          <span className="block text-xs text-gray-600">{option.description}</span>
        </span>
      </span>
      <span className="whitespace-nowrap font-semibold text-ink">{taka(option.price)}</span>
    </label>
  );
}

export default function Checkout() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useAuth();
  const { items, subtotal, cartId } = useCart();
  const { data: addresses } = useGetAddressesQuery(user?.id, { skip: !user });
  const [createOrder, { isLoading: isPlacing }] = useCreateOrderMutation();
  const [saveAddress] = useSaveAddressMutation();

  const [form, setForm] = useState(emptyAddress);
  const [rememberAddress, setRememberAddress] = useState(false);
  const [shipping, setShipping] = useState(shippingOptions[0]);
  const [coupon, setCoupon] = useState(null);

  const discount = coupon ? money((subtotal * coupon.discountPercentage) / 100) : 0;
  const total = money(subtotal + shipping.price - discount);
  const savedAddress = addresses?.[0];

  // Fills in the saved address, unless the customer has already started typing.
  useEffect(() => {
    if (savedAddress) setForm((current) => (current === emptyAddress ? toAddressForm(savedAddress) : current));
  }, [savedAddress]);

  const wasTracked = useRef(false);
  useEffect(() => {
    if (wasTracked.current || !items.length) return;
    wasTracked.current = true;
    trackInitiateCheckout(items, total);
  }, [items, total]);

  const placeOrder = async (event) => {
    event.preventDefault();
    const problem = addressProblem(form) || (items.length ? null : "Your cart is empty");
    if (problem) return toast({ title: problem, variant: "destructive" });

    const address = { ...form, phone: cleanPhone(form.phone) };
    try {
      const order = await createOrder({
        cartId: cartId || undefined,
        cartItems: items.map(({ productId, title, quantity }) => ({ productId, title, quantity })),
        addressInfo: address,
        shippingType: shipping.id,
        couponCode: coupon?.code,
        totalAmount: total,
      }).unwrap();

      if (user && rememberAddress) saveAddress({ userId: user.id, addressId: savedAddress?._id, ...address });
      // The page changes first, so the emptied cart is never flashed on this one.
      navigate("/order-confirmation", { state: { order }, replace: true });
      if (!user) dispatch(clearGuestCart());
      toast({ title: "Order placed successfully", description: "Thank you for your purchase." });
    } catch (error) {
      if (error?.data?.code === "PRICE_CHANGED" && !user) dispatch(repriceGuestCart(error.data.items));
      toast({ title: errorMessage(error), variant: "destructive" });
    }
  };

  return (
    <div className="mt-16 min-h-screen bg-slate-50 sm:mt-0">
      <PageHero eyebrow="Secure Checkout" title="Complete Your Order" text="Pay in cash when your order arrives." />

      <div className="container mx-auto px-4 py-8">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 md:grid-cols-2">
          <form id="checkout" onSubmit={placeOrder} noValidate className="min-w-0 space-y-6">
            <Panel icon={User} title="Billing Details">
              <div className="space-y-4">
                <AddressFields form={form} onChange={setForm} />
                {user && (
                  <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm font-medium text-gray-700">
                    <Checkbox checked={rememberAddress} onCheckedChange={(checked) => setRememberAddress(checked === true)} />
                    Save billing details for future orders
                  </label>
                )}
              </div>
            </Panel>

            <Panel icon={Truck} title="Shipping Method">
              <div className="space-y-3" role="radiogroup" aria-label="Shipping method">
                {shippingOptions.map((option) => (
                  <ShippingOption key={option.id} option={option} checked={shipping.id === option.id} onSelect={() => setShipping(option)} />
                ))}
              </div>
            </Panel>

            <Panel icon={CreditCard} title="Payment Method">
              <div className="rounded-2xl border border-green-200 bg-green-50 p-5">
                <p className="font-semibold text-gray-900">Cash on Delivery</p>
                <p className="text-sm text-gray-600">Pay when you receive</p>
                <p className="mt-3 border-t border-green-200 pt-3 text-sm text-gray-600">
                  Your personal information will be used to process your order and enhance your experience on our website.
                </p>
              </div>
            </Panel>
          </form>

          <div className="min-w-0 space-y-6">
            <Panel icon={ShoppingBag} title="Your Order">
              {items.length ? (
                <div className="thin-scrollbar max-h-[350px] space-y-4 overflow-y-auto pr-2">
                  {items.map((item) => <CartItem key={item.productId} item={item} />)}
                </div>
              ) : (
                <div className="py-12 text-center">
                  <Package className="mx-auto mb-3 h-16 w-16 text-gray-300" />
                  <p className="mb-4 text-gray-500">Your cart is empty</p>
                  <Button asChild variant="outline"><Link to="/products">Browse products</Link></Button>
                </div>
              )}
            </Panel>

            <Reveal className="card-soft space-y-5 rounded-3xl p-5 sm:p-7">
              <CouponBox coupon={coupon} saved={discount} onChange={setCoupon} />
              <dl className="space-y-3 border-t border-gray-200 pt-4">
                <PriceLine label="Subtotal" value={taka(subtotal)} />
                <PriceLine label="Shipping" value={taka(shipping.price)} />
                {coupon && <PriceLine label="Discount" value={`-${taka(discount)}`} className="text-green-700" />}
                <div className="flex items-center justify-between border-t border-dashed border-slate-300 pt-4">
                  <dt className="text-lg font-bold text-gray-900">Total</dt>
                  <dd className="text-2xl font-bold text-ink">{taka(total)}</dd>
                </div>
              </dl>
              <Button type="submit" variant="shine" form="checkout" disabled={isPlacing || !items.length} className="h-14 w-full gap-2 rounded-2xl text-base font-semibold tracking-wide">
                {isPlacing && <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />}
                {isPlacing ? "Placing order..." : "PLACE ORDER"}
              </Button>
              <p className="flex items-center justify-center gap-2 text-xs text-gray-500"><Shield className="h-3 w-3" /> Your details are sent over an encrypted connection</p>
            </Reveal>
          </div>
        </div>
      </div>
    </div>
  );
}
