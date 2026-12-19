import { useId } from "react";

/** Text field with an icon and a placeholder. The label is read aloud by screen readers. */
export default function IconField({ icon: Icon, label, multiline, required, className = "", ...props }) {
  const id = useId();
  const Field = multiline ? "textarea" : "input";
  return (
    <div className={`group relative min-w-0 ${className}`}>
      <label htmlFor={id} className="sr-only">{label}</label>
      <Icon className={`pointer-events-none absolute left-4 h-4 w-4 text-gray-400 transition-colors group-focus-within:text-ht_primary ${multiline ? "top-4" : "top-1/2 -translate-y-1/2"}`} />
      <Field
        id={id}
        required={required}
        placeholder={required ? `${label} *` : label}
        rows={multiline ? 3 : undefined}
        className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm outline-none transition-all hover:border-slate-300 focus:border-ht_primary focus:bg-white focus:ring-4 focus:ring-ht_primary/15"
        {...props}
      />
    </div>
  );
}
