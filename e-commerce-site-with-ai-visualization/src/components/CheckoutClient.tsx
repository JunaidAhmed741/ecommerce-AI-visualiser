"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { COUNTIES, fmt, vatIn } from "@/lib/pricing";
import { SLOT_LABEL, parseYmd } from "@/lib/schedule";
import { useCart } from "./CartProvider";
import { ProductArt } from "./ProductArt";
import { Scheduler, type Choice } from "./Scheduler";

const EIRCODE = /^[AC-FHKNPRTV-Y]\d{2}\s?[0-9AC-FHKNPRTV-Y]{4}$/i;

function luhn(num: string) {
  const d = num.replace(/\D/g, "");
  if (d.length < 13) return false;
  let sum = 0;
  let alt = false;
  for (let i = d.length - 1; i >= 0; i--) {
    let n = Number(d[i]);
    if (alt) { n *= 2; if (n > 9) n -= 9; }
    sum += n;
    alt = !alt;
  }
  return sum % 10 === 0;
}

function Section({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-line py-9">
      <h2 className="mb-6 flex items-center gap-4 font-serif text-3xl"><span className="flex h-8 w-8 items-center justify-center rounded-full border border-ink font-sans text-xs">{n}</span>{title}</h2>
      {children}
    </section>
  );
}

export function CheckoutClient({ stripeEnabled }: { stripeEnabled: boolean }) {
  const c = useCart();
  const [f, setF] = useState({ name: "", email: "", phone: "", line1: "", line2: "", town: "", county: "Dublin", eircode: "" });
  const [card, setCard] = useState({ number: "", exp: "", cvc: "", holder: "" });
  const [slot, setSlot] = useState<Choice>(null);
  const [notes, setNotes] = useState("");
  const [terms, setTerms] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });

  const needsInstall = c.lines.some((l) => l.install);
  const step = needsInstall ? 4 : 3;

  const problems = useMemo(() => {
    const p: string[] = [];
    if (!f.name.trim()) p.push("Full name");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) p.push("A valid email");
    if (f.phone.replace(/\D/g, "").length < 7) p.push("Phone number");
    if (!f.line1.trim() || !f.town.trim()) p.push("Address");
    if (!EIRCODE.test(f.eircode.trim())) p.push("A valid Eircode (e.g. D02 X285)");
    if (needsInstall && !slot) p.push("Installation date & time");
    if (!stripeEnabled) {
      if (!luhn(card.number)) p.push("Valid card number");
      if (!/^(0[1-9]|1[0-2])\s?\/\s?\d{2}$/.test(card.exp)) p.push("Card expiry (MM/YY)");
      if (!/^\d{3,4}$/.test(card.cvc)) p.push("Card security code");
    }
    if (!terms) p.push("Accept the terms");
    return p;
  }, [f, card, slot, needsInstall, stripeEnabled, terms]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (problems.length) { setError(`Please complete: ${problems.join(", ")}.`); return; }
    setBusy(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: { name: f.name, email: f.email, phone: f.phone },
          address: { line1: f.line1, line2: f.line2, town: f.town, county: f.county, eircode: f.eircode.toUpperCase() },
          items: c.lines.map((l) => ({ productId: l.productId, finish: l.finish, size: l.size, qty: l.qty, install: l.install })),
          booking: needsInstall && slot ? { ...slot, notes } : null,
          payment: stripeEnabled ? { method: "stripe" } : { method: "demo", last4: card.number.replace(/\D/g, "").slice(-4) },
        }),
      });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error ?? "Something went wrong");
      window.location.href = j.redirect;
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  };

  if (!c.ready) return <div className="container-x py-32 text-center text-muted">Loading…</div>;
  if (c.lines.length === 0) {
    return (
      <div className="container-x py-28 text-center">
        <h1 className="font-serif text-5xl font-light">Nothing to check out</h1>
        <Link href="/shop" className="btn mt-8">Shop the collection</Link>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="container-x py-12" noValidate>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-serif text-6xl font-light">Checkout</h1>
        <div className="flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-muted">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="4" y="10" width="16" height="10" rx="1" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></svg>
          Secure · SSL encrypted · Guest checkout
        </div>
      </div>

      <div className="mt-8 grid gap-14 lg:grid-cols-[1fr_420px]">
        <div>
          <Section n={1} title="Contact">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2"><label className="label">Email</label><input className="field" type="email" autoComplete="email" value={f.email} onChange={set("email")} placeholder="you@example.ie" /></div>
              <div><label className="label">Full name</label><input className="field" autoComplete="name" value={f.name} onChange={set("name")} /></div>
              <div><label className="label">Phone</label><input className="field" type="tel" autoComplete="tel" value={f.phone} onChange={set("phone")} placeholder="087 123 4567" /></div>
            </div>
          </Section>

          <Section n={2} title={needsInstall ? "Delivery & installation address" : "Delivery address"}>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2"><label className="label">Address line 1</label><input className="field" autoComplete="address-line1" value={f.line1} onChange={set("line1")} /></div>
              <div className="sm:col-span-2"><label className="label">Address line 2 (optional)</label><input className="field" autoComplete="address-line2" value={f.line2} onChange={set("line2")} /></div>
              <div><label className="label">Town / city</label><input className="field" autoComplete="address-level2" value={f.town} onChange={set("town")} /></div>
              <div><label className="label">County</label><select className="field" value={f.county} onChange={set("county")}>{COUNTIES.map((x) => (<option key={x}>{x}</option>))}</select></div>
              <div><label className="label">Eircode</label><input className="field uppercase" autoComplete="postal-code" value={f.eircode} onChange={set("eircode")} placeholder="D02 X285" maxLength={8} /></div>
              <div><label className="label">Country</label><input className="field bg-stone" value="Ireland" readOnly /></div>
            </div>
          </Section>

          {needsInstall && (
            <Section n={3} title="Installation appointment">
              <p className="mb-5 max-w-xl text-sm text-muted">Estimated installation time: <b className="text-ink">{c.installMinutes >= 60 ? `${Math.round((c.installMinutes / 60) * 10) / 10} hours` : `${c.installMinutes} minutes`}</b>. Choose a date to see live availability — your delivery will be arranged to arrive beforehand.</p>
              <Scheduler minutes={c.installMinutes} value={slot} onChange={setSlot} />
              {slot && (
                <div className="mt-4 border border-ink bg-stone p-4 text-sm">
                  ✓ Selected: <b>{parseYmd(slot.date).toLocaleDateString("en-IE", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })}</b> — {SLOT_LABEL[slot.slot]}
                </div>
              )}
              <div className="mt-5"><label className="label">Access notes (optional)</label><textarea className="field" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Parking, ceiling height, alarm codes, pets…" /></div>
            </Section>
          )}

          <Section n={step} title="Payment">
            {stripeEnabled ? (
              <div className="border border-line p-5 text-sm leading-relaxed">
                You&apos;ll be securely redirected to <b>Stripe</b> to pay by card, Apple Pay or Google Pay. We never see or store your card details.
              </div>
            ) : (
              <div>
                <div className="mb-5 border border-amber-300 bg-amber-50 p-4 text-[13px] leading-relaxed text-amber-900">
                  <b>Test mode.</b> Live payments aren&apos;t connected yet (add <code>STRIPE_SECRET_KEY</code> to enable Stripe). Use any valid test card, e.g. <code>4242 4242 4242 4242</code>, any future expiry and any CVC. No money is taken and card numbers are never stored.
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2"><label className="label">Card number</label>
                    <input className="field" inputMode="numeric" autoComplete="cc-number" placeholder="4242 4242 4242 4242" value={card.number}
                      onChange={(e) => setCard({ ...card, number: e.target.value.replace(/\D/g, "").slice(0, 19).replace(/(.{4})/g, "$1 ").trim() })} /></div>
                  <div className="sm:col-span-2"><label className="label">Name on card</label><input className="field" autoComplete="cc-name" value={card.holder} onChange={(e) => setCard({ ...card, holder: e.target.value })} /></div>
                  <div><label className="label">Expiry</label>
                    <input className="field" inputMode="numeric" autoComplete="cc-exp" placeholder="MM/YY" value={card.exp}
                      onChange={(e) => { let v = e.target.value.replace(/[^\d]/g, "").slice(0, 4); if (v.length > 2) v = v.slice(0, 2) + "/" + v.slice(2); setCard({ ...card, exp: v }); }} /></div>
                  <div><label className="label">CVC</label><input className="field" inputMode="numeric" autoComplete="cc-csc" placeholder="123" value={card.cvc} onChange={(e) => setCard({ ...card, cvc: e.target.value.replace(/\D/g, "").slice(0, 4) })} /></div>
                </div>
              </div>
            )}
          </Section>
        </div>

        {/* Summary */}
        <aside className="lg:sticky lg:top-28 lg:self-start">
          <div className="bg-stone p-7">
            <h2 className="font-serif text-3xl">Your order</h2>
            <ul className="mt-5 divide-y divide-line">
              {c.lines.map((l) => (
                <li key={l.key} className="flex gap-4 py-4 text-sm">
                  <div className="relative flex h-20 w-16 shrink-0 items-center justify-center bg-white p-1.5">
                    <ProductArt kind={l.kind} hex={l.finishHex} className="h-full w-full" />
                    <span className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-ink text-[10px] text-white">{l.qty}</span>
                  </div>
                  <div className="flex-1">
                    <div className="font-serif text-lg leading-tight">{l.name}</div>
                    <div className="text-xs text-muted">{l.finish} · {l.size}</div>
                    {l.install && <div className="text-xs text-brass">+ Installation {fmt(l.installFee * l.qty)}</div>}
                  </div>
                  <div>{fmt(l.unitPrice * l.qty)}</div>
                </li>
              ))}
            </ul>
            <dl className="mt-4 space-y-2.5 border-t border-line pt-5 text-sm">
              <div className="flex justify-between"><dt>Products</dt><dd>{fmt(c.subtotal)}</dd></div>
              <div className="flex justify-between"><dt>Installation</dt><dd>{c.installTotal ? fmt(c.installTotal) : "—"}</dd></div>
              <div className="flex justify-between"><dt>Delivery</dt><dd>{c.shipping === 0 ? "Free" : fmt(c.shipping)}</dd></div>
              <div className="flex justify-between border-t border-line pt-4 text-xl"><dt>Total</dt><dd>{fmt(c.total)}</dd></div>
              <div className="flex justify-between text-xs text-muted"><dt>Includes VAT (23%)</dt><dd>{fmt(vatIn(c.total))}</dd></div>
            </dl>
            <label className="mt-6 flex cursor-pointer items-start gap-3 text-xs leading-relaxed text-muted">
              <input type="checkbox" checked={terms} onChange={(e) => setTerms(e.target.checked)} className="mt-0.5 h-4 w-4 accent-ink" />
              I agree to the terms of sale, the 30-day returns policy and the privacy policy.
            </label>
            {error && <div role="alert" className="mt-5 border border-red-300 bg-red-50 p-3 text-sm text-red-800">{error}</div>}
            <button disabled={busy} className="btn mt-6 w-full">{busy ? <span className="spinner" /> : stripeEnabled ? `Continue to payment · ${fmt(c.total)}` : `Pay ${fmt(c.total)}`}</button>
            <p className="mt-4 text-center text-xs text-muted">🔒 Payments are encrypted end-to-end</p>
          </div>
        </aside>
      </div>
    </form>
  );
}
