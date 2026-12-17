"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Product } from "@/lib/pricing";
import { fmt, unitPrice } from "@/lib/pricing";
import { artDims, cmPerUnit, productSvg, svgDataUrl } from "@/lib/art";
import { CATEGORIES } from "@/lib/catalog";
import { useCart } from "./CartProvider";
import { ProductArt } from "./ProductArt";

type Item = { uid: string; productId: number; finish: string; size: string; cx: number; cy: number; mult: number; rot: number; flip: boolean };
type Drag = { mode: "move" | "resize"; uid: string; dx: number; dy: number } | null;
type View = "instant" | "ai" | "compare";

const MAX_SIDE = 1600;
const clamp = (n: number, a: number, b: number) => Math.max(a, Math.min(b, n));
let uidn = 0;
const newUid = () => `i${Date.now().toString(36)}${uidn++}`;

export function VisualiserClient({ products, initial }: { products: Product[]; initial: { slug: string; finish: string; size: string } }) {
  const cart = useCart();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const baseRef = useRef<HTMLCanvasElement | null>(null);
  const imgCache = useRef(new Map<string, HTMLImageElement>());
  const drag = useRef<Drag>(null);
  const pendingInitial = useRef(initial.slug ? initial : null);
  const fileRef = useRef<HTMLInputElement>(null);

  const [room, setRoom] = useState<{ w: number; h: number; url: string } | null>(null);
  const [roomWidthM, setRoomWidthM] = useState(3.8);
  const [items, setItems] = useState<Item[]>([]);
  const [sel, setSel] = useState<string | null>(null);
  const [tick, setTick] = useState(0);
  const [lights, setLights] = useState(true);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("all");
  const [aiConfigured, setAiConfigured] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ type: "error" | "info" | "ok"; text: string } | null>(null);
  const [result, setResult] = useState<{ image: string; provider: string } | null>(null);
  const [view, setView] = useState<View>("instant");
  const [cmp, setCmp] = useState(50);
  const [withInstall, setWithInstall] = useState(true);
  const [dropping, setDropping] = useState(false);

  const byId = useMemo(() => new Map(products.map((p) => [p.id, p])), [products]);

  useEffect(() => {
    fetch("/api/visualise").then((r) => r.json()).then((j) => setAiConfigured(!!j.configured)).catch(() => setAiConfigured(false));
  }, []);

  /* ---------- geometry helpers ---------- */
  const dimsOf = useCallback(
    (it: Item) => {
      const p = byId.get(it.productId)!;
      const a = artDims(p.kind);
      const s = p.sizes.find((x) => x.name === it.size)?.scale ?? 1;
      const pxPerCm = (room?.w ?? 1000) / (roomWidthM * 100);
      const w = a.w * cmPerUnit(p.kind, p) * s * pxPerCm * it.mult;
      const hex = (p.finishes.find((f) => f.name === it.finish) ?? p.finishes[0]).hex;
      return { p, w, h: (w * a.h) / a.w, hex };
    },
    [byId, room, roomWidthM]
  );

  const makeItem = useCallback(
    (p: Product, finish: string, size: string, n: number): Item | null => {
      if (!room) return null;
      const base: Item = { uid: newUid(), productId: p.id, finish, size, cx: room.w / 2, cy: room.h / 2, mult: 1, rot: 0, flip: false };
      const { w, h } = dimsOf(base);
      const spread = ((n % 3) - 1) * 0.22;
      const cx = room.w * (0.5 + spread);
      let cy = room.h / 2;
      if (p.placement === "ceiling") cy = h / 2;
      else if (p.placement === "wall") cy = room.h * 0.4;
      else if (p.placement === "floor") cy = room.h * (p.kind === "rug" ? 0.9 : 0.93) - h / 2;
      else cy = room.h * 0.72 - h / 2;
      void w;
      return { ...base, cx, cy };
    },
    [room, dimsOf]
  );

  /* ---------- image cache ---------- */
  const getImg = useCallback((kind: string, hex: string) => {
    const key = `${kind}|${hex}`;
    let im = imgCache.current.get(key);
    if (!im) {
      im = new Image();
      im.onload = () => setTick((t) => t + 1);
      im.src = svgDataUrl(productSvg(kind, hex));
      imgCache.current.set(key, im);
    }
    return im;
  }, []);

  /* ---------- load room ---------- */
  const loadRoomFromUrl = useCallback((url: string, revoke = false) => {
    const im = new Image();
    im.onload = () => {
      const scale = Math.min(1, MAX_SIDE / Math.max(im.naturalWidth, im.naturalHeight));
      const w = Math.round(im.naturalWidth * scale);
      const h = Math.round(im.naturalHeight * scale);
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      const ctx = c.getContext("2d", { willReadFrequently: true })!;
      ctx.drawImage(im, 0, 0, w, h);
      baseRef.current = c;
      setRoom({ w, h, url: c.toDataURL("image/jpeg", 0.9) });
      setItems([]);
      setSel(null);
      setResult(null);
      setView("instant");
      setMsg(null);
      if (revoke) URL.revokeObjectURL(url);
    };
    im.onerror = () => setMsg({ type: "error", text: "We couldn't read that image. Please try a JPG or PNG photo." });
    im.src = url;
  }, []);

  const onFile = (f?: File | null) => {
    if (!f) return;
    if (!f.type.startsWith("image/")) { setMsg({ type: "error", text: "Please choose an image file (JPG, PNG or WebP)." }); return; }
    if (f.size > 25 * 1024 * 1024) { setMsg({ type: "error", text: "That photo is over 25MB — please choose a smaller one." }); return; }
    loadRoomFromUrl(URL.createObjectURL(f), true);
  };

  // Add the product passed via the URL once the room is ready
  useEffect(() => {
    if (!room || !pendingInitial.current) return;
    const ini = pendingInitial.current;
    pendingInitial.current = null;
    const p = products.find((x) => x.slug === ini.slug);
    if (!p) return;
    const finish = p.finishes.find((f) => f.name === ini.finish)?.name ?? p.finishes[0].name;
    const size = p.sizes.find((s) => s.name === ini.size)?.name ?? p.sizes[0].name;
    const it = makeItem(p, finish, size, 0);
    if (it) { setItems([it]); setSel(it.uid); }
  }, [room, products, makeItem]);

  /* ---------- drawing ---------- */
  const ordered = useMemo(() => [...items].sort((a, b) => Number(byId.get(b.productId)?.kind === "rug") - Number(byId.get(a.productId)?.kind === "rug")), [items, byId]);

  const lumAt = useCallback((x: number, y: number) => {
    const base = baseRef.current;
    if (!base) return 0.6;
    try {
      const sx = clamp(Math.round(x - 12), 0, Math.max(0, base.width - 24));
      const sy = clamp(Math.round(y - 12), 0, Math.max(0, base.height - 24));
      const d = base.getContext("2d")!.getImageData(sx, sy, 24, 24).data;
      let t = 0;
      for (let i = 0; i < d.length; i += 4) t += 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
      return t / (d.length / 4) / 255;
    } catch {
      return 0.6;
    }
  }, []);

  const paint = useCallback(
    (ctx: CanvasRenderingContext2D, withUI: boolean, uiScale: number) => {
      const base = baseRef.current;
      if (!base) return;
      ctx.clearRect(0, 0, base.width, base.height);
      ctx.drawImage(base, 0, 0);
      for (const it of ordered) {
        const { p, w, h, hex } = dimsOf(it);
        const img = getImg(p.kind, hex);
        if (!img.complete || img.naturalWidth === 0) continue;
        const lum = lumAt(it.cx, p.placement === "ceiling" ? it.cy + h * 0.3 : it.cy);
        const bright = clamp(0.74 + lum * 0.46, 0.78, 1.08);

        // extra cord up to the ceiling so pendants always "hang"
        if (p.placement === "ceiling") {
          ctx.save();
          ctx.strokeStyle = "#2b2622";
          ctx.lineWidth = Math.max(1.5, ((w * 2) / artDims(p.kind).w) * 1.2);
          ctx.beginPath();
          ctx.moveTo(it.cx, it.cy - h / 2 + 1);
          ctx.lineTo(it.cx, 0);
          ctx.stroke();
          ctx.restore();
        }

        ctx.save();
        ctx.translate(it.cx, it.cy);
        ctx.rotate((it.rot * Math.PI) / 180);

        // grounded shadow
        if (p.placement === "floor" || p.placement === "surface") {
          ctx.save();
          const k = p.kind === "rug" ? 0.12 : 0.1;
          const sy = (h / 2 - h * 0.012) / k;
          ctx.scale(1, k);
          const g = ctx.createRadialGradient(0, sy, 0, 0, sy, w * 0.5);
          const a = 0.34 * (0.5 + lum * 0.7);
          g.addColorStop(0, `rgba(0,0,0,${a})`);
          g.addColorStop(0.6, `rgba(0,0,0,${a * 0.45})`);
          g.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(0, sy, w * 0.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else if (p.placement === "wall") {
          ctx.shadowColor = `rgba(0,0,0,${0.18 + (1 - lum) * 0.2})`;
          ctx.shadowBlur = w * 0.045;
          ctx.shadowOffsetX = w * 0.012;
          ctx.shadowOffsetY = w * 0.02;
        } else {
          ctx.shadowColor = "rgba(0,0,0,0.12)";
          ctx.shadowBlur = w * 0.03;
          ctx.shadowOffsetY = w * 0.02;
        }
        if ("filter" in ctx) ctx.filter = `brightness(${bright.toFixed(2)}) saturate(0.96) contrast(1.02)`;
        if (it.flip) ctx.scale(-1, 1);
        ctx.drawImage(img, -w / 2, -h / 2, w, h);
        ctx.restore();

        // warm glow from lights
        if (lights && p.category === "lighting") {
          let gx = it.cx, gy = it.cy, gr = w * 0.9;
          if (p.kind === "pendant") { gy = it.cy - h / 2 + h * 0.8; gr = w * 1.1; }
          else if (p.kind === "chandelier") { gy = it.cy + h * 0.1; gr = w * 0.75; }
          else if (p.kind === "floor-lamp") { gy = it.cy - h / 2 + h * 0.3; gr = h * 0.5; }
          else if (p.kind === "table-lamp") { gy = it.cy - h / 2 + h * 0.2; gr = w * 1.4; }
          else if (p.kind === "sconce") { gy = it.cy + h * 0.1; gr = w * 1.6; }
          ctx.save();
          ctx.globalCompositeOperation = "screen";
          const g = ctx.createRadialGradient(gx, gy, 0, gx, gy, gr);
          const dark = 1 - lum;
          g.addColorStop(0, `rgba(255,214,140,${0.22 + dark * 0.35})`);
          g.addColorStop(0.45, `rgba(255,200,120,${0.1 + dark * 0.14})`);
          g.addColorStop(1, "rgba(255,190,110,0)");
          ctx.fillStyle = g;
          ctx.fillRect(gx - gr, gy - gr, gr * 2, gr * 2);
          ctx.restore();
        }
      }

      if (withUI && sel) {
        const it = items.find((i) => i.uid === sel);
        if (it) {
          const { w, h } = dimsOf(it);
          ctx.save();
          ctx.translate(it.cx, it.cy);
          ctx.rotate((it.rot * Math.PI) / 180);
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 3 * uiScale;
          ctx.strokeRect(-w / 2, -h / 2, w, h);
          ctx.strokeStyle = "#1c1b19";
          ctx.lineWidth = 1.5 * uiScale;
          ctx.setLineDash([6 * uiScale, 5 * uiScale]);
          ctx.strokeRect(-w / 2, -h / 2, w, h);
          ctx.setLineDash([]);
          ctx.beginPath();
          ctx.arc(w / 2, h / 2, 9 * uiScale, 0, Math.PI * 2);
          ctx.fillStyle = "#1c1b19";
          ctx.fill();
          ctx.strokeStyle = "#fff";
          ctx.lineWidth = 2 * uiScale;
          ctx.stroke();
          ctx.restore();
        }
      }
    },
    [ordered, dimsOf, getImg, lights, lumAt, sel, items]
  );

  useEffect(() => {
    const c = canvasRef.current;
    const base = baseRef.current;
    if (!c || !base || !room) return;
    if (c.width !== base.width) c.width = base.width;
    if (c.height !== base.height) c.height = base.height;
    const rect = c.getBoundingClientRect();
    paint(c.getContext("2d")!, true, rect.width ? base.width / rect.width : 1);
  }, [paint, room, tick, view]);

  const composite = useCallback(
    (type: "image/jpeg" | "image/png" = "image/jpeg") => {
      const base = baseRef.current!;
      const c = document.createElement("canvas");
      c.width = base.width;
      c.height = base.height;
      paint(c.getContext("2d")!, false, 1);
      return c;
    },
    [paint]
  );

  /* ---------- pointer interaction ---------- */
  const toCanvas = (e: React.PointerEvent) => {
    const c = canvasRef.current!;
    const r = c.getBoundingClientRect();
    return { x: ((e.clientX - r.left) * c.width) / r.width, y: ((e.clientY - r.top) * c.height) / r.height, ui: c.width / r.width };
  };
  const toLocal = (it: Item, x: number, y: number) => {
    const a = (-it.rot * Math.PI) / 180;
    const dx = x - it.cx, dy = y - it.cy;
    return { x: dx * Math.cos(a) - dy * Math.sin(a), y: dx * Math.sin(a) + dy * Math.cos(a) };
  };

  const onDown = (e: React.PointerEvent) => {
    if (view !== "instant") return;
    const { x, y, ui } = toCanvas(e);
    const cur = items.find((i) => i.uid === sel);
    if (cur) {
      const { w, h } = dimsOf(cur);
      const l = toLocal(cur, x, y);
      if (Math.hypot(l.x - w / 2, l.y - h / 2) < 18 * ui) {
        drag.current = { mode: "resize", uid: cur.uid, dx: 0, dy: 0 };
        (e.target as Element).setPointerCapture(e.pointerId);
        return;
      }
    }
    for (let i = ordered.length - 1; i >= 0; i--) {
      const it = ordered[i];
      const { w, h } = dimsOf(it);
      const l = toLocal(it, x, y);
      if (Math.abs(l.x) <= w / 2 && Math.abs(l.y) <= h / 2) {
        setSel(it.uid);
        drag.current = { mode: "move", uid: it.uid, dx: x - it.cx, dy: y - it.cy };
        (e.target as Element).setPointerCapture(e.pointerId);
        return;
      }
    }
    setSel(null);
  };
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const { x, y } = toCanvas(e);
    setItems((prev) =>
      prev.map((it) => {
        if (it.uid !== d.uid) return it;
        if (d.mode === "move") return { ...it, cx: clamp(x - d.dx, 0, room!.w), cy: clamp(y - d.dy, 0, room!.h) };
        const { w } = dimsOf(it);
        const l = toLocal(it, x, y);
        return { ...it, mult: clamp(it.mult * ((Math.abs(l.x) * 2) / w), 0.15, 4) };
      })
    );
  };
  const onUp = () => { drag.current = null; };

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (!sel || (e.target as HTMLElement)?.tagName === "INPUT" || (e.target as HTMLElement)?.tagName === "SELECT") return;
      if (e.key === "Delete" || e.key === "Backspace") { setItems((p) => p.filter((i) => i.uid !== sel)); setSel(null); }
      const step = e.shiftKey ? 20 : 4;
      const mv: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
      if (mv[e.key]) { e.preventDefault(); setItems((p) => p.map((i) => (i.uid === sel ? { ...i, cx: i.cx + mv[e.key][0], cy: i.cy + mv[e.key][1] } : i))); }
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [sel]);

  /* ---------- actions ---------- */
  const addProduct = (p: Product) => {
    const it = makeItem(p, p.finishes[0].name, p.sizes[0].name, items.length);
    if (!it) return;
    setItems((prev) => [...prev, it]);
    setSel(it.uid);
    setView("instant");
  };
  const patch = (uid: string, v: Partial<Item>) => setItems((prev) => prev.map((i) => (i.uid === uid ? { ...i, ...v } : i)));

  const download = (src?: string) => {
    const a = document.createElement("a");
    a.href = src ?? composite().toDataURL("image/jpeg", 0.92);
    a.download = "cuan-home-room-preview.jpg";
    a.click();
  };

  const toBlob = (c: HTMLCanvasElement) => new Promise<Blob>((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error("blob"))), "image/jpeg", 0.92));

  const generate = async () => {
    if (!room || items.length === 0) return;
    setMsg(null);
    if (aiConfigured === false) {
      setMsg({ type: "info", text: "AI rendering isn't switched on for this site yet — add an OPENAI_API_KEY or GEMINI_API_KEY and it will unlock automatically. Your instant preview below is fully usable and downloadable." });
      return;
    }
    setBusy(true);
    try {
      const fd = new FormData();
      fd.set("room", await toBlob(baseRef.current!), "room.jpg");
      fd.set("guide", await toBlob(composite()), "guide.jpg");
      const desc = items.map((it) => {
        const { p } = dimsOf(it);
        const s = p.sizes.find((x) => x.name === it.size);
        return `${p.name} (${p.subcategory.replace(/s$/, "").toLowerCase()}, ${it.finish} finish, ${p.material}, approx ${Math.round(p.widthCm * (s?.scale ?? 1))}cm wide × ${Math.round(p.heightCm * (s?.scale ?? 1))}cm high, ${p.placement}-mounted/placed)`;
      }).join("; ");
      fd.set("description", desc);
      fd.set("slugs", JSON.stringify(items.map((i) => byId.get(i.productId)!.slug)));
      const r = await fetch("/api/visualise", { method: "POST", body: fd });
      const j = await r.json();
      if (!r.ok) {
        if (j.error === "not_configured") { setAiConfigured(false); setMsg({ type: "info", text: "AI rendering isn't configured yet. Showing the instant preview." }); }
        else throw new Error(j.error ?? "Render failed");
      } else {
        setResult(j);
        setView("compare");
        setSel(null);
        setMsg({ type: "ok", text: `AI render created with ${j.provider}. Drag the slider to compare with your original photo.` });
      }
    } catch (e) {
      setMsg({ type: "error", text: (e as Error).message || "Something went wrong creating the render." });
    } finally {
      setBusy(false);
    }
  };

  const addAllToBasket = () => {
    items.forEach((it) => {
      const { p } = dimsOf(it);
      cart.add(p, { finish: it.finish, size: it.size, install: withInstall && p.installable }, false);
    });
    cart.setDrawerOpen(true);
  };

  /* ---------- derived UI data ---------- */
  const shown = products.filter((p) => (cat === "all" || p.category === cat) && (!q.trim() || `${p.name} ${p.subcategory}`.toLowerCase().includes(q.toLowerCase())));
  const total = items.reduce((s, it) => { const p = byId.get(it.productId)!; return s + unitPrice(p, it.finish, it.size); }, 0);
  const installTotal = items.reduce((s, it) => { const p = byId.get(it.productId)!; return s + (p.installable ? p.installFee : 0); }, 0);
  const selected = items.find((i) => i.uid === sel);

  const Step = ({ n, title, children }: { n: number; title: string; children: React.ReactNode }) => (
    <section className="border-b border-line py-6">
      <h2 className="mb-4 flex items-center gap-3 font-serif text-2xl"><span className="flex h-7 w-7 items-center justify-center rounded-full border border-ink font-sans text-[11px]">{n}</span>{title}</h2>
      {children}
    </section>
  );

  return (
    <div>
      <div className="bg-stone py-12 text-center">
        <div className="eyebrow text-brass">AI Room Visualiser</div>
        <h1 className="mt-3 font-serif text-5xl font-light sm:text-6xl">See it in your home first.</h1>
        <p className="mx-auto mt-3 max-w-xl px-5 text-sm leading-relaxed text-muted">Upload a photo of your room, add products, drag them into place and scale them to match. Then generate a photo-realistic AI render to share or buy with confidence.</p>
      </div>

      <div className="container-x grid gap-10 py-8 lg:grid-cols-[1fr_400px]">
        {/* Stage */}
        <div>
          {!room ? (
            <div
              onDragOver={(e) => { e.preventDefault(); setDropping(true); }}
              onDragLeave={() => setDropping(false)}
              onDrop={(e) => { e.preventDefault(); setDropping(false); onFile(e.dataTransfer.files?.[0]); }}
              className={`flex aspect-[4/3] flex-col items-center justify-center border border-dashed p-8 text-center transition ${dropping ? "border-ink bg-sand" : "border-ink/40 bg-stone"}`}
            >
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1"><rect x="3" y="5" width="18" height="14" rx="1" /><circle cx="8.5" cy="10" r="1.5" /><path d="m21 16-5-5-8 8" /></svg>
              <h2 className="mt-5 font-serif text-4xl">Upload a photo of your room</h2>
              <p className="mt-2 max-w-md text-sm text-muted">Drag & drop, or choose a photo. For best results use a straight-on, well-lit photo showing the wall, ceiling or floor area you&apos;re decorating.</p>
              <div className="mt-7 flex flex-wrap justify-center gap-3">
                <button onClick={() => fileRef.current?.click()} className="btn">Choose photo</button>
                <button onClick={() => loadRoomFromUrl("/images/sample-room.jpg")} className="btn btn-outline">Use a sample room</button>
              </div>
              <p className="mt-5 text-xs text-muted">Your photo stays in your browser unless you press “Generate AI render”.</p>
              {msg && <p className="mt-4 text-sm text-red-700">{msg.text}</p>}
            </div>
          ) : (
            <div>
              <div className="relative select-none overflow-hidden bg-sand" style={{ aspectRatio: `${room.w} / ${room.h}` }}>
                <canvas
                  ref={canvasRef}
                  onPointerDown={onDown}
                  onPointerMove={onMove}
                  onPointerUp={onUp}
                  onPointerCancel={onUp}
                  className={`absolute inset-0 h-full w-full touch-none ${view === "instant" ? "cursor-grab active:cursor-grabbing" : "invisible"}`}
                />
                {view !== "instant" && result && (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={result.image} alt="AI render of your room" className="absolute inset-0 h-full w-full object-contain" />
                    {view === "compare" && (
                      <>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={room.url} alt="Your original room" className="absolute inset-0 h-full w-full object-contain" style={{ clipPath: `inset(0 ${100 - cmp}% 0 0)` }} />
                        <div className="pointer-events-none absolute inset-y-0 w-px bg-white shadow" style={{ left: `${cmp}%` }}>
                          <span className="absolute left-1/2 top-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-xs shadow">⇆</span>
                        </div>
                        <input type="range" min={0} max={100} value={cmp} onChange={(e) => setCmp(+e.target.value)} aria-label="Compare before and after" className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0" />
                        <span className="absolute left-3 top-3 bg-white/90 px-2.5 py-1 text-[10px] uppercase tracking-[0.18em]">Original</span>
                        <span className="absolute right-3 top-3 bg-ink px-2.5 py-1 text-[10px] uppercase tracking-[0.18em] text-white">AI render</span>
                      </>
                    )}
                  </>
                )}
                {items.length === 0 && view === "instant" && (
                  <div className="pointer-events-none absolute inset-x-0 bottom-5 flex justify-center"><span className="bg-white/95 px-5 py-3 text-xs uppercase tracking-[0.16em] shadow">Add a product from the panel →</span></div>
                )}
                {busy && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-black/55 text-white backdrop-blur-sm">
                    <span className="spinner !h-8 !w-8" />
                    <div className="font-serif text-3xl">Creating your realistic render…</div>
                    <div className="text-xs uppercase tracking-[0.18em] text-white/70">This usually takes 20–40 seconds</div>
                  </div>
                )}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex gap-1 border border-line p-1">
                  {([["instant", "Instant preview"], ["compare", "Compare"], ["ai", "AI render"]] as const).map(([k, l]) => (
                    <button key={k} disabled={k !== "instant" && !result} onClick={() => setView(k)} className={`px-4 py-2 text-[11px] uppercase tracking-[0.14em] disabled:opacity-35 ${view === k ? "bg-ink text-white" : ""}`}>{l}</button>
                  ))}
                </div>
                <div className="flex flex-wrap gap-3">
                  <label className="flex cursor-pointer items-center gap-2 text-[12px] uppercase tracking-[0.12em]"><input type="checkbox" className="accent-ink" checked={lights} onChange={(e) => setLights(e.target.checked)} />Lights on</label>
                  <button onClick={() => fileRef.current?.click()} className="eyebrow link-u">Change photo</button>
                  <button onClick={() => download(view !== "instant" && result ? result.image : undefined)} disabled={items.length === 0} className="eyebrow link-u disabled:opacity-40">Download</button>
                </div>
              </div>
              {msg && (
                <div role="status" className={`mt-4 border p-4 text-sm leading-relaxed ${msg.type === "error" ? "border-red-300 bg-red-50 text-red-800" : msg.type === "ok" ? "border-emerald-300 bg-emerald-50 text-emerald-900" : "border-amber-300 bg-amber-50 text-amber-900"}`}>{msg.text}</div>
              )}
              <p className="mt-4 text-xs text-muted">Tip: drag to move · drag the round handle to resize · arrow keys nudge · Delete removes. Set the room width below so products appear at true-to-life scale.</p>
            </div>
          )}
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => { onFile(e.target.files?.[0]); e.target.value = ""; }} />
        </div>

        {/* Panel */}
        <aside className="lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto lg:pr-2">
          <Step n={1} title="Your room">
            {room ? (
              <div>
                <label className="label flex justify-between"><span>Visible wall width in photo</span><span className="normal-case tracking-normal text-ink">{roomWidthM.toFixed(1)} m</span></label>
                <input type="range" min={1.5} max={8} step={0.1} value={roomWidthM} onChange={(e) => setRoomWidthM(+e.target.value)} className="w-full accent-ink" />
                <p className="mt-1 text-xs text-muted">Used to scale products realistically. Most living-room photos show 3–5 m.</p>
              </div>
            ) : (
              <p className="text-sm text-muted">Upload a photo to begin — or try our sample room.</p>
            )}
          </Step>

          <Step n={2} title="Choose products">
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products…" className="field mb-3 !py-2.5" />
            <div className="mb-3 flex flex-wrap gap-2">
              {[{ slug: "all", name: "All" }, ...CATEGORIES].map((c) => (
                <button key={c.slug} onClick={() => setCat(c.slug)} className={`border px-3 py-1.5 text-[10.5px] uppercase tracking-[0.14em] ${cat === c.slug ? "border-ink bg-ink text-white" : "border-line"}`}>{c.name}</button>
              ))}
            </div>
            <ul className="grid max-h-[300px] grid-cols-2 gap-2 overflow-y-auto pr-1">
              {shown.map((p) => (
                <li key={p.id}>
                  <button disabled={!room} onClick={() => addProduct(p)} className="group w-full border border-line text-left transition hover:border-ink disabled:opacity-50">
                    <div className="flex aspect-square items-center justify-center bg-stone p-3"><ProductArt kind={p.kind} hex={p.finishes[0].hex} className={artFit(p.kind)} /></div>
                    <div className="p-2.5">
                      <div className="truncate font-serif text-[15px] leading-tight">{p.name}</div>
                      <div className="flex justify-between text-[11px] text-muted"><span>{fmt(p.price)}</span><span className="group-hover:text-ink">+ Add</span></div>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
            {!room && <p className="mt-2 text-xs text-muted">Upload a room photo first to place products.</p>}
          </Step>

          <Step n={3} title="Your scene">
            {items.length === 0 ? <p className="text-sm text-muted">Nothing added yet.</p> : (
              <ul className="space-y-3">
                {items.map((it) => {
                  const { p, hex } = dimsOf(it);
                  const active = it.uid === sel;
                  return (
                    <li key={it.uid} className={`border p-3 ${active ? "border-ink bg-stone" : "border-line"}`} onClick={() => { setSel(it.uid); setView("instant"); }}>
                      <div className="flex items-center gap-3">
                        <div className="flex h-12 w-10 items-center justify-center bg-white p-1"><ProductArt kind={p.kind} hex={hex} className="h-full w-full" /></div>
                        <div className="min-w-0 flex-1">
                          <div className="truncate font-serif text-lg leading-tight">{p.name}</div>
                          <div className="text-xs text-muted">{fmt(unitPrice(p, it.finish, it.size))}</div>
                        </div>
                        <button onClick={(e) => { e.stopPropagation(); setItems((prev) => prev.filter((x) => x.uid !== it.uid)); if (sel === it.uid) setSel(null); }} className="px-2 text-xl text-muted hover:text-ink" aria-label="Remove">×</button>
                      </div>
                      {active && (
                        <div className="mt-3 space-y-3 border-t border-line pt-3" onClick={(e) => e.stopPropagation()}>
                          <div className="flex flex-wrap gap-2">
                            {p.finishes.map((f) => (
                              <button key={f.name} title={f.name} aria-label={f.name} onClick={() => patch(it.uid, { finish: f.name })} className={`h-7 w-7 rounded-full border-2 border-white outline outline-1 ${it.finish === f.name ? "outline-2 outline-ink" : "outline-line"}`} style={{ background: f.hex }} />
                            ))}
                          </div>
                          {p.sizes.length > 1 && (
                            <select className="field !py-2 text-[13px]" value={it.size} onChange={(e) => patch(it.uid, { size: e.target.value })}>{p.sizes.map((s) => (<option key={s.name}>{s.name}</option>))}</select>
                          )}
                          <label className="label !mb-1 flex justify-between"><span>Scale</span><span>{Math.round(it.mult * 100)}%</span></label>
                          <input type="range" min={0.2} max={3} step={0.01} value={it.mult} onChange={(e) => patch(it.uid, { mult: +e.target.value })} className="w-full accent-ink" />
                          <label className="label !mb-1 flex justify-between"><span>Rotate</span><span>{it.rot}°</span></label>
                          <input type="range" min={-45} max={45} step={1} value={it.rot} onChange={(e) => patch(it.uid, { rot: +e.target.value })} className="w-full accent-ink" />
                          <div className="flex gap-4 text-[11px] uppercase tracking-[0.14em]">
                            <button onClick={() => patch(it.uid, { flip: !it.flip })} className="link-u">Flip</button>
                            <button onClick={() => patch(it.uid, { mult: 1, rot: 0 })} className="link-u">Reset</button>
                            <Link href={`/product/${p.slug}`} className="link-u ml-auto">Details</Link>
                          </div>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
            {selected && void 0}
          </Step>

          <section className="py-6">
            <button onClick={generate} disabled={!room || items.length === 0 || busy} className="btn w-full">
              {busy ? <span className="spinner" /> : "✦ Generate AI render"}
            </button>
            <p className="mt-2 text-center text-xs text-muted">
              {aiConfigured === null ? "" : aiConfigured ? "Creates a photo-realistic image with correct light, shadow and perspective." : "AI render activates when an AI key is configured — the instant preview works now."}
            </p>

            {items.length > 0 && (
              <div className="mt-6 border border-line p-5">
                <div className="flex items-baseline justify-between"><span className="eyebrow">Your selection</span><span className="font-serif text-2xl">{fmt(total)}</span></div>
                {installTotal > 0 && (
                  <label className="mt-3 flex cursor-pointer items-start gap-2.5 text-[13px]">
                    <input type="checkbox" checked={withInstall} onChange={(e) => setWithInstall(e.target.checked)} className="mt-0.5 accent-ink" />
                    <span>Include professional installation <b>+{fmt(installTotal)}</b> <span className="text-muted">— book a date at checkout</span></span>
                  </label>
                )}
                <button onClick={addAllToBasket} className="btn btn-outline mt-4 w-full">Add {items.length} {items.length === 1 ? "item" : "items"} to basket</button>
              </div>
            )}
            {room && (
              <button onClick={() => { setItems([]); setSel(null); setResult(null); setView("instant"); setMsg(null); }} className="eyebrow link-u mt-5 block">Clear scene</button>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}

function artFit(kind: string) {
  const wide = kind === "sofa" || kind === "coffee-table" || kind === "rug";
  return wide ? "w-full" : "h-full";
}
