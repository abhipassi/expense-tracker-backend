// Advances a date by one occurrence of the given frequency. For monthly and
// yearly, clamps to the last day of the target month so e.g. Jan 31 ->
// Feb 28/29 instead of overflowing into March.
export function advanceDate(date, frequency) {
  const next = new Date(date);

  if (frequency === 'daily') {
    next.setUTCDate(next.getUTCDate() + 1);
    return next;
  }
  if (frequency === 'weekly') {
    next.setUTCDate(next.getUTCDate() + 7);
    return next;
  }
  if (frequency === 'monthly') {
    const day = next.getUTCDate();
    next.setUTCDate(1);
    next.setUTCMonth(next.getUTCMonth() + 1);
    const lastDayOfMonth = new Date(Date.UTC(next.getUTCFullYear(), next.getUTCMonth() + 1, 0)).getUTCDate();
    next.setUTCDate(Math.min(day, lastDayOfMonth));
    return next;
  }
  if (frequency === 'yearly') {
    next.setUTCFullYear(next.getUTCFullYear() + 1);
    return next;
  }
  throw new Error(`Unknown frequency: ${frequency}`);
}
