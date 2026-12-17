"use client";

import Link from "next/link";
import { fmt, FREE_SHIPPING_THRESHOLD } from "@/lib/pricing";
import { useCart } from "./CartProvider";
import { ProductArt } from "./ProductArt";

export function CartDrawer() {
  const c = useCart();
  if (!c.drawerOpen) return null;
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - c.subtotal);
  return (
    <div className="fixed inset-0 z-[60]">
      <div className="absolute inset-0 bg-black/40" onClick={() => c.setDrawerOpen(false)} />
      <aside className="slide-in absolute right-0 top-0 flex h-full w-full max-w-[440px] flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-line px-6 py-5">
          <h2 className="font-serif text-2xl">Your basket ({c.count})</h2>
          <button onClick={() => c.setDrawerOpen(false)} className="text-2xl leading-none" aria-label="Close">×</button>
        </div>
        {c.lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-5 p-8 text-center">
            <p className="font-serif text-2xl">Your basket is empty</p>
            <Link href="/shop" onClick={() => c.setDrawerOpen(false)} className="btn">Continue shopping</Link>
          </div>
        ) : (
          <>
            <div className="border-b border-line px-6 py-4 text-[13px]">
              {remaining > 0 ? <>Spend <b>{fmt(remaining)}</b> more for free delivery</> : <>You&apos;ve unlocked <b>free delivery</b></>}
              <div className="mt-2 h-[3px] bg-sand"><div className="h-full bg-ink transition-all" style={{ width: `${Math.min(100, (c.subtotal / FREE_SHIPPING_THRESHOLD) * 100)}%` }} /></div>
            </div>
            <ul className="flex-1 divide-y divide-line overflow-y-auto px-6">
              {c.lines.map((l) => (
                <li key={l.key} className="flex gap-4 py-5">
                  <div className="flex h-24 w-20 shrink-0 items-center justify-center bg-stone p-2"><ProductArt kind={l.kind} hex={l.finishHex} className="h-full w-full" /></div>
                  <div className="flex-1 text-sm">
                    <Link href={`/product/${l.slug}`} onClick={() => c.setDrawerOpen(false)} className="font-serif text-lg leading-tight">{l.name}</Link>
                    <div className="mt-0.5 text-xs text-muted">{l.finish} · {l.size}</div>
                    {l.install && <div className="mt-1 text-xs text-brass">+ Installation {fmt(l.installFee)}</div>}
                    <div className="mt-3 flex items-center justify-between">
                      <div className="flex items-center border border-line text-sm">
                        <button className="px-2.5 py-1" onClick={() => c.setQty(l.key, l.qty - 1)}>−</button>
                        <span className="w-6 text-center">{l.qty}</span>
                        <button className="px-2.5 py-1" onClick={() => c.setQty(l.key, l.qty + 1)}>+</button>
                      </div>
                      <span>{fmt(l.unitPrice * l.qty)}</span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <div className="border-t border-line p-6">
              <div className="flex justify-between text-sm"><span>Subtotal</span><span>{fmt(c.subtotal + c.installTotal)}</span></div>
              <p className="mt-1 text-xs text-muted">Prices include 23% VAT. Delivery calculated at checkout.</p>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <Link href="/cart" onClick={() => c.setDrawerOpen(false)} className="btn btn-outline">View basket</Link>
                <Link href="/checkout" onClick={() => c.setDrawerOpen(false)} className="btn">Checkout</Link>
              </div>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
