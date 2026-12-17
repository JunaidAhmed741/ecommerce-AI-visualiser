import type { Metadata } from "next";
import { getProducts } from "@/lib/data";
import { ShopClient } from "@/components/ShopClient";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Shop | Cuan Home" };

export default async function ShopPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const products = await getProducts();
  return (
    <ShopClient
      products={products}
      initial={{ category: sp.category ?? "", sub: sp.sub ?? "", q: sp.q ?? "", sort: sp.sort ?? "featured", install: sp.install === "1" }}
    />
  );
}
