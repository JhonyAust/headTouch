import CapArt from "./CapArt";

/** Shown where a list has nothing in it yet. The children are the next step. */
export default function EmptyMessage({ title, text, children }) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-4 py-14 text-center">
      <CapArt className="mb-6 w-44 text-slate-300" />
      <h2 className="mb-2 text-xl font-bold text-ink sm:text-2xl">{title}</h2>
      <p className="mb-7 text-sm leading-relaxed text-slate-500">{text}</p>
      {children}
    </div>
  );
}
