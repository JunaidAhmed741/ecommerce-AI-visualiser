import { NextResponse } from "next/server";
import { inArray } from "drizzle-orm";
import { db } from "@/db";
import { products, type OrderItem } from "@/db/schema";
import { BookingError, createBooking, ensureSeed } from "@/lib/data";
import { unitPrice } from "@/lib/pricing";
import type { Slot } from "@/lib/schedule";

export const dynamic = "force-dynamic";

type Body = {
  name: string; email: string; phone: string;
  address: Record<string, string>;
  date: string; slot: Slot; notes?: string;
  items: { productId: number; finish: string; size: string; qty: number }[];
};

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: Request) {
  try {
    const b = (await req.json()) as Body;
    if (!b.name?.trim() || !emailRe.test(b.email ?? "") || !b.phone?.trim()) {
      return NextResponse.json({ error: "Please provide your name, a valid email and phone number." }, { status: 400 });
    }
    if (!b.address?.line1?.trim() || !b.address?.town?.trim() || !b.address?.county?.trim() || !b.address?.eircode?.trim()) {
      return NextResponse.json({ error: "Please provide the full installation address including Eircode." }, { status: 400 });
    }
    if (!Array.isArray(b.items) || b.items.length === 0) {
      return NextResponse.json({ error: "Select at least one product to install." }, { status: 400 });
    }
    await ensureSeed();
    const ids = [...new Set(b.items.map((i) => Number(i.productId)))];
    const rows = await db.select().from(products).where(inArray(products.id, ids));
    const items: OrderItem[] = [];
    for (const i of b.items) {
      const p = rows.find((r) => r.id === Number(i.productId));
      if (!p || !p.installable) continue;
      const f = p.finishes.find((x) => x.name === i.finish) ?? p.finishes[0];
      const s = p.sizes.find((x) => x.name === i.size) ?? p.sizes[0];
      items.push({
        productId: p.id, slug: p.slug, name: p.name, kind: p.kind,
        finish: f.name, finishHex: f.hex, size: s.name,
        qty: Math.max(1, Math.min(10, Number(i.qty) || 1)),
        unitPrice: unitPrice(p, f.name, s.name),
        install: true, installFee: p.installFee, installMinutes: p.installMinutes,
      });
    }
    const res = await createBooking({
      name: b.name.trim(), email: b.email.trim(), phone: b.phone.trim(),
      address: b.address, date: b.date, slot: b.slot, items, notes: b.notes ?? null,
    });
    return NextResponse.json({ ok: true, ...res });
  } catch (e) {
    if (e instanceof BookingError) return NextResponse.json({ error: e.message }, { status: 409 });
    console.error(e);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
