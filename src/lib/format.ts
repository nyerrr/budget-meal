/** Rounds to centavos so summed floats don't show up as ₱41.999999. */
export function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

/** ₱42.32 — use in tables and totals. */
export function peso(value: number): string {
  return `\u20B1${value.toFixed(2)}`;
}

/** ₱500 for whole amounts, ₱42.32 otherwise — use in chips and headings. */
export function pesoShort(value: number): string {
  return Number.isInteger(value) ? `\u20B1${value}` : peso(value);
}

/** 45 → "45m", 90 → "1h 30m". */
export function duration(minutes: number): string {
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest === 0 ? `${hours}h` : `${hours}h ${rest}m`;
}

/** Keeps ingredient quantities readable: 1250 g stays 1250 g, 7.5 g stays 7.5. */
export function quantity(value: number): string {
  return Number.isInteger(value) ? String(value) : String(Math.round(value * 10) / 10);
}
