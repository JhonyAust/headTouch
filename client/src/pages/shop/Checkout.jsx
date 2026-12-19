import { useEffect, useMemo, useRef, useState } from "react";
import { Banknote, Check, ChevronDown, Lock, Minus, Package, Plus, ShoppingBag, Trash2, Truck } from "lucide-react";
import { useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import SmartImage from "@/components/common/SmartImage";
import AddressFields from "@/components/shop/AddressFields";
import CouponBox from "@/components/shop/CouponBox";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "@/components/ui/use-toast";
import { shippingOptions } from "@/config";
import { useAuth } from "@/hooks/useAuth";
import { useCart } from "@/hooks/useCart";
import { addressErrors, cleanPhone, emptyAddress, toAddressForm } from "@/lib/customer";
import { deliveryWindow } from "@/lib/delivery";
import { plural, sellingPrice, taka } from "@/lib/format";
import { cn } from "@/lib/utils";
import { trackInitiateCheckout } from "@/lib/pixel";
import { useCreateOrderMutation, useGetAddressesQuery, useSaveAddressMutation } from "@/services/api";
import { errorMessage } from "@/services/baseQuery";
import { clearGuestCart, repriceGuestCart } from "@/store/guestSlice";

const money = (value) => Math.round(value * 100) / 100;

/** Cart, then details, then the confirmation page. */
function Steps() {
  const steps = ["Cart", "Details", "Done"];
  return (
    <ol className="flex items-center gap-2 text-xs font-medium sm:text-sm" aria-label="Checkout progress">
      {steps.map((step, index) => (
        <li key={step} className="flex items-center gap-2">
          <span className={cn("flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold", index === 0 ? "bg-green-600 text-white" : index === 1 ? "bg-ink text-white" : "bg-gray-200 text-gray-500")}>
            {index === 0 ? <Check className="h-3.5 w-3.5" /> : index + 1}
          </span>
          <span className={index === 1 ? "text-ink" : "text-gray-500"} aria-current={index === 1 ? "step" : undefined}>{step}</span>
          {index < steps.length - 1 && <span className="h-px w-6 bg-gray-300 sm:w-10" aria-hidden="true" />}
        </li>
      ))}
    </ol>
  );
}

/** Numbered form section; the number turns into a tick once the section is complete. */
function Section({ number, title, done, children }) {
  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-7">
      <h2 className="mb-5 flex items-center gap-3 text-lg font-semibold text-ink">
        <span className={cn("flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-bold transition-colors", done ? "bg-green-600 text-white" : "bg-ink text-white")}>
          {done ? <Check className="h-4 w-4" /> : number}
        </span>
        {title}
      </h2>
      {children}
    </section>
  );
}

function Option({ checked, onSelect, title, detail, price, icon: Icon, name, value }) {
  return (
    <label className={cn("flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition-colors", checked ? "border-ink bg-[#FAFAF9] ring-1 ring-ink" : "border-gray-300 hover:border-gray-400")}>
      <input type="radio" name={name} value={value} checked={checked} onChange={onSelect} className="h-4 w-4 shrink-0 accent-ink" />
      {Icon && <Icon className="h-5 w-5 shrink-0 text-gray-500" />}
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold text-ink">{title}</span>
        {detail && <span className="block text-xs text-gray-600 sm:text-sm">{detail}</span>}
      </span>
      {price && <span className="whitespace-nowrap text-sm font-semibold text-ink">{price}</span>}
    </label>
  );
}

function SummaryItem({ item }) {
  const { setQuantity, remove } = useCart();
  return (
    <li className="flex gap-3 py-3">
      <div className="relative h-16 w-16 shrink-0 rounded-xl border border-gray-200 bg-[#F5F5F3]">
        <SmartImage src={item.image} alt={item.title} size="thumb" className="h-full w-full rounded-xl object-contain p-1 mix-blend-multiply" />
        <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-ink px-1 text-[11px] font-bold text-white">{item.quantity}</span>
      </div>
      <div className="min-w-0 flex-1">
        <p className="line-clamp-2 text-sm font-medium leading-5 text-ink">{item.title}</p>
        <div className="mt-1.5 flex items-center gap-1">
          <button type="button" aria-label={`Decrease ${item.title}`} disabled={item.quantity <= 1} onClick={() => setQuantity(item, item.quantity - 1)} className="flex h-7 w-7 items-center justify-center rounded-lg border border-gray-300 text-gray-700 disabled:text-gray-300"><Minus className="h-3 w-3" /></button>
          <button type="button" aria-label={`Increase ${item.title}`} onClick={() => setQuantity(item, item.quantity + 1)} className="flex h-7 w-7 items-center justify-center rounded-lg border border-gray-300 text-gray-700"><Plus className="h-3 w-3" /></button>
          <button type="button" aria-label={`Remove ${item.title}`} onClick={() => remove(item)} className="ml-1 flex h-7 w-7 items-center justify-center rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-600"><Trash2 className="h-3.5 w-3.5" /></button>
        </div>
      </div>
      <p className="shrink-0 text-sm font-semibold text-ink">{taka(sellingPrice(item) * item.quantity)}</p>
    </li>
  );
}

function Totals({ subtotal, shipping, coupon, discount, total, count }) {
  return (
    <dl className="space-y-2.5 text-sm">
      <div className="flex justify-between"><dt className="text-gray-600">Subtotal · {plural(count, "item")}</dt><dd className="font-medium text-ink">{taka(subtotal)}</dd></div>
      <div className="flex justify-between"><dt className="text-gray-600">Delivery · {shipping.label}</dt><dd className="font-medium text-ink">{taka(shipping.price)}</dd></div>
      {coupon && <div className="flex justify-between text-green-700"><dt>Coupon {coupon.code}</dt><dd className="font-medium">−{taka(discount)}</dd></div>}
      <div className="flex items-baseline justify-between border-t border-gray-200 pt-3">
        <dt className="text-base font-semibold text-ink">Total</dt>
        <dd className="text-2xl font-bold tracking-tight text-ink" aria-live="polite">{taka(total)}</dd>
      </div>
    </dl>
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
  const [touched, setTouched] = useState({});
  const [rememberAddress, setRememberAddress] = useState(false);
  const [shipping, setShipping] = useState(shippingOptions[0]);
  const [coupon, setCoupon] = useState(null);
  const [summaryOpen, setSummaryOpen] = useState(false);

  const count = items.reduce((sum, item) => sum + item.quantity, 0);
  const discount = coupon ? money((subtotal * coupon.discountPercentage) / 100) : 0;
  const total = money(subtotal + shipping.price - discount);
  const savedAddress = addresses?.[0];
  const errors = useMemo(() => addressErrors(form), [form]);
  const addressDone = Object.keys(errors).length === 0;
  // Messages appear once a field has been left, or after trying to place the order.
  const shownErrors = Object.fromEntries(Object.entries(errors).filter(([field]) => touched[field] || touched.all));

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
    if (!items.length) return toast({ title: "Your cart is empty", variant: "destructive" });
    if (!addressDone) {
      setTouched({ all: true });
      document.querySelector("[aria-invalid=true]")?.focus();
      return toast({ title: "Please check your delivery details", variant: "destructive" });
    }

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

  if (!items.length) {
    return (
      <div className="mt-16 flex min-h-[70vh] flex-col items-center justify-center px-6 text-center sm:mt-0">
        <span className="mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-[#F5F5F3]"><Package className="h-9 w-9 text-gray-400" /></span>
        <h1 className="text-2xl font-bold text-ink">Your cart is empty</h1>
        <p className="mt-2 max-w-sm text-gray-600">Add a cap or two, then come back here to place your order.</p>
        <Button asChild variant="shine" className="mt-6 h-12 rounded-xl px-8 font-semibold"><Link to="/products">Browse products</Link></Button>
      </div>
    );
  }

  const placeButton = (
    <Button type="submit" form="checkout" variant="shine" disabled={isPlacing} className="h-14 w-full gap-2 rounded-xl text-base font-semibold">
      {isPlacing ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" /> : <Lock className="h-4 w-4" />}
      {isPlacing ? "Placing order..." : `Place order · ${taka(total)}`}
    </Button>
  );
  const summaryBody = (
    <>
      <ul className="divide-y divide-gray-100">{items.map((item) => <SummaryItem key={item.productId} item={item} />)}</ul>
      <div className="mt-3 border-t border-gray-200 pt-4"><CouponBox coupon={coupon} saved={discount} onChange={setCoupon} /></div>
      <div className="mt-5"><Totals subtotal={subtotal} shipping={shipping} coupon={coupon} discount={discount} total={total} count={count} /></div>
    </>
  );

  return (
    <div className="mt-16 min-h-screen bg-[#FAFAF9] pb-16 sm:mt-0">
      <div className="border-b border-gray-200 bg-white">
        <div className="container mx-auto flex max-w-6xl flex-col gap-3 px-4 py-5 sm:flex-row sm:items-center sm:justify-between sm:py-6">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">Checkout</h1>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-gray-600"><Lock className="h-3.5 w-3.5" /> Secure checkout · Cash on delivery</p>
          </div>
          <Steps />
        </div>
      </div>

      {/* Phones: the order summary folds away at the top, like on large stores */}
      <div className="border-b border-gray-200 bg-white lg:hidden">
        <button type="button" onClick={() => setSummaryOpen(!summaryOpen)} aria-expanded={summaryOpen} className="container mx-auto flex items-center justify-between px-4 py-4">
          <span className="flex items-center gap-2 text-sm font-medium text-ink">
            <ShoppingBag className="h-4 w-4" /> {summaryOpen ? "Hide" : "Show"} order summary
            <ChevronDown className={cn("h-4 w-4 transition-transform", summaryOpen && "rotate-180")} />
          </span>
          <span className="text-lg font-bold text-ink">{taka(total)}</span>
        </button>
        {summaryOpen && <div className="container mx-auto px-4 pb-5">{summaryBody}</div>}
      </div>

      <div className="container mx-auto max-w-6xl px-4 py-6 sm:py-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-8">
          <form id="checkout" onSubmit={placeOrder} noValidate className="min-w-0 space-y-5">
            <Section number={1} title="Delivery address" done={addressDone}>
              <div className="space-y-4">
                <AddressFields form={form} onChange={setForm} errors={shownErrors} onBlur={(field) => setTouched((current) => ({ ...current, [field]: true }))} />
                {user && (
                  <label className="flex cursor-pointer items-center gap-3 text-sm text-gray-700">
                    <Checkbox checked={rememberAddress} onCheckedChange={(checked) => setRememberAddress(checked === true)} />
                    Save this address for next time
                  </label>
                )}
                {!user && <p className="text-sm text-gray-600">Ordering as a guest. You can create an account later to track your orders.</p>}
              </div>
            </Section>

            <Section number={2} title="Delivery" done>
              <div className="space-y-3" role="radiogroup" aria-label="Delivery area">
                {shippingOptions.map((option) => (
                  <Option
                    key={option.id}
                    name="shipping"
                    value={option.id}
                    checked={shipping.id === option.id}
                    onSelect={() => setShipping(option)}
                    icon={Truck}
                    title={option.label}
                    detail={deliveryWindow(option) ? `Arrives ${deliveryWindow(option)}` : option.description}
                    price={taka(option.price)}
                  />
                ))}
              </div>
            </Section>

            <Section number={3} title="Payment" done>
              <Option name="payment" value="cod" checked onSelect={() => {}} icon={Banknote} title="Cash on delivery" detail="Pay in cash when your order arrives" />
              <p className="mt-4 text-xs leading-relaxed text-gray-500">
                By placing your order you agree to our <Link to="/terms" className="underline hover:text-ink">Terms &amp; Conditions</Link>. Your details are used only to deliver your order.
              </p>
            </Section>

            <div className="lg:hidden">
              {placeButton}
              <p className="mt-3 text-center text-xs text-gray-500">You pay {taka(total)} in cash on delivery</p>
            </div>
          </form>

          <aside className="hidden min-w-0 lg:block">
            <div className="sticky top-24 rounded-2xl border border-gray-200 bg-white p-6">
              <h2 className="mb-1 text-lg font-semibold text-ink">Order summary</h2>
              {summaryBody}
              <div className="mt-6">{placeButton}</div>
              <ul className="mt-5 grid grid-cols-3 gap-2 border-t border-gray-100 pt-5 text-center text-[11px] font-medium text-gray-600">
                <li><Lock className="mx-auto mb-1 h-4 w-4 text-ink" /> Secure</li>
                <li><Banknote className="mx-auto mb-1 h-4 w-4 text-ink" /> Cash on delivery</li>
                <li><Truck className="mx-auto mb-1 h-4 w-4 text-ink" /> Nationwide</li>
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
