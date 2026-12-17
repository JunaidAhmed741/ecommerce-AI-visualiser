// Installation scheduling rules shared by client & server.
export type Slot = "morning" | "afternoon" | "fullday";

export const CAPACITY = 2; // installation teams per half-day
export const LEAD_DAYS = 3;
export const HORIZON_DAYS = 75;
export const FULL_DAY_THRESHOLD = 240; // minutes

export const SLOT_LABEL: Record<Slot, string> = {
  morning: "Morning · 8:30am – 12:30pm",
  afternoon: "Afternoon · 1:00pm – 5:00pm",
  fullday: "Full day · 8:30am – 5:00pm",
};

// Irish public holidays (no installations)
export const HOLIDAYS = new Set([
  "2026-01-01","2026-02-02","2026-03-17","2026-04-06","2026-05-04","2026-06-01","2026-08-03","2026-10-26","2026-12-25","2026-12-26",
  "2027-01-01","2027-02-01","2027-03-17","2027-03-29","2027-05-03","2027-06-07","2027-08-02","2027-10-25","2027-12-25","2027-12-27",
]);

export function ymd(d: Date) {
  return d.toISOString().slice(0, 10);
}
export function parseYmd(s: string) {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}
export function addDays(d: Date, n: number) {
  const x = new Date(d.getTime());
  x.setUTCDate(x.getUTCDate() + n);
  return x;
}
export function todayUtc() {
  const n = new Date();
  return new Date(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()));
}
export function firstBookable() {
  return addDays(todayUtc(), LEAD_DAYS);
}
export function lastBookable() {
  return addDays(todayUtc(), HORIZON_DAYS);
}

export function isWorkingDay(date: string) {
  const dow = parseYmd(date).getUTCDay();
  return dow !== 0 && !HOLIDAYS.has(date);
}

/** Which slots are offered on a given date for a job of `minutes` duration. */
export function slotsFor(date: string, minutes: number): Slot[] {
  if (!isWorkingDay(date)) return [];
  const saturday = parseYmd(date).getUTCDay() === 6;
  const needsFull = minutes > FULL_DAY_THRESHOLD;
  if (saturday) return needsFull ? [] : ["morning"];
  return needsFull ? ["fullday"] : ["morning", "afternoon"];
}

export type Booked = Record<string, { morning: number; afternoon: number }>;

export function remaining(booked: Booked, date: string, slot: Slot) {
  const b = booked[date] ?? { morning: 0, afternoon: 0 };
  if (slot === "morning") return CAPACITY - b.morning;
  if (slot === "afternoon") return CAPACITY - b.afternoon;
  return CAPACITY - Math.max(b.morning, b.afternoon);
}

export function inWindow(date: string) {
  return date >= ymd(firstBookable()) && date <= ymd(lastBookable());
}
