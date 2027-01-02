// Storefront rules shared by the browser (cart, product pages) and the server
// (payment). The server always re-prices an order from these rules, so the
// amount charged never depends on prices sent by the browser.
//
// Pack, price, minimum and volume-discount rules per buyer type follow the
// Monarch Flavor reference store.

import {
  PACK_SIZES,
  PACK_SIZE_KG,
  PACK_SIZE_LABEL,
  SPICE_BY_ID,
  featuredBoxSize,
  formatINR,
  retailPrice,
  spiceImg,
  type PackFormat,
  type PackSize,
  type Spice,
} from "@/data/spices";

/* ---------------- Buyer types ---------------- */

export type Role = "customer" | "retailer" | "wholesaler" | "exporter";
export type PayMethod = "upi" | "card" | "netbanking" | "cod" | "bank";
export type Currency = "INR" | "USD" | "AED" | "GBP" | "EUR" | "AUD";

export const ROLE_ORDER: Role[] = ["customer", "retailer", "wholesaler", "exporter"];

export const ROLES: Record<Role, {
  name: string;
  plural: string;
  tagline: string;
  blurb: string;
  moq: string;
  packs: string;
  delivery: string;
  pay: PayMethod[];
  quote: boolean;
  currency: Currency;
  image: string;
}> = {
  customer: {
    name: "Customer",
    plural: "Customers",
    tagline: "For your kitchen",
    blurb: "Buy for your kitchen. Jars, refill pouches and boxes, delivered to your door.",
    moq: "No minimum order",
    packs: "Jars, refill pouches and boxes",
    delivery: "Free delivery over ₹999",
    pay: ["upi", "card", "netbanking", "cod"],
    quote: false,
    currency: "INR",
    image: spiceImg.jar("m01"),
  },
  retailer: {
    name: "Retailer",
    plural: "Retailers",
    tagline: "For your shelf",
    blurb: "Stock your shelf. Cartons of ready-to-sell packs at trade prices with a GST invoice.",
    moq: "Min. 2 cartons per item",
    packs: "Cartons of 12 jars, pouches or boxes",
    delivery: "Trade prices with a GST invoice",
    pay: ["card", "upi", "bank"],
    quote: false,
    currency: "INR",
    image: spiceImg.box("m05", "200g"),
  },
  wholesaler: {
    name: "Wholesaler",
    plural: "Wholesalers",
    tagline: "For distribution",
    blurb: "Bulk sacks and master cartons with volume pricing for distributors and institutions.",
    moq: "Min. 50 kg per item",
    packs: "5, 10 and 25 kg sacks · master cartons of 24",
    delivery: "Volume pricing on larger orders",
    pay: ["bank", "card"],
    quote: false,
    currency: "INR",
    image: spiceImg.flatPouch("m02", "1kg"),
  },
  exporter: {
    name: "Exporter",
    plural: "Exporters",
    tagline: "For global markets",
    blurb: "Export-grade bulk and private-label supply with documentation. Priced by quotation.",
    moq: "Min. 500 kg per item",
    packs: "25 kg bulk bags · 40 × 500 g cartons · private label",
    delivery: "Export documentation for your market",
    pay: ["bank"],
    quote: true,
    currency: "USD",
    image: spiceImg.box("m09", "1kg"),
  },
};

export function isRole(value: unknown): value is Role {
  return typeof value === "string" && (ROLE_ORDER as string[]).includes(value);
}

export const PAY_METHODS: Record<PayMethod, { label: string; sub: string; online: boolean }> = {
  upi: { label: "UPI", sub: "Google Pay, PhonePe, Paytm or any UPI app", online: true },
  card: { label: "Credit / debit card", sub: "Visa, Mastercard, RuPay and Amex", online: true },
  netbanking: { label: "Net banking", sub: "All major Indian banks", online: true },
  cod: { label: "Cash on delivery", sub: "Pay when your order arrives", online: false },
  bank: { label: "Bank transfer (NEFT / RTGS / SWIFT)", sub: "We email an invoice with our bank details", online: false },
};

/* ---------------- Currency (display only; payments are charged in INR) ---------------- */

export const CURRENCIES: Record<Currency, { symbol: string; rate: number; locale: string; decimals: number; country: string }> = {
  INR: { symbol: "₹", rate: 1, locale: "en-IN", decimals: 0, country: "India" },
  USD: { symbol: "$", rate: 0.012, locale: "en-US", decimals: 2, country: "United States" },
  AED: { symbol: "AED ", rate: 0.044, locale: "en-AE", decimals: 2, country: "UAE" },
  GBP: { symbol: "£", rate: 0.0095, locale: "en-GB", decimals: 2, country: "United Kingdom" },
  EUR: { symbol: "€", rate: 0.011, locale: "de-DE", decimals: 2, country: "Europe" },
  AUD: { symbol: "A$", rate: 0.018, locale: "en-AU", decimals: 2, country: "Australia" },
};

export const CURRENCY_ORDER = Object.keys(CURRENCIES) as Currency[];

export function isCurrency(value: unknown): value is Currency {
  return typeof value === "string" && value in CURRENCIES;
}

export function formatMoney(inr: number, currency: Currency = "INR"): string {
  const c = CURRENCIES[currency] ?? CURRENCIES.INR;
  const value = inr * c.rate;
  return c.symbol + value.toLocaleString(c.locale, { minimumFractionDigits: c.decimals, maximumFractionDigits: c.decimals });
}

/** Best guess from the visitor's time zone, as the reference store does. */
export function guessCurrency(): Currency {
  try {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    if (/Kolkata|Calcutta/.test(zone)) return "INR";
    if (/Dubai|Muscat/.test(zone)) return "AED";
    if (/London/.test(zone)) return "GBP";
    if (/Australia/.test(zone)) return "AUD";
    if (/^Europe\//.test(zone)) return "EUR";
    if (/^America\//.test(zone)) return "USD";
  } catch {
    /* Fall through to rupees. */
  }
  return "INR";
}

/* ---------------- Customer pack formats ---------------- */

export const FORMATS: PackFormat[] = ["pouch", "jar", "box"];

export const FORMAT_INFO: Record<PackFormat, { label: string; short: string; blurb: string; sizes: PackSize[] }> = {
  pouch: {
    label: "Refill pouch",
    short: "Pouch",
    blurb: "Resealable spout pouch. The best value, and the easy way to top up your jar.",
    sizes: PACK_SIZES,
  },
  jar: {
    label: "Glass jar",
    short: "Jar",
    blurb: "200 g glass jar with a gold-finish lid, made to stay on your shelf.",
    sizes: ["200g"],
  },
  box: {
    label: "Retail box",
    short: "Box",
    blurb: "Printed carton with an inner liner. Great for gifting and storage.",
    sizes: PACK_SIZES,
  },
};

export const DEFAULT_FORMAT: PackFormat = "pouch";
export const DEFAULT_SIZE: PackSize = "200g";

export function isFormat(value: unknown): value is PackFormat {
  return typeof value === "string" && (FORMATS as string[]).includes(value);
}

export function sizeFor(format: PackFormat, size: PackSize): PackSize {
  return (FORMAT_INFO[format].sizes as string[]).includes(size) ? size : FORMAT_INFO[format].sizes.includes(DEFAULT_SIZE) ? DEFAULT_SIZE : FORMAT_INFO[format].sizes[0];
}

/** Customer price for one pack (MRP). */
export function priceOf(spice: Spice, format: PackFormat, size: PackSize): number {
  return retailPrice(spice, format, sizeFor(format, size));
}

export function variantImage(spiceId: string, format: PackFormat | "bulk", size: PackSize): string {
  if (format === "jar") return spiceImg.jar(spiceId);
  if (format === "box") return spiceImg.box(spiceId, size);
  if (format === "bulk") return spiceImg.flatPouch(spiceId, "1kg");
  return spiceImg.pouch(spiceId, size);
}

export function variantLabel(format: PackFormat, size: PackSize): string {
  return `${PACK_SIZE_LABEL[sizeFor(format, size)]} ${FORMAT_INFO[format].label.toLowerCase()}`;
}

export function customerPackId(format: PackFormat, size: PackSize): string {
  return format === "jar" ? "jar" : `${format}-${sizeFor(format, size)}`;
}

/* ---------------- Packs per buyer type ---------------- */

export type PackKind = PackFormat | "bulk";

export interface Pack {
  id: string;
  fmt: PackKind;
  label: string;
  size: string;
  kg: number;
  units: number;
  unitKg?: number;
  sizeKey?: PackSize;
  word: "jar" | "pouch" | "box" | "carton" | "sack" | "bag" | "pack";
  img: string;
}

export const PACK_GROUP_LABEL: Record<Role, Partial<Record<PackKind, string>>> = {
  customer: { pouch: "Refill pouch", jar: "Glass jar", box: "Box" },
  retailer: { jar: "Jar cartons", pouch: "Pouch cartons", box: "Box cartons" },
  wholesaler: { bulk: "Bulk sacks", pouch: "Master cartons" },
  exporter: { bulk: "Bulk bags", pouch: "Master cartons", box: "Private label" },
};

export function packsFor(role: Role, spice: Spice): Pack[] {
  const packs: Pack[] = [];
  if (role === "customer") {
    for (const size of PACK_SIZES) packs.push({ id: `pouch-${size}`, fmt: "pouch", label: "Refill pouch", size: PACK_SIZE_LABEL[size], kg: PACK_SIZE_KG[size], units: 1, sizeKey: size, word: "pouch", img: spiceImg.pouch(spice.id, size) });
    packs.push({ id: "jar", fmt: "jar", label: "Glass jar", size: "200 g", kg: 0.2, units: 1, sizeKey: "200g", word: "jar", img: spiceImg.jar(spice.id) });
    for (const size of PACK_SIZES) packs.push({ id: `box-${size}`, fmt: "box", label: "Box", size: PACK_SIZE_LABEL[size], kg: PACK_SIZE_KG[size], units: 1, sizeKey: size, word: "box", img: spiceImg.box(spice.id, size) });
  } else if (role === "retailer") {
    packs.push({ id: "c-jar", fmt: "jar", label: "Carton · 12 jars", size: "12 × 200 g", kg: 2.4, units: 12, unitKg: 0.2, sizeKey: "200g", word: "carton", img: spiceImg.jar(spice.id) });
    for (const size of PACK_SIZES) packs.push({ id: `c-pouch-${size}`, fmt: "pouch", label: "Carton · 12 pouches", size: `12 × ${PACK_SIZE_LABEL[size]}`, kg: 12 * PACK_SIZE_KG[size], units: 12, unitKg: PACK_SIZE_KG[size], sizeKey: size, word: "carton", img: spiceImg.pouch(spice.id, size) });
    for (const size of PACK_SIZES) packs.push({ id: `c-box-${size}`, fmt: "box", label: "Carton · 12 boxes", size: `12 × ${PACK_SIZE_LABEL[size]}`, kg: 12 * PACK_SIZE_KG[size], units: 12, unitKg: PACK_SIZE_KG[size], sizeKey: size, word: "carton", img: spiceImg.box(spice.id, size) });
  } else if (role === "wholesaler") {
    for (const kg of [5, 10, 25]) packs.push({ id: `bulk-${kg}`, fmt: "bulk", label: "Bulk sack", size: `${kg} kg`, kg, units: 1, word: "sack", img: spiceImg.flatPouch(spice.id, "1kg") });
    for (const size of PACK_SIZES) packs.push({ id: `wc-${size}`, fmt: "pouch", label: "Master carton · 24 pouches", size: `24 × ${PACK_SIZE_LABEL[size]}`, kg: 24 * PACK_SIZE_KG[size], units: 24, unitKg: PACK_SIZE_KG[size], sizeKey: size, word: "carton", img: spiceImg.pouch(spice.id, size) });
  } else {
    packs.push({ id: "x-bag", fmt: "bulk", label: "Export bulk bag", size: "25 kg", kg: 25, units: 1, word: "bag", img: spiceImg.flatPouch(spice.id, "1kg") });
    packs.push({ id: "x-carton", fmt: "pouch", label: "Export master carton", size: "40 × 500 g (20 kg)", kg: 20, units: 40, unitKg: 0.5, sizeKey: "500g", word: "carton", img: spiceImg.pouch(spice.id, "500g") });
    packs.push({ id: "x-private", fmt: "box", label: "Private-label retail packs", size: "Custom sizes", kg: 20, units: 1, word: "pack", img: spiceImg.box(spice.id, "200g") });
  }
  return packs;
}

export function findPack(role: Role, spice: Spice, packId: string): Pack | undefined {
  return packsFor(role, spice).find(pack => pack.id === packId);
}

/** The pack a card's quick "Add" uses for each buyer type. */
export function defaultPack(role: Role, spice: Spice, kind?: PackKind): Pack {
  const packs = packsFor(role, spice).filter(pack => !kind || pack.fmt === kind);
  // A box with the new design opens on the size that carries it.
  const featured = featuredBoxSize(spice.id);
  if (kind === "box" && featured) {
    const match = packs.find(pack => pack.sizeKey === featured);
    if (match) return match;
  }
  // Show the updated 1 kg Cinnamon pouch design by default for w07.
  if (kind === "pouch" && spice.id === "w07") {
    const match = packs.find(pack => pack.sizeKey === "1kg");
    if (match) return match;
  }
  const preferred: Record<Role, string[]> = {
    customer: ["pouch-200g", "jar", "box-200g"],
    retailer: ["c-pouch-200g", "c-jar", "c-box-200g"],
    wholesaler: ["bulk-25", "wc-500g"],
    exporter: ["x-bag", "x-carton", "x-private"],
  };
  return preferred[role].map(id => packs.find(pack => pack.id === id)).find(Boolean) ?? packs[0] ?? packsFor(role, spice)[0];
}

const round5 = (n: number) => Math.max(5, Math.round(n / 5) * 5);
const FMT_FACTOR: Record<PackFormat, number> = { jar: 1.28, pouch: 1, box: 1.18 };

/** Price for one pack (one carton, sack or bag for trade buyers), in INR. */
export function packPrice(role: Role, spice: Spice, pack: Pack): number {
  const ppk = spice.pricePerKg;
  if (role === "customer") {
    return round5(ppk * pack.kg * FMT_FACTOR[pack.fmt as PackFormat] * (pack.kg < 0.2 ? 1.12 : 1));
  }
  if (role === "retailer") {
    const unit = round5(ppk * (pack.unitKg ?? 0) * FMT_FACTOR[pack.fmt as PackFormat] * ((pack.unitKg ?? 0) < 0.2 ? 1.12 : 1));
    return Math.round(unit * 0.8) * pack.units;
  }
  if (role === "wholesaler") {
    if (pack.fmt === "bulk") return Math.round(ppk * pack.kg * (pack.kg >= 25 ? 0.58 : pack.kg >= 10 ? 0.6 : 0.62));
    return Math.round(ppk * pack.kg * 0.7 * ((pack.unitKg ?? 1) < 0.5 ? 1.08 : 1));
  }
  return Math.round(ppk * pack.kg * (pack.fmt === "box" ? 0.66 : 0.5));
}

export function pricePerKg(role: Role, spice: Spice, pack: Pack): number {
  return Math.round(packPrice(role, spice, pack) / pack.kg);
}

/** Minimum number of packs per item. */
export function minQty(role: Role, pack: Pack): number {
  if (role === "retailer") return 2;
  if (role === "wholesaler") return Math.max(1, Math.ceil(50 / pack.kg));
  if (role === "exporter") return Math.max(1, Math.ceil(500 / pack.kg));
  return 1;
}

export function maxQty(role: Role): number {
  return role === "customer" ? 20 : 5000;
}

export function volumeTiers(role: Role, pack: Pack): { qty: number; off: number }[] {
  if (role === "customer") return [];
  const min = minQty(role, pack);
  const steps: [number, number][] =
    role === "retailer" ? [[min, 0], [min * 3, 0.03], [min * 6, 0.06]]
    : role === "wholesaler" ? [[min, 0], [min * 4, 0.03], [min * 10, 0.06]]
    : [[min, 0], [min * 3, 0.03], [min * 8, 0.07]];
  return steps.map(([qty, off]) => ({ qty, off }));
}

export function discountFor(role: Role, pack: Pack, qty: number): number {
  let off = 0;
  for (const tier of volumeTiers(role, pack)) if (qty >= tier.qty) off = tier.off;
  return off;
}

export function lineTotal(role: Role, spice: Spice, pack: Pack, qty: number): number {
  return Math.round(packPrice(role, spice, pack) * qty * (1 - discountFor(role, pack, qty)));
}

/** Lowest price a spice sells for to this buyer type, for "From …" labels. */
export function fromPrice(spice: Spice, role: Role = "customer"): number {
  return Math.min(...packsFor(role, spice).map(pack => packPrice(role, spice, pack)));
}

export function packWord(pack: Pack, qty: number): string {
  if (qty === 1) return pack.word;
  return pack.word === "box" ? "boxes" : pack.word === "pouch" ? "pouches" : `${pack.word}s`;
}

/* ---------------- Delivery ---------------- */

export type ShippingMethod = "standard" | "express";

export const SHIPPING: Record<ShippingMethod, { label: string; eta: string; fee: number; freeOver?: number }> = {
  standard: { label: "Standard delivery", eta: "3 to 6 working days", fee: 60, freeOver: 999 },
  express: { label: "Express delivery", eta: "1 to 3 working days", fee: 140 },
};

/** Delivery is charged to home customers only; trade freight is quoted. */
export function shippingFee(role: Role, method: ShippingMethod, subtotal: number): number {
  if (role !== "customer" || subtotal <= 0) return 0;
  const rule = SHIPPING[method];
  return rule.freeOver !== undefined && subtotal >= rule.freeOver ? 0 : rule.fee;
}

/* ---------------- Cart pricing ---------------- */

export interface CartLineInput {
  spiceId: string;
  packId: string;
  qty: number;
}

export interface PricedLine extends CartLineInput {
  key: string;
  name: string;
  hi: string;
  slug: string;
  pack: Pack;
  unitPrice: number;
  discount: number;
  lineTotal: number;
  image: string;
  variant: string;
  min: number;
  belowMin: boolean;
}

export interface OrderTotals {
  role: Role;
  lines: PricedLine[];
  itemCount: number;
  kg: number;
  subtotal: number;
  shipping: number;
  total: number;
  belowMinimum: boolean;
}

export function lineKey(spiceId: string, packId: string): string {
  return `${spiceId}:${packId}`;
}

/**
 * Validate and price a cart for a buyer type. Unknown spices and packs are
 * dropped, and quantities clamped, rather than trusted.
 */
export function priceCart(role: Role, input: unknown, method: ShippingMethod = "standard"): OrderTotals {
  const raw = Array.isArray(input) ? input : [];
  const merged = new Map<string, PricedLine>();
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const { spiceId, packId, qty } = item as Record<string, unknown>;
    const spice = typeof spiceId === "string" ? SPICE_BY_ID[spiceId] : undefined;
    const pack = spice && typeof packId === "string" ? findPack(role, spice, packId) : undefined;
    if (!spice || !pack) continue;
    const count = Math.floor(Number(qty));
    if (!Number.isFinite(count) || count < 1) continue;
    const key = lineKey(spice.id, pack.id);
    const nextQty = Math.min(maxQty(role), (merged.get(key)?.qty ?? 0) + count);
    const min = minQty(role, pack);
    merged.set(key, {
      key,
      spiceId: spice.id,
      packId: pack.id,
      qty: nextQty,
      name: spice.name,
      hi: spice.hi,
      slug: spice.slug,
      pack,
      unitPrice: packPrice(role, spice, pack),
      discount: discountFor(role, pack, nextQty),
      lineTotal: lineTotal(role, spice, pack, nextQty),
      image: pack.img,
      variant: `${pack.label} · ${pack.size}`,
      min,
      belowMin: nextQty < min,
    });
  }
  const lines = [...merged.values()];
  const subtotal = lines.reduce((sum, line) => sum + line.lineTotal, 0);
  const shipping = shippingFee(role, method, subtotal);
  return {
    role,
    lines,
    itemCount: lines.reduce((sum, line) => sum + line.qty, 0),
    kg: lines.reduce((sum, line) => sum + line.qty * line.pack.kg, 0),
    subtotal,
    shipping,
    total: subtotal + shipping,
    belowMinimum: lines.some(line => line.belowMin),
  };
}

export { formatINR };
