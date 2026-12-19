/** Address form shared by checkout and the account page. */
export const emptyAddress = { name: "", phone: "", address: "", city: "", pincode: "", notes: "" };

export const toAddressForm = (saved) =>
  Object.fromEntries(Object.keys(emptyAddress).map((field) => [field, saved?.[field] || ""]));

/** Accepts 01712345678, 8801712345678 and +8801712345678, with spaces or dashes. */
export const cleanPhone = (value) => value.replace(/[\s-]/g, "");
const BD_PHONE = /^(?:\+?88)?01[3-9]\d{8}$/;

/** Returns a message when something is missing or wrong, otherwise null. */
export function addressProblem(form) {
  const missing = ["name", "phone", "address", "city", "pincode"].some((field) => !form[field].trim());
  if (missing) return "Please fill in all required fields";
  if (!BD_PHONE.test(cleanPhone(form.phone))) return "Please enter a valid BD mobile number";
  return null;
}

const REQUIRED = { name: "Enter your full name", phone: "Enter your mobile number", address: "Enter your street address", city: "Enter your city", pincode: "Enter your post code" };

/** A message for each field that is missing or wrong, for showing under the fields. */
export function addressErrors(form) {
  const errors = {};
  for (const [field, message] of Object.entries(REQUIRED)) if (!form[field]?.trim()) errors[field] = message;
  if (!errors.phone && !BD_PHONE.test(cleanPhone(form.phone))) errors.phone = "Use a BD mobile number, for example 01712345678";
  return errors;
}

export const passwordRules = [
  { label: "At least 8 characters", test: (value) => value.length >= 8 },
  { label: "One uppercase letter", test: (value) => /[A-Z]/.test(value) },
  { label: "At least one digit", test: (value) => /\d/.test(value) },
  { label: "One special character (!@#$%^&*...)", test: (value) => /[^A-Za-z0-9\s]/.test(value) },
];
export const isStrongPassword = (value) => passwordRules.every(({ test }) => test(value));
