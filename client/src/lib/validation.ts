export type Errors = Record<string, string>;

export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());

export function isPhone(v: string): boolean {
  const digits = v.replace(/[^\d]/g, "");
  return /^[+\d][\d\s()\-+.]*$/.test(v.trim()) && digits.length >= 7 && digits.length <= 15;
}

/** Local-time YYYY-MM-DD for date input min attributes and comparisons. */
export function todayISO(): string {
  const d = new Date();
  const m = `${d.getMonth() + 1}`.padStart(2, "0");
  const day = `${d.getDate()}`.padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}
