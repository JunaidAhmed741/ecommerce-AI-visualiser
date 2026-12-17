import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProduct, getProducts } from "@/lib/data";
import { ProductDetail } from "@/components/ProductDetail";
import { ProductCard } from "@/components/ProductCard";
import { CATEGORIES } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = await getProduct(slug);
  return { title: p ? `${p.name} | Cuan Home` : "Product not found" };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = await getProduct(slug);
  if (!p) notFound();
  const all = await getProducts();
  const related = all.filter((x) => x.id !== p.id && (x.subcategory === p.subcategory || x.category === p.category)).slice(0, 4);
  const cat = CATEGORIES.find((c) => c.slug === p.category);
  return (
    <div className="container-x pt-8">
      <nav className="mb-8 text-[11px] uppercase tracking-[0.18em] text-muted">
        <Link href="/" className="hover:text-ink">Home</Link> / <Link href="/shop" className="hover:text-ink">Shop</Link> / <Link href={`/shop?category=${p.category}`} className="hover:text-ink">{cat?.name}</Link> / <span className="text-ink">{p.name}</span>
      </nav>
      <ProductDetail p={p} lifestyle={cat?.image ?? "/images/hero.jpg"} />
      {related.length > 0 && (
        <section className="mt-28">
          <h2 className="mb-10 text-center font-serif text-4xl font-light">You may also like</h2>
          <div className="grid grid-cols-2 gap-x-4 gap-y-12 lg:grid-cols-4 lg:gap-x-6">
            {related.map((r) => (<ProductCard key={r.id} p={r} />))}
          </div>
        </section>
      )}
    </div>
  );
}
