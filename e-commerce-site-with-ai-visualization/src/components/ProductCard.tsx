import Link from "next/link";
import type { Product } from "@/lib/pricing";
import { fmt } from "@/lib/pricing";
import { ProductArt } from "./ProductArt";

const BOX: Record<string, string> = {
  pendant: "h-[68%]", chandelier: "h-[68%]", "floor-lamp": "h-[86%]", "table-lamp": "h-[70%]", sconce: "h-[56%]",
  mirror: "h-[66%]", "mirror-arch": "h-[82%]", "wall-art": "h-[72%]", armchair: "h-[62%]", sofa: "w-[78%]",
  "side-table": "h-[60%]", "coffee-table": "w-[72%]", rug: "w-[74%]", vase: "h-[74%]",
};

export function ProductCard({ p }: { p: Product }) {
  const hex = p.finishes[0].hex;
  return (
    <Link href={`/product/${p.slug}`} className="group block">
      <div className="relative aspect-[4/5] overflow-hidden bg-stone">
        <div className="absolute inset-0 flex items-center justify-center transition-transform duration-700 group-hover:scale-[1.04]">
          <ProductArt kind={p.kind} hex={hex} className={BOX[p.kind] ?? "h-[70%]"} />
        </div>
        <div className="absolute left-3 top-3 flex gap-2">
          {p.isNew && <span className="bg-white px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.18em]">New</span>}
          {p.compareAt && <span className="bg-ink px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.18em] text-white">Sale</span>}
        </div>
        <div className="absolute inset-x-0 bottom-0 flex translate-y-full items-center justify-between bg-white/90 px-4 py-3 text-[11px] uppercase tracking-[0.16em] backdrop-blur transition-transform duration-300 group-hover:translate-y-0">
          <span>Quick view</span>
          <span className="flex gap-1.5">
            {p.finishes.slice(0, 5).map((f) => (
              <i key={f.name} title={f.name} className="h-3 w-3 rounded-full border border-black/20" style={{ background: f.hex }} />
            ))}
          </span>
        </div>
      </div>
      <div className="pt-4 text-center">
        <div className="text-[10.5px] uppercase tracking-[0.2em] text-muted">{p.subcategory}</div>
        <h3 className="mt-1.5 font-serif text-[21px] leading-tight">{p.name}</h3>
        <div className="mt-1.5 text-[13px] tracking-wide">
          {p.compareAt && <span className="mr-2 text-muted line-through">{fmt(p.compareAt)}</span>}
          <span>From {fmt(p.price)}</span>
        </div>
      </div>
    </Link>
  );
}
