import { useState } from "react";
import { Check, ChevronDown, Info, Package, Star, Truck } from "lucide-react";
import Reveal from "@/components/common/Reveal";
import { shippingOptions } from "@/config";
import { taka } from "@/lib/format";
import ReviewSection from "./ReviewSection";

const extraInfo = [
  ["Style", "Classic Bangladeshi streetwear"],
  ["Material", "Durable cotton blend, good for all seasons"],
  ["Design", "Embroidered flag and bold typography for deshi pride"],
  ["Fit", "One size fits most, with an adjustable strap at the back"],
  ["Perfect For", "Everyday wear, cricket matches, rallies, or just repping your roots"],
];
const shippingFacts = [...shippingOptions.map(({ label, price }) => [label, taka(price)]), ["Delivery Time", "2–4 business days"]];
const guarantees = ["All products are quality-checked before dispatch", "Easy return within 24 hours for damaged products"];

function Description({ product, isLoading }) {
  if (!product.description) {
    return isLoading ? (
      <div className="space-y-3" aria-label="Loading description">
        {["w-full", "w-5/6", "w-2/3"].map((width) => <div key={width} className={`h-4 animate-pulse rounded bg-slate-100 ${width}`} />)}
      </div>
    ) : (
      <p className="py-6 text-center text-gray-500">No description available.</p>
    );
  }
  // Written by the store's admins, who may use simple HTML such as links and bold text.
  return (
    <div
      className="whitespace-pre-line break-words leading-relaxed text-gray-700 [&_a]:text-blue-600 [&_a]:underline"
      dangerouslySetInnerHTML={{ __html: product.description }}
    />
  );
}

function ShippingInfo() {
  return (
    <div className="space-y-6">
      <dl className="grid grid-cols-1 gap-3 md:grid-cols-3 md:gap-4">
        {shippingFacts.map(([label, value]) => (
          <div key={label} className="flex items-center justify-between rounded-lg border border-gray-200 bg-slate-50 p-4 md:block md:p-6">
            <dt className="text-sm font-medium text-gray-600 md:mb-1 md:text-xs">{label}</dt>
            <dd className="font-bold text-gray-900 md:text-xl">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="rounded-xl border border-green-200 bg-green-50 p-4 md:p-6">
        <h3 className="mb-3 font-bold text-green-900">Our Guarantee</h3>
        <ul className="space-y-2">
          {guarantees.map((text) => <li key={text} className="flex items-start gap-2 text-sm text-green-800"><Check className="mt-0.5 h-4 w-4 shrink-0" /> {text}</li>)}
        </ul>
      </div>
    </div>
  );
}

/** Tabs on large screens and folding sections on small ones, from the same content. */
export default function ProductDetailsTabs({ product, reviews, isLoading }) {
  const [tab, setTab] = useState("description");
  const [opened, setOpened] = useState({ description: true });

  const sections = [
    { id: "description", label: "Description", icon: Package, content: <Description product={product} isLoading={isLoading} /> },
    { id: "reviews", label: "Reviews", icon: Star, count: reviews.length, content: <ReviewSection productId={product._id} reviews={reviews} /> },
    {
      id: "additional", label: "Additional Info", icon: Info,
      content: (
        <dl className="grid gap-3">
          {extraInfo.map(([label, value]) => (
            <div key={label} className="rounded-lg border border-gray-200 bg-slate-50 p-4 text-sm">
              <dt className="inline font-semibold text-gray-900">{label}: </dt>
              <dd className="inline text-gray-600">{value}</dd>
            </div>
          ))}
        </dl>
      ),
    },
    { id: "shipping", label: "Shipping", icon: Truck, content: <ShippingInfo /> },
  ];
  const active = sections.find((section) => section.id === tab);

  return (
    <Reveal as="section" className="mt-12">
      <div className="space-y-3 lg:hidden">
        {sections.map(({ id, label, icon: Icon, count, content }) => (
          <div key={id} className="card-soft overflow-hidden rounded-2xl">
            <button
              onClick={() => setOpened((state) => ({ ...state, [id]: !state[id] }))}
              aria-expanded={Boolean(opened[id])}
              className="flex w-full items-center gap-3 px-5 py-4 text-left"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-50"><Icon size={18} className="text-ht_primary" /></span>
              <span className="flex-1 font-semibold text-gray-900">{label}{count > 0 && ` (${count})`}</span>
              <ChevronDown size={20} className={`text-gray-400 transition-transform ${opened[id] ? "rotate-180" : ""}`} />
            </button>
            {opened[id] && <div className="animate-in fade-in border-t border-slate-100 p-5 text-sm duration-500">{content}</div>}
          </div>
        ))}
      </div>

      <div className="mx-auto hidden max-w-6xl lg:block">
        <div role="tablist" className="mx-auto mb-8 flex w-fit gap-1 rounded-full bg-slate-200/70 p-1.5">
          {sections.map(({ id, label, icon: Icon, count }) => (
            <button
              key={id}
              role="tab"
              aria-selected={tab === id}
              onClick={() => setTab(id)}
              className={`flex items-center gap-2 rounded-full px-7 py-3 text-sm font-semibold transition-all duration-300 ${tab === id ? "btn-navy" : "text-slate-600 hover:text-ink"}`}
            >
              <Icon size={18} /> {label}
              {count > 0 && <span className={`min-w-[22px] rounded-full px-2 py-0.5 text-center text-xs font-bold ${tab === id ? "bg-white text-ink" : "bg-slate-100 text-ink"}`}>{count}</span>}
            </button>
          ))}
        </div>
        <div key={tab} role="tabpanel" className="card-soft rounded-3xl p-8 animate-in fade-in slide-in-from-bottom-2 duration-500">{active.content}</div>
      </div>
    </Reveal>
  );
}
