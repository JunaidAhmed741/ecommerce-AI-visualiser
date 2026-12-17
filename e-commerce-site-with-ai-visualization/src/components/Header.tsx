"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { CATEGORIES } from "@/lib/catalog";
import { useCart } from "./CartProvider";
import { CartDrawer } from "./CartDrawer";

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className={`flex flex-col items-center leading-none ${light ? "text-white" : "text-ink"}`} aria-label="Cuan Home – home">
      <span className="font-serif text-[32px] font-medium uppercase tracking-[0.32em] pl-[0.32em]">Cuan</span>
      <span className="mt-1.5 text-[9px] uppercase tracking-[0.62em] pl-[0.62em]">Home · Ireland</span>
    </Link>
  );
}

const Icon = {
  bag: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3"><path d="M5 8h14l-1 12H6L5 8Z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></svg>
  ),
  search: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3"><circle cx="11" cy="11" r="6.5" /><path d="m20 20-4.5-4.5" /></svg>
  ),
  menu: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3"><path d="M3 7h18M3 12h18M3 17h18" /></svg>
  ),
  close: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3"><path d="m5 5 14 14M19 5 5 19" /></svg>
  ),
};

export function Header() {
  const { count, setDrawerOpen } = useCart();
  const path = usePathname();
  const [mobile, setMobile] = useState(false);
  const [mega, setMega] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [q, setQ] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    setMobile(false);
    setMega(null);
    setSearchOpen(false);
  }, [path]);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  const navCls = "eyebrow relative py-9 transition-opacity hover:opacity-60";

  return (
    <>
      <div className="bg-ink px-4 py-2.5 text-center text-[11px] uppercase tracking-[0.2em] text-white">
        Free delivery over €250 · Professional installation across Ireland · <Link href="/visualiser" className="underline underline-offset-4">Try our AI room visualiser</Link>
      </div>
      <header className={`sticky top-0 z-40 border-b bg-white transition-shadow ${scrolled ? "border-line shadow-[0_6px_24px_-16px_rgba(0,0,0,.3)]" : "border-transparent"}`} onMouseLeave={() => setMega(null)}>
        <div className={`container-x grid grid-cols-[1fr_auto_1fr] items-center transition-all ${scrolled ? "h-[72px]" : "h-[92px]"}`}>
          <nav className="hidden items-center gap-9 lg:flex">
            {CATEGORIES.map((c) => (
              <Link key={c.slug} href={`/shop?category=${c.slug}`} className={navCls} onMouseEnter={() => setMega(c.slug)}>
                {c.name}
              </Link>
            ))}
            <Link href="/visualiser" className={navCls} onMouseEnter={() => setMega(null)}>Visualiser</Link>
            <Link href="/installation" className={navCls} onMouseEnter={() => setMega(null)}>Installation</Link>
          </nav>
          <button className="justify-self-start lg:hidden" onClick={() => setMobile(true)} aria-label="Open menu">{Icon.menu}</button>
          <div className="justify-self-center"><Logo /></div>
          <div className="flex items-center justify-end gap-5">
            <button onClick={() => setSearchOpen((v) => !v)} aria-label="Search" className="hover:opacity-60">{Icon.search}</button>
            <button onClick={() => setDrawerOpen(true)} aria-label="Open basket" className="relative hover:opacity-60">
              {Icon.bag}
              {count > 0 && (
                <span className="absolute -right-2 -top-2 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-ink px-1 text-[10px] text-white">{count}</span>
              )}
            </button>
          </div>
        </div>

        {searchOpen && (
          <form
            action="/shop"
            className="border-t border-line bg-white"
            onSubmit={(e) => {
              if (!q.trim()) e.preventDefault();
            }}
          >
            <div className="container-x flex items-center gap-4 py-4">
              <input autoFocus name="q" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search lighting, furniture, mirrors…" className="w-full bg-transparent font-serif text-2xl outline-none placeholder:text-muted/60" />
              <button className="btn !py-3">Search</button>
            </div>
          </form>
        )}

        {mega && !searchOpen && (
          <div className="absolute inset-x-0 top-full hidden border-t border-line bg-white shadow-[0_30px_40px_-30px_rgba(0,0,0,.35)] lg:block">
            {CATEGORIES.filter((c) => c.slug === mega).map((c) => (
              <div key={c.slug} className="container-x grid grid-cols-[1fr_1fr_1.4fr] gap-10 py-10">
                <div>
                  <div className="eyebrow mb-5 text-muted">Shop {c.name}</div>
                  <ul className="space-y-3.5 text-[15px]">
                    <li><Link className="link-u" href={`/shop?category=${c.slug}`}>All {c.name}</Link></li>
                    {c.subs.map((s) => (
                      <li key={s}><Link className="link-u" href={`/shop?category=${c.slug}&sub=${encodeURIComponent(s)}`}>{s}</Link></li>
                    ))}
                  </ul>
                </div>
                <div>
                  <div className="eyebrow mb-5 text-muted">Services</div>
                  <ul className="space-y-3.5 text-[15px]">
                    <li><Link className="link-u" href="/visualiser">Visualise in your room</Link></li>
                    <li><Link className="link-u" href="/installation">Book an installation</Link></li>
                    <li><Link className="link-u" href="/shop?install=1">Installation available</Link></li>
                    <li><Link className="link-u" href="/shop?sort=new">New arrivals</Link></li>
                  </ul>
                </div>
                <Link href={`/shop?category=${c.slug}`} className="group relative block h-56 overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={c.image} alt={c.name} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                  <div className="absolute bottom-4 left-5 text-white">
                    <div className="font-serif text-2xl">{c.name}</div>
                    <div className="text-xs tracking-wide opacity-90">{c.blurb}</div>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        )}
      </header>

      {mobile && (
        <div className="fixed inset-0 z-50 bg-white">
          <div className="flex h-[76px] items-center justify-between px-5">
            <button onClick={() => setMobile(false)} aria-label="Close menu">{Icon.close}</button>
            <Logo />
            <span className="w-6" />
          </div>
          <nav className="space-y-1 px-6 pt-6">
            {[...CATEGORIES.map((c) => ({ href: `/shop?category=${c.slug}`, label: c.name })), { href: "/shop", label: "Shop all" }, { href: "/visualiser", label: "AI Room Visualiser" }, { href: "/installation", label: "Book Installation" }, { href: "/cart", label: "Basket" }].map((l) => (
              <Link key={l.label} href={l.href} className="block border-b border-line py-4 font-serif text-3xl">{l.label}</Link>
            ))}
          </nav>
        </div>
      )}
      <CartDrawer />
    </>
  );
}
