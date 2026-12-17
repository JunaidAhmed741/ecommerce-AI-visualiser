import type { products } from "@/db/schema";

export type Product = typeof products.$inferSelect;

export const BRAND = {
  name: "Cuan Home",
  tagline: "Considered lighting, furniture & décor — installed by experts across Ireland.",
  email: "hello@cuanhome.ie",
  phone: "+353 1 555 0142",
};

export const VAT_RATE = 0.23;
export const FREE_SHIPPING_THRESHOLD = 25000;
export const SHIPPING_FLAT = 995;

export function fmt(cents: number) {
  return new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR" }).format(cents / 100);
}

export function unitPrice(p: Pick<Product, "price" | "finishes" | "sizes">, finish: string, size: string) {
  const f = p.finishes.find((x) => x.name === finish);
  const s = p.sizes.find((x) => x.name === size);
  return p.price + (f?.priceDelta ?? 0) + (s?.priceDelta ?? 0);
}

export function shippingFor(subtotal: number, hasInstall: boolean) {
  if (subtotal === 0) return 0;
  return subtotal >= FREE_SHIPPING_THRESHOLD || hasInstall ? 0 : SHIPPING_FLAT;
}

// Prices are VAT-inclusive (Irish standard rate 23%). Returns the VAT contained in a gross amount.
export function vatIn(gross: number) {
  return Math.round((gross * VAT_RATE) / (1 + VAT_RATE));
}

export const COUNTIES = [
  "Carlow","Cavan","Clare","Cork","Donegal","Dublin","Galway","Kerry","Kildare","Kilkenny","Laois","Leitrim","Limerick","Longford","Louth","Mayo","Meath","Monaghan","Offaly","Roscommon","Sligo","Tipperary","Waterford","Westmeath","Wexford","Wicklow",
];

export function genRef(prefix: string) {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let s = "";
  for (let i = 0; i < 6; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return `${prefix}-${s}`;
}
