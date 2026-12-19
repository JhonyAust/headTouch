/** Estimated delivery dates from a shipping option's "2-3 business days" text. Friday is the weekly holiday. */
const dayFormat = new Intl.DateTimeFormat("en-US", { weekday: "short", month: "short", day: "numeric" });

function addBusinessDays(start, days) {
  const date = new Date(start);
  let left = days;
  while (left > 0) {
    date.setDate(date.getDate() + 1);
    if (date.getDay() !== 5) left -= 1;
  }
  return date;
}

/** "Mon, Dec 22 – Wed, Dec 24", or null when the option has no day range. */
export function deliveryWindow(option, from = new Date()) {
  const match = option?.description?.match(/(\d+)\s*[-–]\s*(\d+)/);
  if (!match) return null;
  const [first, last] = [Number(match[1]), Number(match[2])].map((days) => dayFormat.format(addBusinessDays(from, days)));
  return first === last ? first : `${first} – ${last}`;
}
