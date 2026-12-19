import Reveal from "@/components/common/Reveal";

/** White card with a titled header, used on the checkout and confirmation pages. */
export default function Panel({ icon: Icon, title, children }) {
  return (
    <Reveal as="section" className="card-soft overflow-hidden rounded-3xl">
      <header className="flex items-center gap-3 px-5 pt-5 sm:px-7 sm:pt-7">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50"><Icon className="h-5 w-5 text-ht_primary" /></span>
        <h2 className="text-lg font-bold text-ink">{title}</h2>
      </header>
      <div className="p-5 sm:p-7">{children}</div>
    </Reveal>
  );
}
