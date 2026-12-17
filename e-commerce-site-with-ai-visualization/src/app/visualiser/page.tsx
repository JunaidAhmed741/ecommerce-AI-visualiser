import type { Metadata } from "next";
import { getProducts } from "@/lib/data";
import { VisualiserClient } from "@/components/VisualiserClient";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "AI Room Visualiser | Cuan Home",
  description: "Upload a photo of your room and see our lighting, furniture and décor in your own home before you buy.",
};

export default async function VisualiserPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const products = await getProducts();
  return <VisualiserClient products={products} initial={{ slug: sp.product ?? "", finish: sp.finish ?? "", size: sp.size ?? "" }} />;
}
