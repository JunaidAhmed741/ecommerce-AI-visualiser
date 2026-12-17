import "server-only";
import { and, eq, gte, lte, ne, sql } from "drizzle-orm";
import { db } from "@/db";
import { bookings, products, type OrderItem } from "@/db/schema";
import { seedRows } from "@/lib/catalog";
import { genRef } from "@/lib/pricing";
import { CAPACITY, inWindow, slotsFor, type Booked, type Slot, remaining } from "@/lib/schedule";

let seeding: Promise<void> | null = null;

export function ensureSeed() {
  if (!seeding) {
    seeding = (async () => {
      const [{ count }] = await db.select({ count: sql<number>`count(*)::int` }).from(products);
      if (count === 0) {
        await db.insert(products).values(seedRows).onConflictDoNothing();
      }
    })().catch((e) => {
      seeding = null;
      throw e;
    });
  }
  return seeding;
}

export async function getProducts() {
  await ensureSeed();
  return db.select().from(products).orderBy(products.id);
}

export async function getProduct(slug: string) {
  await ensureSeed();
  const rows = await db.select().from(products).where(eq(products.slug, slug)).limit(1);
  return rows[0] ?? null;
}

export async function getBooked(from: string, to: string): Promise<Booked> {
  const rows = await db
    .select({ date: bookings.date, slot: bookings.slot })
    .from(bookings)
    .where(and(gte(bookings.date, from), lte(bookings.date, to), ne(bookings.status, "cancelled")));
  const out: Booked = {};
  for (const r of rows) {
    out[r.date] ??= { morning: 0, afternoon: 0 };
    if (r.slot === "morning" || r.slot === "fullday") out[r.date].morning++;
    if (r.slot === "afternoon" || r.slot === "fullday") out[r.date].afternoon++;
  }
  return out;
}

export type BookingInput = {
  orderReference?: string | null;
  name: string;
  email: string;
  phone: string;
  address: Record<string, string>;
  date: string;
  slot: Slot;
  items: OrderItem[];
  notes?: string | null;
};

export class BookingError extends Error {}

export async function createBooking(input: BookingInput) {
  const items = input.items.filter((i) => i.install);
  const minutes = items.reduce((s, i) => s + i.installMinutes * i.qty, 0);
  const installTotal = items.reduce((s, i) => s + i.installFee * i.qty, 0);
  if (items.length === 0) throw new BookingError("Select at least one product to install.");
  if (!inWindow(input.date)) throw new BookingError("That date is outside the bookable window.");
  if (!slotsFor(input.date, minutes).includes(input.slot)) throw new BookingError("That time slot is not available for your selection.");
  const booked = await getBooked(input.date, input.date);
  if (remaining(booked, input.date, input.slot) <= 0) throw new BookingError("Sorry, that slot has just been taken. Please choose another.");
  const reference = genRef("BK");
  await db.insert(bookings).values({
    reference,
    orderReference: input.orderReference ?? null,
    name: input.name,
    email: input.email,
    phone: input.phone,
    address: input.address,
    date: input.date,
    slot: input.slot,
    items,
    estMinutes: minutes,
    installTotal,
    notes: input.notes ?? null,
  });
  return { reference, minutes, installTotal };
}

export { CAPACITY };
