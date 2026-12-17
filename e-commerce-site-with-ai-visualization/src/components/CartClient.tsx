"use client";

import Link from "next/link";
import { fmt, FREE_SHIPPING_THRESHOLD, vatIn } from "@/lib/pricing";
import { useCart } from "./CartProvider";
import { ProductArt } from "./ProductArt";

export function Summary({ showCta = true }: { showCta?: boolean }) {
  const c = useCart();
  return (
    <div className="bg-stone p-7">
      <h2 className="font-serif text-3xl">Order summary</h2>
      <dl className="mt-6 space-y-3 text-[14px]">
        <div className="flex justify-between"><dt>Products</dt><dd>{fmt(c.subtotal)}</dd></div>
        <div className="flex justify-between"><dt>Installation</dt><dd>{c.installTotal ? fmt(c.installTotal) : "—"}</dd></div>
        <div className="flex justify-between"><dt>Delivery</dt><dd>{c.shipping === 0 ? "Free" : fmt(c.shipping)}</dd></div>
        <div className="flex justify-between border-t border-line pt-4 text-lg"><dt>Total</dt><dd>{fmt(c.total)}</dd></div>
        <div className="flex justify-between text-xs text-muted"><dt>Includes VAT (23%)</dt><dd>{fmt(vatIn(c.total))}</dd></div>
      </dl>
      {showCta && <Link href="/checkout" className="btn mt-7 w-full">Secure checkout</Link>}
      {showCta && <p className="mt-4 text-center text-xs text-muted">Guest checkout available — no account needed</p>}
    </div>
  );
}

export function CartClient() {
  const c = useCart();
  if (!c.ready) return <div className="container-x py-32 text-center text-muted">Loading…</div>;
  if (c.lines.length === 0) {
    return (
      <div className="container-x py-28 text-center">
        <h1 className="font-serif text-5xl font-light">Your basket is empty</h1>
        <p className="mt-4 text-muted">Discover pieces you&apos;ll love — or preview them in your room first.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-4"><Link href="/shop" className="btn">Shop all</Link><Link href="/visualiser" className="btn btn-outline">Try the visualiser</Link></div>
      </div>
    );
  }
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - c.subtotal);
  return (
    <div className="container-x py-12">
      <h1 className="font-serif text-6xl font-light">Basket</h1>
      <div className="mt-10 grid gap-14 lg:grid-cols-[1fr_400px]">
        <div>
          <div className="mb-6 border border-line p-4 text-sm">
            {remaining > 0 ? <>Add <b>{fmt(remaining)}</b> for free delivery — or add installation to any eligible item for free delivery.</> : <>You&apos;ve qualified for <b>free delivery</b>.</>}
            <div className="mt-2.5 h-[3px] bg-sand"><div className="h-full bg-ink" style={{ width: `${Math.min(100, (c.subtotal / FREE_SHIPPING_THRESHOLD) * 100)}%` }} /></div>
          </div>
          <ul className="divide-y divide-line border-y border-line">
            {c.lines.map((l) => (
              <li key={l.key} className="grid grid-cols-[96px_1fr] gap-5 py-6 sm:grid-cols-[120px_1fr_auto]">
                <Link href={`/product/${l.slug}`} className="flex aspect-[4/5] items-center justify-center bg-stone p-3"><ProductArt kind={l.kind} hex={l.finishHex} className="h-full w-full" /></Link>
                <div>
                  <Link href={`/product/${l.slug}`} className="font-serif text-2xl leading-tight">{l.name}</Link>
                  <div className="mt-1 flex items-center gap-2 text-[13px] text-muted"><i className="h-3 w-3 rounded-full border border-black/20" style={{ background: l.finishHex }} />{l.finish} · {l.size}</div>
                  <div className="mt-1 text-[13px]">{fmt(l.unitPrice)} each</div>
                  {l.installable ? (
                    <label className="mt-4 flex cursor-pointer items-center gap-3 text-[13px]">
                      <input type="checkbox" className="h-4 w-4 accent-ink" checked={l.install} onChange={(e) => c.setInstall(l.key, e.target.checked)} />
                      Professional installation <b>+{fmt(l.installFee)}</b> <span className="text-muted">each · ~{l.installMinutes} min</span>
                    </label>
                  ) : (
                    <div className="mt-4 text-xs text-muted">Ready to place — no installation required</div>
                  )}
                  <div className="mt-4 flex items-center gap-5">
                    <div className="flex items-center border border-line text-sm">
                      <button className="px-3 py-1.5" onClick={() => c.setQty(l.key, l.qty - 1)}>−</button>
                      <span className="w-8 text-center">{l.qty}</span>
                      <button className="px-3 py-1.5" onClick={() => c.setQty(l.key, l.qty + 1)}>+</button>
                    </div>
                    <button onClick={() => c.remove(l.key)} className="text-xs uppercase tracking-[0.14em] text-muted underline underline-offset-4 hover:text-ink">Remove</button>
                  </div>
                </div>
                <div className="col-span-2 text-right sm:col-span-1">
                  <div className="text-[15px]">{fmt(l.unitPrice * l.qty)}</div>
                  {l.install && <div className="mt-1 text-xs text-muted">+ {fmt(l.installFee * l.qty)} install</div>}
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-6 flex flex-wrap gap-4">
            <Link href="/shop" className="eyebrow link-u">← Continue shopping</Link>
            <Link href="/visualiser" className="eyebrow link-u">Visualise in your room</Link>
          </div>
        </div>
        <div className="lg:sticky lg:top-28 lg:self-start">
          <Summary />
          {c.installTotal > 0 && <p className="mt-4 text-xs text-muted">You&apos;ll choose your installation date and time at checkout.</p>}
        </div>
      </div>
    </div>
  );
}
