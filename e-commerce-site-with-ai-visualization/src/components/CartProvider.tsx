"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Product } from "@/lib/pricing";
import { shippingFor, unitPrice } from "@/lib/pricing";

export type CartLine = {
  key: string;
  productId: number;
  slug: string;
  name: string;
  kind: string;
  finish: string;
  finishHex: string;
  size: string;
  qty: number;
  unitPrice: number;
  installable: boolean;
  install: boolean;
  installFee: number;
  installMinutes: number;
};

type Ctx = {
  lines: CartLine[];
  ready: boolean;
  count: number;
  subtotal: number;
  installTotal: number;
  shipping: number;
  total: number;
  installMinutes: number;
  drawerOpen: boolean;
  setDrawerOpen: (v: boolean) => void;
  add: (p: Product, opts: { finish: string; size: string; qty?: number; install?: boolean }, openDrawer?: boolean) => void;
  setQty: (key: string, qty: number) => void;
  setInstall: (key: string, v: boolean) => void;
  remove: (key: string) => void;
  clear: () => void;
};

const CartCtx = createContext<Ctx | null>(null);
const KEY = "cuan-cart-v1";

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setLines(JSON.parse(raw));
    } catch {}
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(KEY, JSON.stringify(lines));
  }, [lines, ready]);

  const add: Ctx["add"] = useCallback((p, o, openDrawer = true) => {
    const f = p.finishes.find((x) => x.name === o.finish) ?? p.finishes[0];
    const s = p.sizes.find((x) => x.name === o.size) ?? p.sizes[0];
    const install = !!o.install && p.installable;
    const key = `${p.id}|${f.name}|${s.name}`;
    setLines((prev) => {
      const ex = prev.find((l) => l.key === key);
      if (ex) {
        return prev.map((l) => (l.key === key ? { ...l, qty: Math.min(20, l.qty + (o.qty ?? 1)), install: l.install || install } : l));
      }
      return [
        ...prev,
        {
          key, productId: p.id, slug: p.slug, name: p.name, kind: p.kind,
          finish: f.name, finishHex: f.hex, size: s.name, qty: o.qty ?? 1,
          unitPrice: unitPrice(p, f.name, s.name),
          installable: p.installable, install, installFee: p.installFee, installMinutes: p.installMinutes,
        },
      ];
    });
    if (openDrawer) setDrawerOpen(true);
  }, []);

  const value = useMemo<Ctx>(() => {
    const subtotal = lines.reduce((s, l) => s + l.unitPrice * l.qty, 0);
    const installLines = lines.filter((l) => l.install);
    const installTotal = installLines.reduce((s, l) => s + l.installFee * l.qty, 0);
    const shipping = shippingFor(subtotal, installLines.length > 0);
    return {
      lines, ready,
      count: lines.reduce((s, l) => s + l.qty, 0),
      subtotal, installTotal, shipping,
      total: subtotal + installTotal + shipping,
      installMinutes: installLines.reduce((s, l) => s + l.installMinutes * l.qty, 0),
      drawerOpen, setDrawerOpen, add,
      setQty: (key, qty) => setLines((p) => (qty <= 0 ? p.filter((l) => l.key !== key) : p.map((l) => (l.key === key ? { ...l, qty: Math.min(20, qty) } : l)))),
      setInstall: (key, v) => setLines((p) => p.map((l) => (l.key === key ? { ...l, install: v && l.installable } : l))),
      remove: (key) => setLines((p) => p.filter((l) => l.key !== key)),
      clear: () => setLines([]),
    };
  }, [lines, ready, drawerOpen, add]);

  return <CartCtx.Provider value={value}>{children}</CartCtx.Provider>;
}

export function useCart() {
  const c = useContext(CartCtx);
  if (!c) throw new Error("useCart must be used within CartProvider");
  return c;
}
