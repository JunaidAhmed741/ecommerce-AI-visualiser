"use client";

import { useState } from "react";
import Link from "next/link";
import type { Product } from "@/lib/pricing";
import { COUNTIES, fmt, unitPrice } from "@/lib/pricing";
import { SLOT_LABEL, parseYmd } from "@/lib/schedule";
import { useCart } from "./CartProvider";
import { ProductArt } from "./ProductArt";
import { Scheduler, type Choice } from "./Scheduler";

type Sel = { qty: number; finish: string; size: string };
const EIRCODE = /^[AC-FHKNPRTV-Y]\d{2}\s?[0-9AC-FHKNPRTV-Y]{4}$/i;

export function BookingClient({ products }: { products: Product[] }) {
  const cart = useCart();
  const [sel, setSel] = useState<Record<number, Sel>>({});
  const [slot, setSlot] = useState<Choice>(null);
  const [f, setF] = useState({ name: "", email: "", phone: "", line1: "", line2: "", town: "", county: "Dublin", eircode: "", notes: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState<{ reference: string; minutes: number; installTotal: number } | null>(null);
  const [filter, setFilter] = useState("all");

  const chosen = products.filter((p) => sel[p.id]);
  const minutes = chosen.reduce((s, p) => s + p.installMinutes * sel[p.id].qty, 0);
  const fee = chosen.reduce((s, p) => s + p.installFee * sel[p.id].qty, 0);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });

  const toggle = (p: Product) => {
    const n = { ...sel };
    if (n[p.id]) delete n[p.id];
    else n[p.id] = { qty: 1, finish: p.finishes[0].name, size: p.sizes[0].name };
    setSel(n);
  };
  const upd = (id: number, patch: Partial<Sel>) => setSel({ ...sel, [id]: { ...sel[id], ...patch } });

  const fromBasket = () => {
    const n: Record<number, Sel> = {};
    cart.lines.filter((l) => l.installable).forEach((l) => { n[l.productId] = { qty: l.qty, finish: l.finish, size: l.size }; });
    setSel(n);
  };

  const cats = ["all", ...new Set(products.map((p) => p.category))];
  const shown = products.filter((p) => filter === "all" || p.category === filter);
  const basketInstallable = cart.lines.filter((l) => l.installable).length;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const miss: string[] = [];
    if (chosen.length === 0) miss.push("at least one product");
    if (!slot) miss.push("a date & time");
    if (!f.name.trim()) miss.push("your name");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) miss.push("a valid email");
    if (f.phone.replace(/\D/g, "").length < 7) miss.push("your phone number");
    if (!f.line1.trim() || !f.town.trim()) miss.push("your address");
    if (!EIRCODE.test(f.eircode.trim())) miss.push("a valid Eircode");
    if (miss.length) { setError(`Please add ${miss.join(", ")}.`); return; }
    setBusy(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: f.name, email: f.email, phone: f.phone, notes: f.notes,
          address: { line1: f.line1, line2: f.line2, town: f.town, county: f.county, eircode: f.eircode.toUpperCase() },
          date: slot!.date, slot: slot!.slot,
          items: chosen.map((p) => ({ productId: p.id, ...sel[p.id] })),
        }),
      });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error ?? "Booking failed");
      setDone(j);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  if (done && slot) {
    return (
      <div className="mx-auto max-w-2xl border border-ink bg-stone p-10 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-emerald-700 text-emerald-700">✓</div>
        <h3 className="mt-5 font-serif text-5xl font-light">You&apos;re booked in.</h3>
        <p className="mt-4 text-muted">Reference <b className="text-ink">{done.reference}</b></p>
        <div className="mt-6 font-serif text-3xl">{parseYmd(slot.date).toLocaleDateString("en-IE", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })}</div>
        <div className="mt-1 text-sm">{SLOT_LABEL[slot.slot]}</div>
        <p className="mx-auto mt-6 max-w-md text-sm text-muted">A confirmation has been sent to {f.email}. Installation fee of {fmt(done.installTotal)} (incl. VAT) is payable by card on completion. Our installer will call before arriving.</p>
        <Link href="/shop" className="btn mt-8">Continue shopping</Link>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="grid gap-12 lg:grid-cols-[1fr_380px]">
      <div className="space-y-14">
        {/* 1 */}
        <div>
          <h3 className="mb-2 flex items-center gap-4 font-serif text-3xl"><span className="flex h-8 w-8 items-center justify-center rounded-full border border-ink font-sans text-xs">1</span>Select products</h3>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {cats.map((c) => (<button type="button" key={c} onClick={() => setFilter(c)} className={`border px-3.5 py-1.5 text-[11px] uppercase tracking-[0.14em] ${filter === c ? "border-ink bg-ink text-white" : "border-line"}`}>{c === "all" ? "All" : c.replace("-", " ")}</button>))}
            </div>
            {basketInstallable > 0 && <button type="button" onClick={fromBasket} className="eyebrow link-u">Use items from my basket ({basketInstallable})</button>}
          </div>
          <ul className="grid gap-3 sm:grid-cols-2">
            {shown.map((p) => {
              const s = sel[p.id];
              return (
                <li key={p.id} className={`border p-4 transition ${s ? "border-ink bg-stone" : "border-line"}`}>
                  <button type="button" onClick={() => toggle(p)} className="flex w-full items-center gap-4 text-left">
                    <div className="flex h-20 w-16 shrink-0 items-center justify-center bg-white p-1.5"><ProductArt kind={p.kind} hex={(s ? p.finishes.find((x) => x.name === s.finish) : p.finishes[0])!.hex} className="h-full w-full" /></div>
                    <div className="flex-1">
                      <div className="font-serif text-lg leading-tight">{p.name}</div>
                      <div className="mt-0.5 text-xs text-muted">Install {fmt(p.installFee)} · ~{p.installMinutes} min</div>
                    </div>
                    <span className={`flex h-5 w-5 items-center justify-center border text-xs ${s ? "border-ink bg-ink text-white" : "border-line"}`}>{s && "✓"}</span>
                  </button>
                  {s && (
                    <div className="mt-4 grid grid-cols-[1fr_1fr_auto] gap-2 border-t border-line pt-4">
                      <select className="field !py-2 text-[13px]" value={s.finish} onChange={(e) => upd(p.id, { finish: e.target.value })}>{p.finishes.map((x) => (<option key={x.name}>{x.name}</option>))}</select>
                      <select className="field !py-2 text-[13px]" value={s.size} onChange={(e) => upd(p.id, { size: e.target.value })}>{p.sizes.map((x) => (<option key={x.name}>{x.name}</option>))}</select>
                      <div className="flex items-center border border-line bg-white text-sm">
                        <button type="button" className="px-2.5" onClick={() => upd(p.id, { qty: Math.max(1, s.qty - 1) })}>−</button>
                        <span className="w-5 text-center">{s.qty}</span>
                        <button type="button" className="px-2.5" onClick={() => upd(p.id, { qty: Math.min(10, s.qty + 1) })}>+</button>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
          <p className="mt-4 text-xs text-muted">Haven&apos;t bought yet? <Link href="/shop?install=1" className="underline">Shop installable products</Link> and add installation at checkout to pay in one go.</p>
        </div>

        {/* 2 */}
        <div>
          <h3 className="mb-5 flex items-center gap-4 font-serif text-3xl"><span className="flex h-8 w-8 items-center justify-center rounded-full border border-ink font-sans text-xs">2</span>Choose a date & time</h3>
          {chosen.length === 0 && <p className="mb-4 text-sm text-muted">Select products above to see availability tailored to the job length.</p>}
          <Scheduler minutes={minutes || 30} value={slot} onChange={setSlot} />
        </div>

        {/* 3 */}
        <div>
          <h3 className="mb-5 flex items-center gap-4 font-serif text-3xl"><span className="flex h-8 w-8 items-center justify-center rounded-full border border-ink font-sans text-xs">3</span>Your details</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="label">Full name</label><input className="field" value={f.name} onChange={set("name")} autoComplete="name" /></div>
            <div><label className="label">Phone</label><input className="field" value={f.phone} onChange={set("phone")} type="tel" autoComplete="tel" /></div>
            <div className="sm:col-span-2"><label className="label">Email</label><input className="field" value={f.email} onChange={set("email")} type="email" autoComplete="email" /></div>
            <div className="sm:col-span-2"><label className="label">Installation address</label><input className="field" value={f.line1} onChange={set("line1")} autoComplete="address-line1" /></div>
            <div className="sm:col-span-2"><label className="label">Address line 2 (optional)</label><input className="field" value={f.line2} onChange={set("line2")} /></div>
            <div><label className="label">Town / city</label><input className="field" value={f.town} onChange={set("town")} /></div>
            <div><label className="label">County</label><select className="field" value={f.county} onChange={set("county")}>{COUNTIES.map((c) => (<option key={c}>{c}</option>))}</select></div>
            <div><label className="label">Eircode</label><input className="field uppercase" value={f.eircode} onChange={set("eircode")} maxLength={8} placeholder="D02 X285" /></div>
            <div className="sm:col-span-2"><label className="label">Access notes (optional)</label><textarea rows={2} className="field" value={f.notes} onChange={set("notes")} placeholder="Ceiling height, parking, existing fittings to remove…" /></div>
          </div>
        </div>
      </div>

      <aside className="lg:sticky lg:top-28 lg:self-start">
        <div className="bg-stone p-7">
          <h3 className="font-serif text-3xl">Booking summary</h3>
          {chosen.length === 0 ? <p className="mt-4 text-sm text-muted">No products selected yet.</p> : (
            <ul className="mt-5 divide-y divide-line text-sm">
              {chosen.map((p) => (
                <li key={p.id} className="flex justify-between gap-3 py-3">
                  <span>{p.name}<span className="block text-xs text-muted">{sel[p.id].finish} · {sel[p.id].size} · ×{sel[p.id].qty} · product {fmt(unitPrice(p, sel[p.id].finish, sel[p.id].size))}</span></span>
                  <span>{fmt(p.installFee * sel[p.id].qty)}</span>
                </li>
              ))}
            </ul>
          )}
          <dl className="mt-4 space-y-2 border-t border-line pt-4 text-sm">
            <div className="flex justify-between"><dt>Estimated time</dt><dd>{minutes ? (minutes >= 60 ? `${Math.round((minutes / 60) * 10) / 10} hrs` : `${minutes} min`) : "—"}</dd></div>
            <div className="flex justify-between"><dt>Appointment</dt><dd className="text-right">{slot ? <>{parseYmd(slot.date).toLocaleDateString("en-IE", { day: "numeric", month: "short", timeZone: "UTC" })}<span className="block text-xs text-muted">{SLOT_LABEL[slot.slot].split(" · ")[0]}</span></> : "—"}</dd></div>
            <div className="flex justify-between border-t border-line pt-3 text-lg"><dt>Installation fee</dt><dd>{fmt(fee)}</dd></div>
            <div className="text-xs text-muted">Incl. VAT · payable on completion</div>
          </dl>
          {error && <div role="alert" className="mt-5 border border-red-300 bg-red-50 p-3 text-sm text-red-800">{error}</div>}
          <button disabled={busy} className="btn mt-6 w-full">{busy ? <span className="spinner" /> : "Confirm booking"}</button>
          <p className="mt-4 text-center text-xs text-muted">Free rescheduling up to 48 hours before.</p>
        </div>
      </aside>
    </form>
  );
}
