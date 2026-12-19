import { Check } from "lucide-react";
import { passwordRules } from "@/lib/customer";

const STRENGTH = ["bg-red-500", "bg-red-500", "bg-amber-500", "bg-lime-500", "bg-green-600"];

export default function PasswordRules({ password }) {
  if (!password) return null;
  const rules = passwordRules.map(({ label, test }) => ({ label, met: test(password) }));
  const score = rules.filter((rule) => rule.met).length;
  return (
    <div className="space-y-3">
      <div className="flex gap-1.5" aria-hidden="true">
        {rules.map(({ label }, index) => <span key={label} className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${index < score ? STRENGTH[score] : "bg-slate-200"}`} />)}
      </div>
      <ul className="grid gap-x-4 gap-y-1.5 text-xs sm:grid-cols-2" aria-label="Password requirements">
        {rules.map(({ label, met }) => (
          <li key={label} className={`flex items-center gap-2 ${met ? "text-green-700" : "text-slate-500"}`}>
            <span className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full transition-colors ${met ? "bg-green-600 text-white" : "bg-slate-200 text-transparent"}`}><Check className="h-3 w-3" /></span> {label}
          </li>
        ))}
      </ul>
    </div>
  );
}
