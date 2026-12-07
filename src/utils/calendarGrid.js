// Formats a picked date as its local calendar day, YYYY-MM-DD. Unlike
// toISOString() (UTC), this keeps the day the user clicked: for a user in
// IST, local midnight on the 5th is still the 4th in UTC.
export function toLocalDateKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

// Parses a saved YYYY-MM-DD key back into a local-midnight Date. Constructing
// from parts (not `new Date('YYYY-MM-DD')`, which is UTC) keeps the same day
// in every timezone.
export function parseLocalDateKey(key) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(key || ''));
  if (!m) return null;
  return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
}

// Builds the cells of a Sun-first month grid for the delivery-date picker.
// Leading nulls pad the first week up to the weekday of the 1st (0 = Sunday),
// followed by the day numbers 1..daysInMonth. Uses local-time Date
// constructors only, so the result never shifts with the timezone.
export function buildMonthGrid(year, month) {
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const lead = new Date(year, month, 1).getDay();
  return [
    ...Array(lead).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
}
