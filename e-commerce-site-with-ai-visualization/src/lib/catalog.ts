import type { Finish, SizeOpt } from "@/db/schema";

export const CATEGORIES = [
  { slug: "lighting", name: "Lighting", blurb: "Pendants, chandeliers, lamps and sconces", image: "/images/lighting.jpg", subs: ["Pendants", "Chandeliers", "Floor Lamps", "Table Lamps", "Sconces"] },
  { slug: "furniture", name: "Furniture", blurb: "Seating and tables, made to last", image: "/images/furniture.jpg", subs: ["Armchairs", "Sofas", "Side Tables", "Coffee Tables"] },
  { slug: "wall-decor", name: "Wall Décor", blurb: "Mirrors and art for every wall", image: "/images/walldecor.jpg", subs: ["Mirrors", "Wall Art"] },
  { slug: "accessories", name: "Accessories", blurb: "Rugs, vases and finishing touches", image: "/images/hero.jpg", subs: ["Rugs", "Vases"] },
] as const;

const metals: Finish[] = [
  { name: "Antique Brass", hex: "#b08d57", priceDelta: 0 },
  { name: "Polished Nickel", hex: "#b9bcc0", priceDelta: 2000 },
  { name: "Matte Black", hex: "#2f2f2f", priceDelta: 0 },
  { name: "Aged Bronze", hex: "#6b4f36", priceDelta: 1000 },
];
const fabrics: Finish[] = [
  { name: "Ivory Bouclé", hex: "#e8e0d0", priceDelta: 0 },
  { name: "Oat Linen", hex: "#cdbfa6", priceDelta: 0 },
  { name: "Sage Velvet", hex: "#8e9a7e", priceDelta: 4000 },
  { name: "Charcoal Wool", hex: "#4a4a4a", priceDelta: 0 },
  { name: "Terracotta", hex: "#b4694a", priceDelta: 4000 },
];
const woods: Finish[] = [
  { name: "Natural Oak", hex: "#c2a07a", priceDelta: 0 },
  { name: "Walnut", hex: "#6b4a33", priceDelta: 3000 },
  { name: "Ebonised Ash", hex: "#2e2a27", priceDelta: 3000 },
];
const ceramics: Finish[] = [
  { name: "Chalk White", hex: "#ece7dc", priceDelta: 0 },
  { name: "Sage Glaze", hex: "#8e9a7e", priceDelta: 0 },
  { name: "Ink Blue", hex: "#2f3e57", priceDelta: 1000 },
  { name: "Terracotta", hex: "#b4694a", priceDelta: 0 },
];
const rugs: Finish[] = [
  { name: "Sand", hex: "#d8cbb2", priceDelta: 0 },
  { name: "Slate", hex: "#8d949a", priceDelta: 0 },
  { name: "Rust", hex: "#a85d3f", priceDelta: 2000 },
];

const sz3 = (d1 = 0, d2 = 0, d3 = 0): SizeOpt[] => [
  { name: "Small", priceDelta: d1, scale: 0.8 },
  { name: "Medium", priceDelta: d2, scale: 1 },
  { name: "Large", priceDelta: d3, scale: 1.25 },
];
const sz1 = (name = "Standard"): SizeOpt[] => [{ name, priceDelta: 0, scale: 1 }];

type Seed = {
  slug: string; name: string; category: string; subcategory: string; kind: string;
  placement: "ceiling" | "wall" | "floor" | "surface";
  tagline: string; price: number; compareAt?: number;
  w: number; h: number; d: number; material: string;
  finishes: Finish[]; sizes: SizeOpt[];
  install?: [number, number]; // fee cents, minutes
  featured?: boolean; isNew?: boolean; weight: number; bulb?: string;
};

const seeds: Seed[] = [
  { slug: "liffey-dome-pendant", name: "Liffey Dome Pendant", category: "lighting", subcategory: "Pendants", kind: "pendant", placement: "ceiling", tagline: "A spun-metal dome with a warm, glowing interior.", price: 28900, w: 45, h: 38, d: 45, material: "Spun brass & steel", finishes: metals, sizes: sz3(-5000, 0, 9000), install: [8900, 60], featured: true, weight: 3.2, bulb: "E27, max 40W" },
  { slug: "burren-chandelier", name: "Burren Chandelier", category: "lighting", subcategory: "Chandeliers", kind: "chandelier", placement: "ceiling", tagline: "A sculptural ring chandelier with five candle lights.", price: 69500, compareAt: 79500, w: 80, h: 80, d: 80, material: "Solid brass", finishes: metals, sizes: sz3(-10000, 0, 24000), install: [14900, 120], featured: true, weight: 7.8, bulb: "5 × E14, max 25W" },
  { slug: "dalkey-mini-pendant", name: "Dalkey Mini Pendant", category: "lighting", subcategory: "Pendants", kind: "pendant", placement: "ceiling", tagline: "Compact and refined — perfect in pairs over an island.", price: 17900, w: 28, h: 24, d: 28, material: "Spun aluminium", finishes: metals, sizes: sz3(-2000, 0, 5000), install: [7900, 45], isNew: true, weight: 1.8, bulb: "E27, max 25W" },
  { slug: "wicklow-floor-lamp", name: "Wicklow Floor Lamp", category: "lighting", subcategory: "Floor Lamps", kind: "floor-lamp", placement: "floor", tagline: "A slender stem and drum linen shade.", price: 32900, w: 45, h: 160, d: 45, material: "Brass & linen", finishes: metals, sizes: sz1("Tall 160cm"), weight: 4.6, bulb: "E27, max 40W", featured: true },
  { slug: "dingle-table-lamp", name: "Dingle Table Lamp", category: "lighting", subcategory: "Table Lamps", kind: "table-lamp", placement: "surface", tagline: "A hand-glazed ceramic base with a tapered linen shade.", price: 21900, w: 38, h: 58, d: 38, material: "Glazed ceramic & linen", finishes: ceramics, sizes: sz3(-3000, 0, 5000), weight: 3.4, bulb: "E27, max 40W", isNew: true },
  { slug: "kerry-wall-sconce", name: "Kerry Wall Sconce", category: "lighting", subcategory: "Sconces", kind: "sconce", placement: "wall", tagline: "A softly curved arm with a pleated shade.", price: 15900, w: 24, h: 34, d: 22, material: "Brass & linen", finishes: metals, sizes: sz1(), install: [6900, 45], weight: 1.9, bulb: "E14, max 25W" },
  { slug: "moher-arc-pendant", name: "Moher Arc Pendant", category: "lighting", subcategory: "Pendants", kind: "pendant", placement: "ceiling", tagline: "Generous proportions for dining rooms and double-height halls.", price: 39500, w: 60, h: 50, d: 60, material: "Hand-finished steel", finishes: metals, sizes: sz3(-8000, 0, 12000), install: [9900, 75], weight: 5.1, bulb: "E27, max 60W" },
  { slug: "slane-sconce", name: "Slane Petite Sconce", category: "lighting", subcategory: "Sconces", kind: "sconce", placement: "wall", tagline: "Compact bedside or hallway lighting, plug-in or hardwired.", price: 11900, w: 18, h: 26, d: 18, material: "Brass & linen", finishes: metals, sizes: sz1(), install: [5900, 40], weight: 1.2, bulb: "E14, max 25W" },
  { slug: "clare-barrel-armchair", name: "Clare Barrel Armchair", category: "furniture", subcategory: "Armchairs", kind: "armchair", placement: "floor", tagline: "Deeply curved, generously padded, hand-upholstered.", price: 89500, w: 78, h: 76, d: 80, material: "Beech frame, bouclé upholstery", finishes: fabrics, sizes: sz1(), install: [4900, 30], featured: true, weight: 21 },
  { slug: "sligo-sofa", name: "Sligo Three-Seat Sofa", category: "furniture", subcategory: "Sofas", kind: "sofa", placement: "floor", tagline: "A low, deep silhouette with feather-wrapped cushions.", price: 189500, compareAt: 215000, w: 220, h: 82, d: 98, material: "Kiln-dried hardwood, feather-wrap foam", finishes: fabrics, sizes: [{ name: "2-Seater (180cm)", priceDelta: -30000, scale: 0.82 }, { name: "3-Seater (220cm)", priceDelta: 0, scale: 1 }, { name: "4-Seater (260cm)", priceDelta: 40000, scale: 1.18 }], install: [7900, 45], featured: true, weight: 68 },
  { slug: "howth-side-table", name: "Howth Side Table", category: "furniture", subcategory: "Side Tables", kind: "side-table", placement: "floor", tagline: "A round top on splayed legs, in solid timber.", price: 24500, w: 48, h: 52, d: 48, material: "Solid ash", finishes: woods, sizes: sz1(), weight: 6.5 },
  { slug: "mourne-coffee-table", name: "Mourne Coffee Table", category: "furniture", subcategory: "Coffee Tables", kind: "coffee-table", placement: "floor", tagline: "A broad, low table with a soft-edged top.", price: 46500, w: 120, h: 40, d: 65, material: "Solid oak", finishes: woods, sizes: [{ name: "110cm", priceDelta: -6000, scale: 0.92 }, { name: "130cm", priceDelta: 9000, scale: 1.1 }], install: [3900, 30], weight: 24, isNew: true },
  { slug: "tipperary-armchair", name: "Tipperary Accent Chair", category: "furniture", subcategory: "Armchairs", kind: "armchair", placement: "floor", tagline: "A smaller-scale chair that suits bedrooms and reading nooks.", price: 59500, w: 68, h: 72, d: 72, material: "Beech frame, linen upholstery", finishes: fabrics, sizes: sz1(), install: [4900, 30], weight: 15 },
  { slug: "wexford-sofa", name: "Wexford Cloud Sofa", category: "furniture", subcategory: "Sofas", kind: "sofa", placement: "floor", tagline: "Deep, relaxed and pillowy — made for family rooms.", price: 229500, w: 240, h: 85, d: 105, material: "Hardwood frame, feather-wrap foam", finishes: fabrics, sizes: [{ name: "3-Seater (240cm)", priceDelta: 0, scale: 1 }, { name: "4-Seater (280cm)", priceDelta: 45000, scale: 1.16 }], install: [7900, 45], weight: 78 },
  { slug: "aran-round-mirror", name: "Aran Round Mirror", category: "wall-decor", subcategory: "Mirrors", kind: "mirror", placement: "wall", tagline: "A slim metal frame with a hand-finished edge.", price: 22900, w: 80, h: 80, d: 4, material: "Brass-finish steel, bevelled glass", finishes: metals, sizes: [{ name: "60cm", priceDelta: -6000, scale: 0.75 }, { name: "80cm", priceDelta: 0, scale: 1 }, { name: "100cm", priceDelta: 12000, scale: 1.25 }], install: [5900, 40], featured: true, weight: 6.5 },
  { slug: "galway-arch-mirror", name: "Galway Arch Mirror", category: "wall-decor", subcategory: "Mirrors", kind: "mirror-arch", placement: "wall", tagline: "A tall arched mirror to lean or hang.", price: 31900, w: 70, h: 160, d: 4, material: "Powder-coated steel, bevelled glass", finishes: metals, sizes: sz1("160 × 70cm"), install: [5900, 40], weight: 14 },
  { slug: "connemara-framed-art", name: "Connemara Framed Art", category: "wall-decor", subcategory: "Wall Art", kind: "wall-art", placement: "wall", tagline: "Landscape-inspired giclée print on cotton rag paper.", price: 14900, w: 60, h: 75, d: 3, material: "Giclée print, solid oak frame", finishes: woods, sizes: [{ name: "60 × 75cm", priceDelta: 0, scale: 1 }, { name: "80 × 100cm", priceDelta: 9000, scale: 1.33 }], install: [3900, 25], weight: 3.5 },
  { slug: "achill-large-art", name: "Achill Statement Art", category: "wall-decor", subcategory: "Wall Art", kind: "wall-art", placement: "wall", tagline: "Oversized abstract for a feature wall.", price: 32900, w: 90, h: 112, d: 4, material: "Giclée print, brass frame", finishes: metals, sizes: sz1("90 × 112cm"), install: [4900, 30], isNew: true, weight: 6.8 },
  { slug: "donegal-wool-rug", name: "Donegal Wool Rug", category: "accessories", subcategory: "Rugs", kind: "rug", placement: "floor", tagline: "Hand-tufted wool with a tonal border.", price: 38900, w: 200, h: 5, d: 290, material: "100% New Zealand wool", finishes: rugs, sizes: [{ name: "160 × 230cm", priceDelta: -9000, scale: 0.8 }, { name: "200 × 290cm", priceDelta: 0, scale: 1 }, { name: "240 × 340cm", priceDelta: 24000, scale: 1.2 }], install: [2900, 20], featured: true, weight: 14 },
  { slug: "skellig-vase", name: "Skellig Ceramic Vase", category: "accessories", subcategory: "Vases", kind: "vase", placement: "surface", tagline: "A hand-thrown ceramic vase with a reactive glaze.", price: 8900, w: 22, h: 40, d: 22, material: "Hand-glazed stoneware", finishes: ceramics, sizes: sz3(-2000, 0, 4000), weight: 2.4, featured: true },
  { slug: "blasket-bottle-vase", name: "Blasket Bottle Vase", category: "accessories", subcategory: "Vases", kind: "vase", placement: "surface", tagline: "A narrow-necked bottle for dried stems.", price: 6500, w: 16, h: 32, d: 16, material: "Glazed stoneware", finishes: ceramics, sizes: sz1(), weight: 1.4, isNew: true },
  { slug: "antrim-pendant", name: "Antrim Cluster Pendant", category: "lighting", subcategory: "Chandeliers", kind: "chandelier", placement: "ceiling", tagline: "A lighter, more contemporary take on the ring chandelier.", price: 45900, w: 65, h: 65, d: 65, material: "Brushed steel", finishes: metals, sizes: sz3(-8000, 0, 15000), install: [12900, 100], weight: 5.9, bulb: "5 × E14, max 25W" },
  { slug: "lissadell-table-lamp", name: "Lissadell Table Lamp", category: "lighting", subcategory: "Table Lamps", kind: "table-lamp", placement: "surface", tagline: "A gourd-shaped base with a soft glow.", price: 18900, w: 34, h: 52, d: 34, material: "Glazed ceramic & linen", finishes: ceramics, sizes: sz1(), weight: 3.1, bulb: "E27, max 40W" },
  { slug: "kilkenny-rug", name: "Kilkenny Flatweave Rug", category: "accessories", subcategory: "Rugs", kind: "rug", placement: "floor", tagline: "A hard-wearing flatweave for busy living spaces.", price: 24900, w: 160, h: 5, d: 230, material: "Wool & cotton blend", finishes: rugs, sizes: [{ name: "160 × 230cm", priceDelta: 0, scale: 1 }, { name: "200 × 290cm", priceDelta: 14000, scale: 1.25 }], install: [2900, 20], weight: 8 },
  { slug: "doolin-floor-lamp", name: "Doolin Arc Floor Lamp", category: "lighting", subcategory: "Floor Lamps", kind: "floor-lamp", placement: "floor", tagline: "A statement reading lamp with a weighted base.", price: 27900, w: 40, h: 150, d: 40, material: "Steel & linen", finishes: metals, sizes: sz1("150cm"), weight: 5.2, bulb: "E27, max 40W", isNew: true },
];

export type SeedRow = ReturnType<typeof toRow>;

function specsFor(s: Seed): Record<string, string> {
  const specs: Record<string, string> = {
    SKU: "",
    Material: s.material,
    Dimensions: s.kind === "rug" ? `W ${s.w} × L ${s.d} cm` : `W ${s.w} × H ${s.h} × D ${s.d} cm`,
    Weight: `${s.weight} kg`,
  };
  if (s.category === "lighting") {
    specs["Light source"] = s.bulb ?? "E27";
    specs["Voltage"] = "230V, CE & UKCA certified";
    if (s.placement === "ceiling") specs["Cable drop"] = "Adjustable up to 150 cm";
    if (s.placement === "wall") specs["Fitting"] = "Hardwired, requires qualified electrician";
    if (s.placement === "floor" || s.placement === "surface") specs["Plug"] = "Type G (Irish/UK), 2m cable";
    specs["Dimmable"] = "Yes, with compatible dimmer";
  }
  if (s.category === "furniture") {
    specs["Assembly"] = "Delivered assembled or with simple fixings";
    specs["Care"] = "Spot clean / wipe with a damp cloth";
  }
  if (s.category === "wall-decor") {
    specs["Hanging"] = "Pre-fitted hanging system";
    specs["Care"] = "Dry microfibre cloth";
  }
  specs["Warranty"] = "2-year manufacturer warranty";
  return specs;
}

export function toRow(s: Seed, i: number) {
  const sku = `${s.kind.slice(0, 3).toUpperCase()}-${(1000 + i * 17).toString()}`;
  const specs = specsFor(s);
  specs.SKU = sku;
  return {
    slug: s.slug,
    sku,
    name: s.name,
    category: s.category,
    subcategory: s.subcategory,
    kind: s.kind,
    placement: s.placement,
    description: `${s.tagline} The ${s.name} is crafted from ${s.material.toLowerCase()} and finished by hand, so every piece carries subtle variations that give it character. Designed to sit comfortably in contemporary and traditional Irish homes alike.${s.install ? " Professional installation is available nationwide — add it at checkout and choose a date that suits you." : ""}`,
    price: s.price,
    compareAt: s.compareAt ?? null,
    widthCm: s.w,
    heightCm: s.h,
    depthCm: s.d,
    material: s.material,
    specs,
    finishes: s.finishes,
    sizes: s.sizes,
    installable: !!s.install,
    installFee: s.install?.[0] ?? 0,
    installMinutes: s.install?.[1] ?? 0,
    stock: 12 + ((i * 7) % 25),
    featured: !!s.featured,
    isNew: !!s.isNew,
  };
}

export const seedRows = seeds.map(toRow);
