"use client";

import { useMemo, useState } from "react";
import type { Product } from "@/lib/pricing";
import { fmt } from "@/lib/pricing";
import { CATEGORIES } from "@/lib/catalog";
import { ProductCard } from "./ProductCard";

type Initial = { category: string; sub: string; q: string; sort: string; install: boolean };

const PRICE_BANDS: [string, number, number][] = [
  ["Under €150", 0, 15000],
  ["€150 – €300", 15000, 30000],
  ["€300 – €600", 30000, 60000],
  ["Over €600", 60000, Infinity],
];

export function ShopClient({ products, initial }: { products: Product[]; initial: Initial }) {
  const [category, setCategory] = useState(initial.category);
  const [sub, setSub] = useState(initial.sub);
  const [q, setQ] = useState(initial.q);
  const [sort, setSort] = useState(initial.sort);
  const [install, setInstall] = useState(initial.install);
  const [band, setBand] = useState<number | null>(null);
  const [finishes, setFinishes] = useState<string[]>([]);
  const [placement, setPlacement] = useState("");
  const [showFilters, setShowFilters] = useState(false);

  const allFinishes = useMemo(() => {
    const m = new Map<string, string>();
    products.forEach((p) => p.finishes.forEach((f) => m.set(f.name, f.hex)));
    return [...m.entries()];
  }, [products]);

  const cat = CATEGORIES.find((c) => c.slug === category);

  const list = useMemo(() => {
    let r = products.filter((p) => {
      if (category && p.category !== category) return false;
      if (sub && p.subcategory !== sub) return false;
      if (install && !p.installable) return false;
      if (placement && p.placement !== placement) return false;
      if (band !== null && !(p.price >= PRICE_BANDS[band][1] && p.price < PRICE_BANDS[band][2])) return false;
      if (finishes.length && !p.finishes.some((f) => finishes.includes(f.name))) return false;
      if (q.trim()) {
        const t = `${p.name} ${p.subcategory} ${p.category} ${p.material} ${p.description}`.toLowerCase();
        if (!q.toLowerCase().split(/\s+/).every((w) => t.includes(w))) return false;
      }
      return true;
    });
    if (sort === "price-asc") r = [...r].sort((a, b) => a.price - b.price);
    else if (sort === "price-desc") r = [...r].sort((a, b) => b.price - a.price);
    else if (sort === "new") r = [...r].sort((a, b) => Number(b.isNew) - Number(a.isNew) || b.id - a.id);
    else if (sort === "name") r = [...r].sort((a, b) => a.name.localeCompare(b.name));
    else r = [...r].sort((a, b) => Number(b.featured) - Number(a.featured) || a.id - b.id);
    return r;
  }, [products, category, sub, install, placement, band, finishes, q, sort]);

  const activeCount = [category, sub, install, placement, band !== null, finishes.length > 0, q].filter(Boolean).length;
  const reset = () => { setCategory(""); setSub(""); setInstall(false); setPlacement(""); setBand(null); setFinishes([]); setQ(""); };

  const Group = ({ title, children }: { title: string; children: React.ReactNode }) => (
    <div className="border-b border-line py-6">
      <div className="eyebrow mb-4">{title}</div>
      {children}
    </div>
  );
  const Opt = ({ active, onClick, children, count }: { active: boolean; onClick: () => void; children: React.ReactNode; count?: number }) => (
    <button onClick={onClick} className={`flex w-full items-center justify-between py-1.5 text-left text-[14px] ${active ? "font-medium text-ink" : "text-muted hover:text-ink"}`}>
      <span className="flex items-center gap-2.5">
        <span className={`flex h-3.5 w-3.5 items-center justify-center border ${active ? "border-ink bg-ink" : "border-line"}`}>{active && <span className="h-1.5 w-1.5 bg-white" />}</span>
        {children}
      </span>
      {count !== undefined && <span className="text-xs text-muted">{count}</span>}
    </button>
  );

  const filters = (
    <div>
      <Group title="Category">
        <Opt active={!category} onClick={() => { setCategory(""); setSub(""); }} count={products.length}>All products</Opt>
        {CATEGORIES.map((c) => (
          <div key={c.slug}>
            <Opt active={category === c.slug && !sub} onClick={() => { setCategory(c.slug); setSub(""); }} count={products.filter((p) => p.category === c.slug).length}>{c.name}</Opt>
            {category === c.slug && (
              <div className="ml-6 border-l border-line pl-3">
                {c.subs.map((s) => (
                  <Opt key={s} active={sub === s} onClick={() => setSub(sub === s ? "" : s)} count={products.filter((p) => p.subcategory === s).length}>{s}</Opt>
                ))}
              </div>
            )}
          </div>
        ))}
      </Group>
      <Group title="Price">
        {PRICE_BANDS.map(([label], i) => (<Opt key={label} active={band === i} onClick={() => setBand(band === i ? null : i)}>{label}</Opt>))}
      </Group>
      <Group title="Finish / colour">
        <div className="flex flex-wrap gap-2.5">
          {allFinishes.map(([name, hex]) => {
            const on = finishes.includes(name);
            return (
              <button key={name} title={name} onClick={() => setFinishes(on ? finishes.filter((f) => f !== name) : [...finishes, name])}
                className={`h-7 w-7 rounded-full border-2 ${on ? "border-ink ring-2 ring-white ring-offset-0 outline outline-1 outline-ink" : "border-white outline outline-1 outline-line"}`} style={{ background: hex }} aria-label={name} />
            );
          })}
        </div>
        {finishes.length > 0 && <div className="mt-3 text-xs text-muted">{finishes.join(", ")}</div>}
      </Group>
      <Group title="Fits">
        {[["", "Anywhere"], ["ceiling", "Ceiling"], ["wall", "Wall"], ["floor", "Floor"], ["surface", "Tabletop"]].map(([v, l]) => (
          <Opt key={v} active={placement === v} onClick={() => setPlacement(v)}>{l}</Opt>
        ))}
      </Group>
      <Group title="Service">
        <Opt active={install} onClick={() => setInstall(!install)} count={products.filter((p) => p.installable).length}>Installation available</Opt>
      </Group>
    </div>
  );

  return (
    <div>
      <div className="bg-stone py-14 text-center">
        <div className="eyebrow text-muted">Shop</div>
        <h1 className="mt-3 font-serif text-6xl font-light">{cat ? cat.name : "All collections"}</h1>
        <p className="mx-auto mt-3 max-w-md text-sm text-muted">{cat ? cat.blurb : "Lighting, furniture, wall décor and accessories — with professional installation available."}</p>
      </div>

      <div className="container-x pt-8">
        <div className="flex items-center justify-between border-b border-line pb-4">
          <button className="eyebrow flex items-center gap-2 lg:hidden" onClick={() => setShowFilters(true)}>Filter{activeCount > 0 && ` (${activeCount})`}</button>
          <div className="hidden items-center gap-4 lg:flex">
            <span className="text-sm text-muted">{list.length} products</span>
            {activeCount > 0 && <button onClick={reset} className="eyebrow link-u">Clear all</button>}
          </div>
          <div className="flex items-center gap-4">
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search…" className="hidden w-44 border-b border-line bg-transparent py-1 text-sm outline-none focus:border-ink sm:block" />
            <label className="flex items-center gap-2 text-sm">
              <span className="eyebrow hidden sm:inline">Sort</span>
              <select value={sort} onChange={(e) => setSort(e.target.value)} className="border border-line bg-white px-3 py-2 text-sm outline-none">
                <option value="featured">Featured</option>
                <option value="new">Newest</option>
                <option value="price-asc">Price: low to high</option>
                <option value="price-desc">Price: high to low</option>
                <option value="name">Name A–Z</option>
              </select>
            </label>
          </div>
        </div>

        <div className="grid gap-12 py-8 lg:grid-cols-[250px_1fr]">
          <aside className="hidden lg:block">{filters}</aside>
          <div>
            {list.length === 0 ? (
              <div className="py-24 text-center">
                <p className="font-serif text-3xl">No products match your filters</p>
                <button onClick={reset} className="btn btn-outline mt-6">Clear filters</button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-3 lg:gap-x-6">
                {list.map((p) => (<ProductCard key={p.id} p={p} />))}
              </div>
            )}
            <p className="mt-16 text-center text-xs text-muted">Showing {list.length} of {products.length} · Prices from {fmt(Math.min(...products.map((p) => p.price)))} incl. VAT</p>
          </div>
        </div>
      </div>

      {showFilters && (
        <div className="fixed inset-0 z-[55] lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setShowFilters(false)} />
          <div className="slide-in absolute left-0 top-0 h-full w-[88%] max-w-sm overflow-y-auto bg-white p-6" style={{ animationName: "none" }}>
            <div className="flex items-center justify-between"><h2 className="font-serif text-3xl">Filters</h2><button className="text-2xl" onClick={() => setShowFilters(false)}>×</button></div>
            {filters}
            <button className="btn mt-6 w-full" onClick={() => setShowFilters(false)}>Show {list.length} products</button>
          </div>
        </div>
      )}
    </div>
  );
}
