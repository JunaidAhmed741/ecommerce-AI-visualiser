import { NextResponse } from "next/server";
import { inArray } from "drizzle-orm";
import { db } from "@/db";
import { orders, products, type OrderItem } from "@/db/schema";
import { BookingError, createBooking, ensureSeed } from "@/lib/data";
import { genRef, shippingFor, unitPrice, vatIn } from "@/lib/pricing";
import { inWindow, slotsFor, type Slot } from "@/lib/schedule";

export const dynamic = "force-dynamic";

type Body = {
  customer: { name: string; email: string; phone: string };
  address: Record<string, string>;
  items: { productId: number; finish: string; size: string; qty: number; install: boolean }[];
  booking?: { date: string; slot: Slot; notes?: string } | null;
  payment: { method: "demo" | "stripe"; last4?: string; brand?: string };
};

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function stripeSession(opts: {
  key: string; origin: string; reference: string; email: string;
  lines: { name: string; amount: number; qty: number }[];
}) {
  const form = new URLSearchParams();
  form.set("mode", "payment");
  form.set("success_url", `${opts.origin}/order/${opts.reference}?session_id={CHECKOUT_SESSION_ID}`);
  form.set("cancel_url", `${opts.origin}/checkout?cancelled=1`);
  form.set("customer_email", opts.email);
  form.set("client_reference_id", opts.reference);
  form.set("metadata[reference]", opts.reference);
  opts.lines.forEach((l, i) => {
    form.set(`line_items[${i}][quantity]`, String(l.qty));
    form.set(`line_items[${i}][price_data][currency]`, "eur");
    form.set(`line_items[${i}][price_data][unit_amount]`, String(l.amount));
    form.set(`line_items[${i}][price_data][product_data][name]`, l.name);
  });
  const r = await fetch("https://api.stripe.com/v1/checkout/sessions", {
    method: "POST",
    headers: { Authorization: `Bearer ${opts.key}`, "Content-Type": "application/x-www-form-urlencoded" },
    body: form,
  });
  const j = (await r.json()) as { id?: string; url?: string; error?: { message: string } };
  if (!r.ok || !j.url) throw new Error(j.error?.message ?? "Stripe error");
  return j;
}

export async function POST(req: Request) {
  try {
    const b = (await req.json()) as Body;
    const c = b.customer;
    if (!c?.name?.trim() || !emailRe.test(c.email ?? "") || !c?.phone?.trim()) {
      return NextResponse.json({ error: "Please complete your contact details with a valid email." }, { status: 400 });
    }
    const a = b.address ?? {};
    if (!a.line1?.trim() || !a.town?.trim() || !a.county?.trim() || !a.eircode?.trim()) {
      return NextResponse.json({ error: "Please complete your delivery address including Eircode." }, { status: 400 });
    }
    if (!Array.isArray(b.items) || b.items.length === 0) {
      return NextResponse.json({ error: "Your basket is empty." }, { status: 400 });
    }

    await ensureSeed();
    const ids = [...new Set(b.items.map((i) => Number(i.productId)))];
    const rows = await db.select().from(products).where(inArray(products.id, ids));
    const items: OrderItem[] = [];
    for (const i of b.items) {
      const p = rows.find((r) => r.id === Number(i.productId));
      if (!p) continue;
      const f = p.finishes.find((x) => x.name === i.finish) ?? p.finishes[0];
      const s = p.sizes.find((x) => x.name === i.size) ?? p.sizes[0];
      items.push({
        productId: p.id, slug: p.slug, name: p.name, kind: p.kind,
        finish: f.name, finishHex: f.hex, size: s.name,
        qty: Math.max(1, Math.min(20, Number(i.qty) || 1)),
        unitPrice: unitPrice(p, f.name, s.name),
        install: !!i.install && p.installable,
        installFee: p.installFee, installMinutes: p.installMinutes,
      });
    }
    if (items.length === 0) return NextResponse.json({ error: "Your basket is empty." }, { status: 400 });

    const subtotal = items.reduce((s, i) => s + i.unitPrice * i.qty, 0);
    const installItems = items.filter((i) => i.install);
    const installTotal = installItems.reduce((s, i) => s + i.installFee * i.qty, 0);
    const shipping = shippingFor(subtotal, installItems.length > 0);
    const total = subtotal + installTotal + shipping;
    const vat = vatIn(total);

    // Validate installation slot up-front (before taking payment)
    const minutes = installItems.reduce((s, i) => s + i.installMinutes * i.qty, 0);
    if (installItems.length > 0) {
      if (!b.booking?.date || !b.booking.slot) {
        return NextResponse.json({ error: "Please choose an installation date and time." }, { status: 400 });
      }
      if (!inWindow(b.booking.date) || !slotsFor(b.booking.date, minutes).includes(b.booking.slot)) {
        return NextResponse.json({ error: "The selected installation slot is not valid. Please choose another." }, { status: 409 });
      }
    }

    const reference = genRef("CH");
    const stripeKey = process.env.STRIPE_SECRET_KEY;
    const useStripe = b.payment?.method === "stripe" && !!stripeKey;

    let bookingReference: string | null = null;
    if (installItems.length > 0 && b.booking) {
      const bk = await createBooking({
        orderReference: reference,
        name: c.name.trim(), email: c.email.trim(), phone: c.phone.trim(),
        address: a, date: b.booking.date, slot: b.booking.slot,
        items: installItems, notes: b.booking.notes ?? null,
      });
      bookingReference = bk.reference;
    }

    await db.insert(orders).values({
      reference,
      email: c.email.trim(), name: c.name.trim(), phone: c.phone.trim(),
      address: a, items, subtotal, installTotal, shipping, vat, total,
      status: useStripe ? "pending" : "confirmed",
      paymentStatus: useStripe ? "unpaid" : "paid",
      paymentMethod: useStripe ? "stripe" : `demo card ····${(b.payment?.last4 ?? "0000").slice(-4)}`,
      paymentRef: useStripe ? null : `demo_${Date.now()}`,
      bookingReference,
    });

    if (useStripe && stripeKey) {
      const origin = req.headers.get("origin") ?? `https://${req.headers.get("host")}`;
      const lines = [
        ...items.map((i) => ({ name: `${i.name} — ${i.finish}, ${i.size}`, amount: i.unitPrice, qty: i.qty })),
        ...installItems.map((i) => ({ name: `Professional installation — ${i.name}`, amount: i.installFee, qty: i.qty })),
        ...(shipping > 0 ? [{ name: "Delivery", amount: shipping, qty: 1 }] : []),
      ];
      const session = await stripeSession({ key: stripeKey, origin, reference, email: c.email.trim(), lines });
      return NextResponse.json({ ok: true, reference, redirect: session.url });
    }

    return NextResponse.json({ ok: true, reference, redirect: `/order/${reference}` });
  } catch (e) {
    if (e instanceof BookingError) return NextResponse.json({ error: e.message }, { status: 409 });
    console.error(e);
    return NextResponse.json({ error: "We couldn't process your order. Please try again." }, { status: 500 });
  }
}
