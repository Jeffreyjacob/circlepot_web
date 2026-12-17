// Money is always whole kobo in the API. 100 kobo = ₦1.
export function formatNaira(kobo: number): string {
  const naira = kobo / 100;
  const whole = Number.isInteger(naira);
  return (
    "₦" +
    naira.toLocaleString("en-NG", {
      minimumFractionDigits: whole ? 0 : 2,
      maximumFractionDigits: 2,
    })
  );
}

export function formatDate(value: string | Date): string {
  return new Date(value).toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Africa/Lagos",
  });
}

const lagosDay = (d: Date) =>
  d.toLocaleDateString("en-CA", { timeZone: "Africa/Lagos" });

/** Whole calendar days from today (Lagos) until the date. Negative when it has passed. */
export function daysUntil(value: string | Date): number {
  const a = Date.parse(`${lagosDay(new Date(value))}T00:00:00Z`);
  const b = Date.parse(`${lagosDay(new Date())}T00:00:00Z`);
  return Math.round((a - b) / 86_400_000);
}

export function describeDue(value: string | Date): string {
  const n = daysUntil(value);
  if (n === 0) return "Due today";
  if (n === 1) return "Due tomorrow";
  if (n > 1) return `Due in ${n} days`;
  if (n === -1) return "1 day overdue";
  return `${-n} days overdue`;
}
