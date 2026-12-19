import { useId } from "react";

/** Text field with an icon and a placeholder. The label is read aloud by screen readers; `error` shows under the field. */
export default function IconField({ icon: Icon, label, multiline, required, error, className = "", ...props }) {
  const id = useId();
  const Field = multiline ? "textarea" : "input";
  return (
    <div className={`min-w-0 ${className}`}>
      <div className="group relative">
        <label htmlFor={id} className="sr-only">{label}</label>
        <Icon className={`pointer-events-none absolute left-4 h-4 w-4 transition-colors group-focus-within:text-ht_primary ${error ? "text-red-500" : "text-gray-400"} ${multiline ? "top-4" : "top-1/2 -translate-y-1/2"}`} />
        <Field
          id={id}
          required={required}
          placeholder={required ? `${label} *` : label}
          rows={multiline ? 3 : undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`w-full resize-none rounded-xl border bg-white py-3 pl-11 pr-4 text-base outline-none transition-all sm:text-sm ${error ? "border-red-400 focus:border-red-500 focus:ring-4 focus:ring-red-500/10" : "border-gray-300 hover:border-gray-400 focus:border-ink focus:ring-4 focus:ring-ink/10"}`}
          {...props}
        />
      </div>
      {error && <p id={`${id}-error`} className="mt-1.5 text-xs font-medium text-red-600">{error}</p>}
    </div>
  );
}
