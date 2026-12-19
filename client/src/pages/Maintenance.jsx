import { useEffect, useState } from "react";
import { Mail, Phone } from "lucide-react";
import { FaFacebookF, FaInstagram, FaTiktok } from "react-icons/fa6";
import { useDispatch } from "react-redux";
import logo from "@/assets/logo-light.webp";
import badBoys from "@/assets/drop/bad-boys.webp";
import classic from "@/assets/drop/classic.webp";
import loop from "@/assets/drop/loop.webp";
import { MAINTENANCE_DEFAULTS } from "@/config";
import { openAuthDialog } from "@/store/authDialogSlice";


const socials = [
  { icon: FaFacebookF, name: "Facebook", link: "https://www.facebook.com/profile.php?id=61579209638211" },
  { icon: FaInstagram, name: "Instagram", link: "https://www.instagram.com/headtouchbd" },
  { icon: FaTiktok, name: "TikTok", link: "https://www.tiktok.com/@headtouchbd" },
];
const caps = [
  { src: loop, alt: "Loop corduroy cap", className: "left-0 top-10 -rotate-6 sm:top-14", delay: "0s" },
  { src: classic, alt: "HeadTouch classic suede cap", className: "right-0 top-0 rotate-6", delay: "-2s" },
  { src: badBoys, alt: "Bad Boys suede cap", className: "bottom-0 left-1/2 -translate-x-1/2 rotate-2", delay: "-4s" },
];

function timeLeft(target) {
  const ms = Math.max(0, new Date(target).getTime() - Date.now());
  return { done: ms === 0, days: Math.floor(ms / 86_400_000), hours: Math.floor(ms / 3_600_000) % 24, minutes: Math.floor(ms / 60_000) % 60, seconds: Math.floor(ms / 1000) % 60 };
}

function Countdown({ launchAt }) {
  const [left, setLeft] = useState(() => timeLeft(launchAt));
  useEffect(() => {
    const timer = setInterval(() => setLeft(timeLeft(launchAt)), 1000);
    return () => clearInterval(timer);
  }, [launchAt]);
  if (left.done) return <p className="text-lg font-semibold text-ht_primary">Opening any moment now.</p>;
  const parts = [["Days", left.days], ["Hours", left.hours], ["Minutes", left.minutes], ["Seconds", left.seconds]];
  return (
    <div className="grid max-w-md grid-cols-4 gap-2 sm:gap-3" role="timer" aria-label="Time until we open">
      {parts.map(([label, value]) => (
        <div key={label} className="rounded-2xl bg-white/[0.07] px-2 py-3 text-center ring-1 ring-inset ring-white/15 backdrop-blur sm:py-4">
          <span className="block text-2xl font-bold tabular-nums sm:text-4xl">{String(value).padStart(2, "0")}</span>
          <span className="mt-1 block text-[10px] font-medium uppercase tracking-[0.18em] text-white/55 sm:text-[11px]">{label}</span>
        </div>
      ))}
    </div>
  );
}

/** Shown to shoppers while the admin has maintenance mode on. Admins can still sign in from here. */
export default function Maintenance({ settings }) {
  const dispatch = useDispatch();
  const title = settings?.title || MAINTENANCE_DEFAULTS.title;
  const message = settings?.message || MAINTENANCE_DEFAULTS.message;
  const launchAt = settings?.launchAt && new Date(settings.launchAt) > new Date() ? settings.launchAt : null;

  useEffect(() => {
    const previous = document.title;
    document.title = "HeadTouch · Something big is coming";
    const robots = Object.assign(document.createElement("meta"), { name: "robots", content: "noindex" });
    document.head.appendChild(robots);
    return () => {
      document.title = previous;
      robots.remove();
    };
  }, []);

  return (
    <div className="surface-navy relative flex min-h-dvh flex-col overflow-hidden text-white">
      <div className="pointer-events-none absolute -right-40 -top-40 h-[34rem] w-[34rem] rounded-full bg-ht_primary/25 blur-3xl" aria-hidden="true" />
      <div className="pointer-events-none absolute -bottom-48 -left-32 h-[30rem] w-[30rem] rounded-full bg-blue-500/20 blur-3xl" aria-hidden="true" />

      <header className="relative mx-auto flex w-full max-w-6xl items-center justify-between px-5 pt-[max(1.5rem,env(safe-area-inset-top))] sm:px-8">
        <img src={logo} width="640" height="322" alt="HeadTouch" className="h-10 w-auto sm:h-12" />
        <nav aria-label="Social media" className="flex gap-2">
          {socials.map(({ icon: Icon, name, link }) => (
            <a key={name} href={link} target="_blank" rel="noreferrer" aria-label={name} className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 ring-1 ring-inset ring-white/15 transition-colors hover:bg-ht_primary">
              <Icon className="h-4 w-4" />
            </a>
          ))}
        </nav>
      </header>

      <main className="relative mx-auto grid w-full max-w-6xl flex-1 items-center gap-12 px-5 py-10 sm:px-8 lg:grid-cols-[1.1fr_1fr] lg:py-16">
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 motion-reduce:animate-none">
          <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-white/80 ring-1 ring-inset ring-white/15">
            <span className="relative flex h-2 w-2">
              <span className="absolute inset-0 animate-ping rounded-full bg-ht_primary motion-reduce:hidden" />
              <span className="relative h-2 w-2 rounded-full bg-ht_primary" />
            </span>
            New collection · Coming soon
          </p>
          <h1 className="mt-6 text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
            {title}
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-white/70 sm:text-lg">{message}</p>

          <div className="mt-8">
            {launchAt ? <Countdown launchAt={launchAt} /> : <p className="text-lg font-semibold text-ht_primary">Back very soon.</p>}
          </div>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a href="https://www.instagram.com/headtouchbd" target="_blank" rel="noreferrer" className="btn-shine inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-ht_primary to-orange-600 px-6 font-semibold shadow-lg shadow-orange-900/30">
              <FaInstagram className="h-4 w-4" /> Get the first look
            </a>
            <a href="tel:+8801521203595" className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-white/10 px-6 font-medium ring-1 ring-inset ring-white/20 transition-colors hover:bg-white/15">
              <Phone className="h-4 w-4" /> +880 1521203595
            </a>
          </div>
        </div>

        <div className="relative mx-auto aspect-square w-full max-w-[26rem] lg:max-w-none" aria-label="A sneak peek of the new caps">
          {caps.map(({ src, alt, className, delay }) => (
            <figure key={alt} className={`absolute w-[56%] ${className}`}>
              <div className="maintenance-float rounded-3xl bg-white p-2 shadow-2xl shadow-black/40 ring-1 ring-white/20" style={{ animationDelay: delay }}>
                <img src={src} alt={alt} width="520" height="520" className="aspect-square w-full rounded-2xl object-contain" />
              </div>
            </figure>
          ))}
        </div>
      </main>

      <footer className="relative mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-3 border-t border-white/10 px-5 py-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] text-sm text-white/50 sm:flex-row sm:px-8">
        <p>© {new Date().getFullYear()} HeadTouch. Premium caps from Dhaka.</p>
        <div className="flex items-center gap-5">
          <a href="mailto:headtouchbd@gmail.com" className="flex items-center gap-1.5 hover:text-white"><Mail className="h-4 w-4" /> headtouchbd@gmail.com</a>
          <button type="button" onClick={() => dispatch(openAuthDialog())} className="hover:text-white">Staff sign in</button>
        </div>
      </footer>
    </div>
  );
}
