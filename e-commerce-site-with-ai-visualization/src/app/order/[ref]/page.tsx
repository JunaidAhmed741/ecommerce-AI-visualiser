import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { bookings, orders } from "@/db/schema";
import { fmt } from "@/lib/pricing";
import { SLOT_LABEL, parseYmd, type Slot } from "@/lib/schedule";
import { ClearCart } from "@/components/ClearCart";
import { ProductArt } from "@/components/ProductArt";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Order confirmation | Cuan Home" };

async function verifyStripe(ref: string, sessionId: string) {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return;
  const r = await fetch(`https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(sessionId)}`, { headers: { Authorization: `Bearer ${key}` }, cache: "no-store" });
  const s = (await r.json()) as { payment_status?: string; client_reference_id?: string; payment_intent?: string };
  if (r.ok && s.payment_status === "paid" && s.client_reference_id === ref) {
    await db.update(orders).set({ paymentStatus: "paid", status: "confirmed", paymentRef: s.payment_intent ?? sessionId }).where(eq(orders.reference, ref));
  }
}

export default async function OrderPage({ params, searchParams }: { params: Promise<{ ref: string }>; searchParams: Promise<{ session_id?: string }> }) {
  const { ref } = await params;
  const { session_id } = await searchParams;
  if (session_id) await verifyStripe(ref, session_id);
  const [order] = await db.select().from(orders).where(eq(orders.reference, ref)).limit(1);
  if (!order) notFound();
  const [booking] = order.bookingReference ? await db.select().from(bookings).where(eq(bookings.reference, order.bookingReference)).limit(1) : [];
  const paid = order.paymentStatus === "paid";

  return (
    <div className="container-x py-16">
      {paid && <ClearCart />}
      <div className="mx-auto max-w-3xl text-center">
        <div className={`mx-auto flex h-14 w-14 items-center justify-center rounded-full border ${paid ? "border-emerald-700 text-emerald-700" : "border-amber-600 text-amber-600"}`}>{paid ? "✓" : "…"}</div>
        <h1 className="mt-6 font-serif text-6xl font-light">{paid ? "Thank you, " + order.name.split(" ")[0] : "Payment pending"}</h1>
        <p className="mt-4 text-muted">{paid ? <>Your order <b className="text-ink">{order.reference}</b> is confirmed. A confirmation has been sent to {order.email}.</> : <>We haven&apos;t received payment for order <b className="text-ink">{order.reference}</b> yet. If you were charged, this page will update shortly.</>}</p>
      </div>

      <div className="mx-auto mt-14 grid max-w-5xl gap-10 lg:grid-cols-[1.2fr_1fr]">
        <div>
          <h2 className="font-serif text-3xl">Items</h2>
          <ul className="mt-4 divide-y divide-line border-y border-line">
            {order.items.map((i, k) => (
              <li key={k} className="flex gap-5 py-5">
                <div className="flex h-24 w-20 items-center justify-center bg-stone p-2"><ProductArt kind={i.kind} hex={i.finishHex} className="h-full w-full" /></div>
                <div className="flex-1 text-sm">
                  <div className="font-serif text-xl">{i.name}</div>
                  <div className="text-muted">{i.finish} · {i.size} · Qty {i.qty}</div>
                  {i.install && <div className="mt-1 text-brass">+ Installation {fmt(i.installFee * i.qty)}</div>}
                </div>
                <div className="text-sm">{fmt(i.unitPrice * i.qty)}</div>
              </li>
            ))}
          </ul>
          <dl className="mt-5 space-y-2 text-sm">
            <div className="flex justify-between"><dt>Products</dt><dd>{fmt(order.subtotal)}</dd></div>
            <div className="flex justify-between"><dt>Installation</dt><dd>{order.installTotal ? fmt(order.installTotal) : "—"}</dd></div>
            <div className="flex justify-between"><dt>Delivery</dt><dd>{order.shipping ? fmt(order.shipping) : "Free"}</dd></div>
            <div className="flex justify-between border-t border-line pt-3 text-lg"><dt>Total</dt><dd>{fmt(order.total)}</dd></div>
            <div className="flex justify-between text-xs text-muted"><dt>Includes VAT</dt><dd>{fmt(order.vat)}</dd></div>
          </dl>
        </div>
        <div className="space-y-6">
          {booking && (
            <div className="border border-ink bg-stone p-6">
              <div className="eyebrow text-brass">Installation booked</div>
              <div className="mt-3 font-serif text-3xl leading-tight">{parseYmd(booking.date).toLocaleDateString("en-IE", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" })}</div>
              <div className="mt-1 text-sm">{SLOT_LABEL[booking.slot as Slot]}</div>
              <div className="mt-3 text-xs text-muted">Ref {booking.reference} · approx. {booking.estMinutes} minutes. Our installer will call on the morning of your appointment.</div>
            </div>
          )}
          <div className="border border-line p-6 text-sm leading-relaxed">
            <div className="eyebrow mb-3">Delivery to</div>
            {order.name}<br />{order.address.line1}{order.address.line2 && <>, {order.address.line2}</>}<br />{order.address.town}, Co. {order.address.county}<br />{order.address.eircode}
            <div className="eyebrow mb-2 mt-5">Payment</div>
            {order.paymentMethod} · {paid ? "Paid" : "Awaiting payment"}
          </div>
          <Link href="/shop" className="btn btn-outline w-full">Continue shopping</Link>
        </div>
      </div>
    </div>
  );
}
