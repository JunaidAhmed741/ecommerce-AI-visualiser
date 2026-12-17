"use client";

import Link from "next/link";
import { useState } from "react";
import type { Product } from "@/lib/pricing";
import { fmt, unitPrice, FREE_SHIPPING_THRESHOLD } from "@/lib/pricing";
import { useCart } from "./CartProvider";
import { ProductArt } from "./ProductArt";

const BOX: Record<string, string> = {
  pendant: "h-[74%]", chandelier: "h-[70%]", "floor-lamp": "h-[88%]", "table-lamp": "h-[74%]", sconce: "h-[58%]",
  mirror: "h-[70%]", "mirror-arch": "h-[86%]", "wall-art": "h-[76%]", armchair: "h-[64%]", sofa: "w-[82%]",
  "side-table": "h-[64%]", "coffee-table": "w-[76%]", rug: "w-[78%]", vase: "h-[78%]",
};

export function ProductDetail({ p, lifestyle }: { p: Product; lifestyle: string }) {
  const cart = useCart();
  const [finish, setFinish] = useState(p.finishes[0].name);
  const [size, setSize] = useState(p.sizes[0].name);
  const [qty, setQty] = useState(1);
  const [install, setInstall] = useState(false);
  const [view, setView] = useState<"studio" | "life">("studio");
  const [tab, setTab] = useState<"specs" | "delivery" | "install">("specs");
  const [added, setAdded] = useState(false);

  const f = p.finishes.find((x) => x.name === finish)!;
  const price = unitPrice(p, finish, size);
  const inStock = p.stock > 0;

  const addToBasket = () => {
    cart.add(p, { finish, size, qty, install });
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <div className="grid gap-10 lg:grid-cols-[1.25fr_1fr] lg:gap-20">
      {/* Gallery */}
      <div className="grid gap-3 lg:grid-cols-[84px_1fr]">
        <div className="order-2 flex gap-3 lg:order-1 lg:flex-col">
          {[["studio", "Studio"], ["life", "Lifestyle"]].map(([k, l]) => (
            <button key={k} onClick={() => setView(k as "studio" | "life")} className={`relative aspect-square w-20 overflow-hidden bg-stone ${view === k ? "outline outline-1 outline-ink" : "opacity-70 hover:opacity-100"}`} aria-label={l}>
              {k === "studio" ? (
                <div className="flex h-full items-center justify-center p-2"><ProductArt kind={p.kind} hex={f.hex} className="h-full max-w-full" /></div>
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={lifestyle} alt="" className="h-full w-full object-cover" />
              )}
            </button>
          ))}
        </div>
        <div className="order-1 lg:order-2">
          <div className="relative aspect-[4/5] overflow-hidden bg-stone sm:aspect-square lg:aspect-[5/6]">
            {view === "studio" ? (
              <div className="absolute inset-0 flex items-center justify-center">
                <ProductArt kind={p.kind} hex={f.hex} className={BOX[p.kind] ?? "h-[72%]"} />
              </div>
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={lifestyle} alt="Styled room" className="h-full w-full object-cover" />
            )}
            <Link href={`/visualiser?product=${p.slug}&finish=${encodeURIComponent(finish)}&size=${encodeURIComponent(size)}`} className="absolute bottom-4 left-4 flex items-center gap-2 bg-white/95 px-4 py-3 text-[11px] font-medium uppercase tracking-[0.18em] shadow-sm backdrop-blur hover:bg-ink hover:text-white">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M3 7V4h3M21 7V4h-3M3 17v3h3M21 17v3h-3" /><circle cx="12" cy="12" r="3.5" /></svg>
              View in your room
            </Link>
          </div>
        </div>
      </div>

      {/* Info */}
      <div className="lg:pt-4">
        <div className="eyebrow text-muted">{p.subcategory}</div>
        <h1 className="mt-3 font-serif text-5xl font-light leading-[1.02]">{p.name}</h1>
        <div className="mt-5 flex items-baseline gap-3 text-xl">
          {p.compareAt && <span className="text-base text-muted line-through">{fmt(p.compareAt)}</span>}
          <span>{fmt(price)}</span>
          <span className="text-xs text-muted">incl. VAT</span>
        </div>
        <p className="mt-6 text-[15px] leading-[1.8] text-muted">{p.description}</p>

        <div className="mt-8 border-t border-line pt-7">
          <div className="eyebrow mb-3">Finish · <span className="font-normal normal-case tracking-normal text-muted">{finish}{f.priceDelta > 0 && ` (+${fmt(f.priceDelta)})`}</span></div>
          <div className="flex flex-wrap gap-3">
            {p.finishes.map((x) => (
              <button key={x.name} onClick={() => setFinish(x.name)} title={x.name} aria-label={x.name}
                className={`h-9 w-9 rounded-full border-2 border-white outline outline-1 transition ${finish === x.name ? "outline-2 outline-ink" : "outline-line hover:outline-muted"}`} style={{ background: x.hex }} />
            ))}
          </div>
        </div>

        {(p.sizes.length > 1) && (
          <div className="mt-7">
            <div className="eyebrow mb-3">Size</div>
            <div className="flex flex-wrap gap-2">
              {p.sizes.map((s) => (
                <button key={s.name} onClick={() => setSize(s.name)} className={`border px-4 py-2.5 text-[13px] ${size === s.name ? "border-ink bg-ink text-white" : "border-line hover:border-ink"}`}>
                  {s.name}{s.priceDelta !== 0 && <span className="ml-1.5 opacity-70">{s.priceDelta > 0 ? "+" : "−"}{fmt(Math.abs(s.priceDelta))}</span>}
                </button>
              ))}
            </div>
          </div>
        )}

        {p.installable && (
          <label className={`mt-7 flex cursor-pointer items-start gap-4 border p-4 transition ${install ? "border-ink bg-stone" : "border-line hover:border-ink"}`}>
            <input type="checkbox" checked={install} onChange={(e) => setInstall(e.target.checked)} className="mt-1 h-4 w-4 accent-ink" />
            <span className="flex-1">
              <span className="flex justify-between text-sm font-medium"><span>Add professional installation</span><span>+{fmt(p.installFee)}</span></span>
              <span className="mt-1 block text-[13px] leading-relaxed text-muted">Fitted by our insured specialists (approx. {p.installMinutes} mins). Pick your date at checkout. Free delivery included.</span>
            </span>
          </label>
        )}

        <div className="mt-7 flex gap-3">
          <div className="flex items-center border border-line">
            <button className="px-4 py-3.5 text-lg" onClick={() => setQty(Math.max(1, qty - 1))} aria-label="Decrease">−</button>
            <span className="w-8 text-center text-sm">{qty}</span>
            <button className="px-4 py-3.5 text-lg" onClick={() => setQty(Math.min(20, qty + 1))} aria-label="Increase">+</button>
          </div>
          <button onClick={addToBasket} disabled={!inStock} className="btn flex-1">
            {added ? "Added ✓" : inStock ? `Add to basket · ${fmt((price + (install ? p.installFee : 0)) * qty)}` : "Out of stock"}
          </button>
        </div>
        <p className="mt-3 text-xs text-muted">{p.stock > 0 ? (p.stock < 8 ? `Only ${p.stock} left in stock` : "In stock — dispatched in 2–4 working days") : "Currently unavailable"} · Free delivery over {fmt(FREE_SHIPPING_THRESHOLD)}</p>

        <Link href={`/visualiser?product=${p.slug}&finish=${encodeURIComponent(finish)}&size=${encodeURIComponent(size)}`} className="btn btn-outline mt-6 w-full">Visualise in your room</Link>

        <div className="mt-10 border-t border-line">
          <div className="flex gap-8 border-b border-line">
            {([["specs", "Specifications"], ["delivery", "Delivery & returns"], ["install", "Installation"]] as const).map(([k, l]) => (
              <button key={k} onClick={() => setTab(k)} className={`eyebrow -mb-px border-b py-4 ${tab === k ? "border-ink" : "border-transparent text-muted"}`}>{l}</button>
            ))}
          </div>
          <div className="py-6 text-[14px] leading-relaxed">
            {tab === "specs" && (
              <dl className="divide-y divide-line">
                {Object.entries({ ...p.specs, Finish: finish, Size: size }).map(([k, v]) => (
                  <div key={k} className="grid grid-cols-[130px_1fr] gap-4 py-2.5"><dt className="text-muted">{k}</dt><dd>{v}</dd></div>
                ))}
              </dl>
            )}
            {tab === "delivery" && (
              <ul className="space-y-3 text-muted">
                <li>Free delivery on orders over €250 and on all orders with installation; otherwise €9.95 nationwide.</li>
                <li>Delivery in 2–4 working days to the Republic of Ireland; Northern Ireland on request.</li>
                <li>30-day returns on unused items in original packaging. Made-to-order finishes are non-returnable unless faulty.</li>
              </ul>
            )}
            {tab === "install" && (
              <ul className="space-y-3 text-muted">
                {p.installable ? (
                  <>
                    <li>Installation fee {fmt(p.installFee)} per item, approx. {p.installMinutes} minutes each.</li>
                    <li>Choose a morning or afternoon slot, Monday to Saturday, with live availability at checkout.</li>
                    <li>Hardwired lighting is fitted by a qualified electrician who will issue a certificate where required.</li>
                  </>
                ) : (
                  <li>This item is plug-in or ready to place and does not require installation. Our team can still help — <Link className="underline" href="/installation">contact us</Link>.</li>
                )}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
