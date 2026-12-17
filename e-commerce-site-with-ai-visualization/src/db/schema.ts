import {
  boolean,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
  index,
} from "drizzle-orm/pg-core";

export type Finish = { name: string; hex: string; priceDelta: number };
export type SizeOpt = { name: string; priceDelta: number; scale: number };

export const products = pgTable("products", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  sku: text("sku").notNull(),
  name: text("name").notNull(),
  category: text("category").notNull(), // lighting | furniture | wall-decor | accessories
  subcategory: text("subcategory").notNull(),
  kind: text("kind").notNull(), // drives illustration + visualiser behaviour
  placement: text("placement").notNull(), // ceiling | wall | floor | surface
  description: text("description").notNull(),
  price: integer("price").notNull(), // cents, VAT inclusive
  compareAt: integer("compare_at"),
  widthCm: integer("width_cm").notNull(),
  heightCm: integer("height_cm").notNull(),
  depthCm: integer("depth_cm").notNull(),
  material: text("material").notNull(),
  specs: jsonb("specs").$type<Record<string, string>>().notNull(),
  finishes: jsonb("finishes").$type<Finish[]>().notNull(),
  sizes: jsonb("sizes").$type<SizeOpt[]>().notNull(),
  installable: boolean("installable").notNull().default(true),
  installFee: integer("install_fee").notNull().default(0),
  installMinutes: integer("install_minutes").notNull().default(0),
  stock: integer("stock").notNull().default(20),
  featured: boolean("featured").notNull().default(false),
  isNew: boolean("is_new").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type OrderItem = {
  productId: number;
  slug: string;
  name: string;
  kind: string;
  finish: string;
  finishHex: string;
  size: string;
  qty: number;
  unitPrice: number;
  install: boolean;
  installFee: number;
  installMinutes: number;
};

export const orders = pgTable(
  "orders",
  {
    id: serial("id").primaryKey(),
    reference: text("reference").notNull().unique(),
    email: text("email").notNull(),
    name: text("name").notNull(),
    phone: text("phone").notNull(),
    address: jsonb("address").$type<Record<string, string>>().notNull(),
    items: jsonb("items").$type<OrderItem[]>().notNull(),
    subtotal: integer("subtotal").notNull(),
    installTotal: integer("install_total").notNull(),
    shipping: integer("shipping").notNull(),
    vat: integer("vat").notNull(),
    total: integer("total").notNull(),
    status: text("status").notNull().default("pending"),
    paymentStatus: text("payment_status").notNull().default("unpaid"),
    paymentMethod: text("payment_method").notNull().default("card"),
    paymentRef: text("payment_ref"),
    bookingReference: text("booking_reference"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [index("orders_email_idx").on(t.email)]
);

export const bookings = pgTable(
  "bookings",
  {
    id: serial("id").primaryKey(),
    reference: text("reference").notNull().unique(),
    orderReference: text("order_reference"),
    name: text("name").notNull(),
    email: text("email").notNull(),
    phone: text("phone").notNull(),
    address: jsonb("address").$type<Record<string, string>>().notNull(),
    date: text("date").notNull(), // YYYY-MM-DD
    slot: text("slot").notNull(), // morning | afternoon | fullday
    items: jsonb("items").$type<OrderItem[]>().notNull(),
    estMinutes: integer("est_minutes").notNull(),
    installTotal: integer("install_total").notNull(),
    notes: text("notes"),
    status: text("status").notNull().default("confirmed"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [index("bookings_date_idx").on(t.date)]
);

export const visualisations = pgTable("visualisations", {
  id: serial("id").primaryKey(),
  mode: text("mode").notNull(), // ai | instant
  productSlugs: jsonb("product_slugs").$type<string[]>().notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});
