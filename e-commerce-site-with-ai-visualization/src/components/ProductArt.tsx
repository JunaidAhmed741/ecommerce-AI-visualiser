import { artDims, productSvg } from "@/lib/art";

export function ProductArt({ kind, hex, className = "" }: { kind: string; hex: string; className?: string }) {
  const d = artDims(kind);
  return <div className={`art ${className}`} style={{ aspectRatio: `${d.w} / ${d.h}` }} dangerouslySetInnerHTML={{ __html: productSvg(kind, hex) }} />;
}
