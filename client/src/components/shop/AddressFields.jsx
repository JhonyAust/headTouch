import { Building2, FileText, Hash, MapPin, Phone, User } from "lucide-react";
import IconField from "./IconField";

/** `autoComplete` lets phones fill in the whole address with one tap. `errors` maps a field name to its message. */
export default function AddressFields({ form, onChange, errors = {}, onBlur, notesLabel = "Order Notes (Optional)" }) {
  const field = (name) => ({
    name,
    value: form[name],
    error: errors[name],
    onBlur: () => onBlur?.(name),
    onChange: (event) => onChange({ ...form, [name]: event.target.value }),
  });
  return (
    <>
      <IconField icon={User} label="Full Name" required autoComplete="name" {...field("name")} />
      <IconField icon={Phone} label="BD Mobile Number" required type="tel" inputMode="tel" autoComplete="tel" {...field("phone")} />
      <IconField icon={MapPin} label="Street Address" required autoComplete="street-address" {...field("address")} />
      <div className="grid grid-cols-2 gap-4">
        <IconField icon={Building2} label="City" required autoComplete="address-level2" {...field("city")} />
        <IconField icon={Hash} label="Post Code" required inputMode="numeric" autoComplete="postal-code" {...field("pincode")} />
      </div>
      <IconField icon={FileText} label={notesLabel} multiline {...field("notes")} />
    </>
  );
}
