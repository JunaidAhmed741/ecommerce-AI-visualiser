import Link from "next/link";
import { Logo } from "./Header";
import { BRAND } from "@/lib/pricing";
import { CATEGORIES } from "@/lib/catalog";

export function Footer() {
  return (
    <footer className="mt-28 bg-ink text-white">
      <div className="container-x grid gap-14 py-20 lg:grid-cols-[1.3fr_2fr]">
        <div>
          <h3 className="font-serif text-4xl leading-tight">Stay in the know.</h3>
          <p className="mt-3 max-w-sm text-sm text-white/70">New arrivals, installation offers and styling ideas — delivered occasionally, never noisily.</p>
          <form className="mt-6 flex max-w-sm border-b border-white/50">
            <input type="email" required placeholder="Email address" className="w-full bg-transparent py-3 text-sm outline-none placeholder:text-white/50" />
            <button className="eyebrow px-2">Join</button>
          </form>
        </div>
        <div className="grid grid-cols-2 gap-10 sm:grid-cols-3">
          <div>
            <div className="eyebrow mb-5 text-white/60">Shop</div>
            <ul className="space-y-3 text-sm">
              {CATEGORIES.map((c) => (<li key={c.slug}><Link className="hover:underline" href={`/shop?category=${c.slug}`}>{c.name}</Link></li>))}
              <li><Link className="hover:underline" href="/shop?sort=new">New arrivals</Link></li>
            </ul>
          </div>
          <div>
            <div className="eyebrow mb-5 text-white/60">Services</div>
            <ul className="space-y-3 text-sm">
              <li><Link className="hover:underline" href="/visualiser">AI Room Visualiser</Link></li>
              <li><Link className="hover:underline" href="/installation">Home Installation</Link></li>
              <li><Link className="hover:underline" href="/installation#faq">Installation FAQs</Link></li>
              <li><Link className="hover:underline" href="/cart">Basket</Link></li>
            </ul>
          </div>
          <div className="col-span-2 sm:col-span-1">
            <div className="eyebrow mb-5 text-white/60">Contact</div>
            <ul className="space-y-3 text-sm text-white/80">
              <li>{BRAND.email}</li>
              <li>{BRAND.phone}</li>
              <li>Mon–Fri 9am–5:30pm</li>
              <li>Dublin · Cork · Galway · Nationwide</li>
            </ul>
          </div>
        </div>
      </div>
      <div className="border-t border-white/15">
        <div className="container-x flex flex-col items-center justify-between gap-6 py-8 sm:flex-row">
          <Logo light />
          <p className="text-center text-xs text-white/60">© {new Date().getFullYear()} Cuan Home Ltd. Registered in Ireland. All prices include 23% VAT. Secure payments · 30-day returns · 2-year warranty.</p>
          <div className="flex gap-2 text-[10px] uppercase tracking-widest text-white/70">
            {["Visa", "Mastercard", "Apple Pay", "Stripe"].map((p) => (<span key={p} className="border border-white/30 px-2 py-1">{p}</span>))}
          </div>
        </div>
      </div>
    </footer>
  );
}
