import { Heart, MapPin, PackageCheck } from "lucide-react";
import logo from "@/assets/logo-light.webp";
import CapArt from "@/components/shop/CapArt";

const perks = [
  { icon: PackageCheck, text: "Follow every order from here to your door" },
  { icon: MapPin, text: "Save your address and check out faster" },
  { icon: Heart, text: "Keep your wishlist on every device" },
];

/** Brand panel beside the form on large screens, and a short banner above it on phones. */
export default function AuthFrame({ children }) {
  return (
    <div className="flex min-h-full flex-col md:grid md:grid-cols-[0.85fr_1fr]">
      <div className="surface-navy relative overflow-hidden px-6 pb-12 pt-[max(1.5rem,env(safe-area-inset-top))] md:flex md:flex-col md:justify-between md:p-10">
        <img src={logo} width="640" height="322" alt="HeadTouch" className="h-12 w-auto self-start md:h-16" />
        <CapArt className="absolute right-10 top-5 w-32 text-white/40 md:static md:mx-auto md:my-8 md:w-64 md:text-white/80" />
        <div className="hidden md:block">
          <p className="text-2xl font-bold leading-snug">Make every look <span className="text-[#ffab6b]">legendary.</span></p>
          <div className="stitch my-6 w-16" />
          <ul className="space-y-4 text-sm text-white/80">
            {perks.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10"><Icon className="h-4 w-4 text-[#ffab6b]" /></span> {text}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="relative -mt-6 flex-1 rounded-t-3xl bg-white px-5 pb-[max(2rem,env(safe-area-inset-bottom))] pt-7 sm:px-10 md:mt-0 md:rounded-none md:py-10">
        <div className="mx-auto max-w-md">{children}</div>
      </div>
    </div>
  );
}
