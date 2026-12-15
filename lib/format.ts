export function formatDate(d: Date | string): string {
  return new Date(d).toLocaleDateString("en-KE", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatKES(amount: number): string {
  if (!amount) return "Free";
  return `KES ${amount.toLocaleString("en-KE")}`;
}

export function daysUntil(d: Date | string): number {
  const ms = new Date(d).getTime() - Date.now();
  return Math.max(0, Math.ceil(ms / 86_400_000));
}

export function startOfToday(): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}
