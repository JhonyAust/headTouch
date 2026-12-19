import Reveal from "@/components/common/Reveal";

/** Navy banner at the top of the inner pages. `large` is for pages that tell a story. */
export default function PageHero({ eyebrow, title, text, large, children }) {
  return (
    <header className={`surface-navy relative overflow-hidden px-5 text-center ${large ? "py-20 sm:py-28 md:py-36" : "py-10 sm:py-14"}`}>
      <Reveal className="relative mx-auto max-w-4xl">
        {eyebrow && <p className={`font-semibold uppercase tracking-[0.2em] text-[#ffab6b] ${large ? "mb-5 text-sm" : "mb-3 text-xs"}`}>{eyebrow}</p>}
        <h1 className={`break-words font-bold tracking-tight ${large ? "text-4xl leading-[1.1] sm:text-6xl md:text-7xl" : "text-3xl md:text-4xl"}`}>{title}</h1>
        <div className={`stitch mx-auto ${large ? "mt-8 w-32" : "mt-5 w-20"}`} />
        {text && <p className={`mx-auto max-w-2xl text-white/80 ${large ? "mt-8 text-lg md:text-2xl" : "mt-5 text-sm sm:text-base"}`}>{text}</p>}
        {children}
      </Reveal>
    </header>
  );
}
