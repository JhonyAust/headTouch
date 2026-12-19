import { useId, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const roomy = "h-12 rounded-xl border-slate-200 bg-slate-50 pl-11 transition-colors focus-visible:border-ht_primary focus-visible:bg-white focus-visible:ring-4 focus-visible:ring-ht_primary/15 focus-visible:ring-offset-0";

/** Labelled text field. Password fields get a button that shows what was typed. An icon gives it the roomier sign-in look. */
export default function TextField({ label, type = "text", hint, icon: Icon, className = "h-11", ...props }) {
  const id = useId();
  const [revealed, setRevealed] = useState(false);
  const isPassword = type === "password";
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <div className="group relative">
        {Icon && <Icon className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-ht_primary" />}
        <Input id={id} type={isPassword && revealed ? "text" : type} className={`${Icon ? roomy : className} ${isPassword ? "pr-11" : ""}`} {...props} />
        {isPassword && (
          <button type="button" onClick={() => setRevealed(!revealed)} aria-label={revealed ? "Hide password" : "Show password"} className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-gray-500 hover:text-gray-800">
            {revealed ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        )}
      </div>
      {hint && <p className="text-xs text-gray-500">{hint}</p>}
    </div>
  );
}
