import Link from "next/link";
import { getProducts } from "@/lib/data";
import { CATEGORIES } from "@/lib/catalog";
import { ProductCard } from "@/components/ProductCard";

export const dynamic = "force-dynamic";

const USPS = [
  ["Free delivery", "On orders over €250, and always with installation"],
  ["Insured installers", "Vetted, uniformed, fully insured specialists"],
  ["30-day returns", "Change your mind? Simple, tracked returns"],
  ["2-year warranty", "Peace of mind on every piece"],
];

export default async function Home() {
  const all = await getProducts();
  const featured = all.filter((p) => p.featured).slice(0, 8);
  const fresh = all.filter((p) => p.isNew).slice(0, 4);

  return (
    <>
      {/* Hero */}
      <section className="relative h-[78vh] min-h-[560px] w-full overflow-hidden bg-ink">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/hero.jpg" alt="Elegant living room with a brass pendant light" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/55 via-black/15 to-transparent" />
        <div className="container-x relative flex h-full items-center">
          <div className="fade-up max-w-xl text-white">
            <div className="eyebrow mb-6 text-white/85">The Autumn Collection</div>
            <h1 className="font-serif text-6xl font-light leading-[0.98] sm:text-7xl lg:text-[88px]">Rooms, beautifully lit.</h1>
            <p className="mt-6 max-w-md text-[17px] leading-relaxed text-white/90">Premium lighting, furniture and décor — delivered, installed and perfected by our own specialists across Ireland.</p>
            <div className="mt-10 flex flex-wrap gap-4">
              <Link href="/shop" className="btn btn-light">Shop the collection</Link>
              <Link href="/visualiser" className="btn btn-outline !border-white !text-white hover:!bg-white hover:!text-ink">Visualise in your room</Link>
            </div>
          </div>
        </div>
      </section>

      {/* USP strip */}
      <section className="border-b border-line">
        <div className="container-x grid grid-cols-2 gap-y-6 py-8 lg:grid-cols-4">
          {USPS.map(([t, d]) => (
            <div key={t} className="px-2 text-center">
              <div className="eyebrow">{t}</div>
              <div className="mt-1.5 text-[13px] text-muted">{d}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="container-x mt-24">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CATEGORIES.map((c) => (
            <Link key={c.slug} href={`/shop?category=${c.slug}`} className="group relative block aspect-[3/4] overflow-hidden bg-stone">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={c.image} alt={c.name} className="h-full w-full object-cover transition-transform duration-[1200ms] group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-7 text-white">
                <div className="font-serif text-4xl">{c.name}</div>
                <div className="mt-2 flex items-center gap-3 text-[11px] uppercase tracking-[0.2em]">Shop now <span className="h-px w-8 bg-white transition-all group-hover:w-14" /></div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Brand statement */}
      <section className="container-x mt-28 text-center">
        <div className="mx-auto max-w-3xl">
          <div className="eyebrow text-brass">Our philosophy</div>
          <h2 className="mt-5 font-serif text-5xl font-light leading-[1.05] sm:text-6xl">A Heritage of Distinction, for the Irish Home</h2>
          <p className="mx-auto mt-7 max-w-2xl text-[17px] leading-[1.8] text-muted">
            Cuan — the Irish word for harbour — is where a house becomes a home. We curate an ever-growing selection of premium lighting, furniture, wall décor and accessories, chosen for meticulous craftsmanship and a little element of surprise. And because great design deserves to be hung, fixed and finished properly, our own installers will do it for you.
          </p>
          <Link href="/installation" className="btn btn-outline mt-9">Discover our installation service</Link>
        </div>
      </section>

      {/* Featured */}
      <section className="container-x mt-28">
        <div className="mb-10 flex items-end justify-between">
          <h2 className="font-serif text-5xl font-light">Bestsellers</h2>
          <Link href="/shop" className="eyebrow link-u pb-1">View all</Link>
        </div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-12 lg:grid-cols-4 lg:gap-x-6">
          {featured.map((p) => (<ProductCard key={p.id} p={p} />))}
        </div>
      </section>

      {/* Visualiser feature */}
      <section className="mt-28 bg-stone">
        <div className="container-x grid items-center gap-12 py-20 lg:grid-cols-2 lg:gap-20">
          <div className="relative aspect-[4/3] overflow-hidden bg-sand">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/sample-room.jpg" alt="Room visualiser preview" className="h-full w-full object-cover" />
            <div className="absolute inset-0 bg-black/10" />
            <div className="absolute left-6 top-6 bg-white px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.2em]">Your room</div>
            <div className="absolute bottom-6 right-6 bg-ink px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.2em] text-white">+ Our pendant</div>
            <svg className="absolute left-1/2 top-0 w-[150px] -translate-x-1/2 drop-shadow-xl" viewBox="0 0 300 420" aria-hidden>
              <rect x="149" y="0" width="2" height="152" fill="#2b2622" />
              <ellipse cx="150" cy="320" rx="120" ry="40" fill="#ffe9ab" opacity=".45" />
              <path d="M36 318 C36 214 94 152 150 152 C206 152 264 214 264 318 Z" fill="#b08d57" />
              <path d="M62 300 C70 220 108 172 150 166 C130 190 106 240 100 318 Z" fill="#fff" opacity=".2" />
              <ellipse cx="150" cy="318" rx="114" ry="14" fill="#fff0c4" />
            </svg>
          </div>
          <div>
            <div className="eyebrow text-brass">New · AI Room Visualiser</div>
            <h2 className="mt-5 font-serif text-5xl font-light leading-[1.05] sm:text-6xl">See it in your home before you buy.</h2>
            <p className="mt-6 max-w-lg text-[17px] leading-[1.8] text-muted">Upload a photo of your room, choose your pieces and finishes, and our visualiser places them at true-to-life scale — with realistic shadows, light and perspective.</p>
            <ol className="mt-8 space-y-4 text-[15px]">
              {["Upload a photo of your room", "Pick products, finishes and sizes", "Drag, scale and generate an AI render", "Add to basket — with installation if you like"].map((s, i) => (
                <li key={s} className="flex items-center gap-4"><span className="flex h-8 w-8 items-center justify-center rounded-full border border-ink text-xs">{i + 1}</span>{s}</li>
              ))}
            </ol>
            <Link href="/visualiser" className="btn mt-10">Try the visualiser</Link>
          </div>
        </div>
      </section>

      {/* New arrivals */}
      <section className="container-x mt-28">
        <div className="mb-10 flex items-end justify-between">
          <h2 className="font-serif text-5xl font-light">New arrivals</h2>
          <Link href="/shop?sort=new" className="eyebrow link-u pb-1">Shop new</Link>
        </div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-12 lg:grid-cols-4 lg:gap-x-6">
          {fresh.map((p) => (<ProductCard key={p.id} p={p} />))}
        </div>
      </section>

      {/* Installation */}
      <section className="container-x mt-28 grid overflow-hidden lg:grid-cols-2">
        <div className="relative min-h-[380px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/installation.jpg" alt="Cuan Home installer hanging a pendant light" className="absolute inset-0 h-full w-full object-cover" />
        </div>
        <div className="flex flex-col justify-center bg-ink p-10 text-white lg:p-20">
          <div className="eyebrow text-white/70">Professional installation</div>
          <h2 className="mt-5 font-serif text-5xl font-light leading-[1.05]">Hung, fixed and finished — by us.</h2>
          <p className="mt-6 max-w-md leading-[1.8] text-white/75">Add installation to any eligible product at checkout, see live availability and pick the day that suits you. Our insured team handles wiring, hanging, levelling and assembly, then takes the packaging away.</p>
          <ul className="mt-6 space-y-2 text-sm text-white/85">
            <li>— Morning & afternoon appointments, Monday to Saturday</li>
            <li>— Qualified electricians for all hardwired lighting</li>
            <li>— Fixed, transparent pricing per product</li>
          </ul>
          <div className="mt-9 flex flex-wrap gap-4">
            <Link href="/installation" className="btn btn-light">Book installation</Link>
            <Link href="/shop?install=1" className="btn btn-outline !border-white !text-white hover:!bg-white hover:!text-ink">Shop installable</Link>
          </div>
        </div>
      </section>
    </>
  );
}
