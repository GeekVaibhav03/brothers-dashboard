export const startOfToday = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
export const weekStart = () => { const d = startOfToday(); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d; }; // Monday
export const daysAgo = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return d; };

// True when a log was created at or after `since` (null means no limit)
export const inPeriod = (log, since) => !since || new Date(log.created_at) >= since;

// True when a log falls inside an inclusive date range.
// from/to are "YYYY-MM-DD" strings from a date input; "" means open-ended.
export function inDateRange(log, from, to) {
  const t = new Date(log.created_at);
  if (from && t < new Date(`${from}T00:00:00`)) return false;
  if (to && t > new Date(`${to}T23:59:59.999`)) return false;
  return true;
}
