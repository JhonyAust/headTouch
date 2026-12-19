import { useState } from "react";
import { CheckCircle2, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { taka } from "@/lib/format";
import { useValidateCouponMutation } from "@/services/api";
import { errorMessage } from "@/services/baseQuery";

export default function CouponBox({ coupon, saved, onChange }) {
  const [code, setCode] = useState("");
  const [validate, { isLoading, error, reset }] = useValidateCouponMutation();

  const submit = async (event) => {
    event.preventDefault();
    if (coupon) {
      onChange(null);
      setCode("");
      return;
    }
    if (!code.trim()) return;
    const result = await validate(code.trim());
    if (result.data) onChange(result.data.data);
  };

  return (
    <form onSubmit={submit} className="rounded-2xl border border-dashed border-orange-300 bg-orange-50 p-4">
      <label htmlFor="coupon" className="mb-3 flex items-center gap-2 text-sm font-medium text-gray-900">
        <Tag className="h-4 w-4 text-ht_primary" /> Have a Coupon?
      </label>
      <div className="flex gap-2">
        <input
          id="coupon"
          value={coupon ? coupon.code : code}
          readOnly={Boolean(coupon)}
          onChange={(event) => { setCode(event.target.value); if (error) reset(); }}
          placeholder="Enter code"
          autoComplete="off"
          autoCapitalize="characters"
          autoCorrect="off"
          spellCheck="false"
          className="h-11 w-full min-w-0 flex-1 rounded-xl border border-orange-200 bg-white px-3 text-sm outline-none focus:border-ht_primary focus:ring-2 focus:ring-ht_primary/20"
        />
        <Button type="submit" disabled={isLoading} variant={coupon ? "outline" : "navy"} className="h-11 rounded-xl px-5">
          {coupon ? "Remove" : isLoading ? "Checking" : "Apply"}
        </Button>
      </div>
      {error && !coupon && <p className="mt-2 text-sm text-red-600" role="alert">{errorMessage(error)}</p>}
      {coupon && (
        <p className="mt-3 flex items-center gap-2 text-sm font-medium text-green-700" role="status">
          <CheckCircle2 className="h-4 w-4 shrink-0" /> {coupon.discountPercentage}% off applied. You save {taka(saved)}.
        </p>
      )}
    </form>
  );
}
