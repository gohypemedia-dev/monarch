import {
  SPICES,
  SPICE_BY_ID,
  SPICE_CATEGORIES,
  BRAND,
  PACK_SIZES,
  PACK_SIZE_LABEL,
  retailPrice,
  formatINR,
  spiceImg,
  type Spice,
  type SpiceCategoryKey,
  type SpiceLine,
  type SpiceType,
} from "@/data/spices";

export type { SpiceCategoryKey } from "@/data/spices";

/**
 * A sellable Monarch Flavor spice, in the shape the product cards, detail modal
 * and category pages share. `bowlImg` is the hero/centre image (glass jar);
 * `packImg` is the refill pouch; `boxImg` is the retail box.
 */
export interface CommodityProduct {
  id: string; // spice code, e.g. "m01"
  slug: string;
  categoryKey: SpiceCategoryKey;
  category: string; // display name of the category
  name: string;
  hi: string;
  line: SpiceLine;
  type: SpiceType;
  kicker: string;
  quoteName: string;
  tagline: string;
  description: string;
  originBadge: string;
  packImg: string;
  bowlImg: string;
  boxImg: string;
  bowlAlt: string;
  packAlt: string;
  colors: [string, string];
  pricePerKg: number;
  fromPrice: string; // formatted lowest retail price, e.g. "₹25"
  retailSizes: string[];
  bulkSizes: string[];
  specs: { label: string; value: string }[];
  keyHighlights: string[];
}

export interface CategoryMeta {
  key: SpiceCategoryKey;
  slug: string;
  navName: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  heroMetrics: { value: string; label: string; sub: string }[];
  qualityBullets: { title: string; desc: string }[];
}

const COMMON_BULLETS = [
  { title: "Selected for aroma and colour", desc: "Every lot is chosen for its aroma, colour, texture and flavour profile before it reaches our cleaning line." },
  { title: "No fillers, no artificial colour", desc: "Pure spice only. No added fillers or artificial colours, and no compromise on ingredient integrity." },
  { title: "Batch tested", desc: "Moisture, purity, colour, aroma and safety are verified for each batch before it is packed." },
  { title: "Three pack formats", desc: "Jars, refill pouches from 50 g to 1 kg, and retail boxes, plus cartons, bulk sacks and private label for trade." },
];

const metrics = (count: number, typeLabel: string) => [
  { value: `${count} spices`, label: "In this collection", sub: typeLabel },
  { value: "3 formats", label: "Jar · Pouch · Box", sub: "50 g to 1 kg" },
  { value: "FSSAI", label: "Licence No. 13326009000402", sub: "Food-safety compliant" },
  { value: "4 buyers", label: "Home to export", sub: "Retail, wholesale, export" },
];

export const COMMODITY_CATEGORIES: Record<SpiceCategoryKey, CategoryMeta> = Object.fromEntries(
  (Object.keys(SPICE_CATEGORIES) as SpiceCategoryKey[]).map((key) => {
    const c = SPICE_CATEGORIES[key];
    const count = SPICES.filter((s) => s.category === key).length;
    return [
      key,
      {
        key,
        slug: c.slug,
        navName: c.navName,
        eyebrow: c.eyebrow,
        title: c.title,
        subtitle: c.subtitle,
        heroMetrics: metrics(count, c.eyebrow),
        qualityBullets: COMMON_BULLETS,
      },
    ];
  }),
) as Record<SpiceCategoryKey, CategoryMeta>;

const USES: Record<SpiceType, string> = {
  Powder: "Curries, gravies, marinades and dry masalas",
  Whole: "Tempering (tadka), dry roasting, pickles and grinding",
  Blend: "Finishing curries, chaats, snacks and dals",
  Capsule: "Easy-to-carry travel seasoning for fruits, chaats, pasta and snacks",
  Sprinkler: "Instant tabletop seasoning for pizzas, pastas, salads and street food",
};

export function spiceToProduct(s: Spice): CommodityProduct {
  const cat = SPICE_CATEGORIES[s.category];
  const from = Math.min(...PACK_SIZES.map((z) => retailPrice(s, "pouch", z)));
  return {
    id: s.id,
    slug: s.slug,
    categoryKey: s.category,
    category: cat.navName,
    name: s.name,
    hi: s.hi,
    line: s.line,
    type: s.type,
    kicker: `${s.line === "Organic" ? "Organic" : "Regal Heritage"} · ${s.type}`,
    quoteName: `${BRAND.name} ${s.name}`,
    tagline: `${s.name} (${s.hi}) · Pure · Aromatic · Natural`,
    description: `${s.note} Carefully selected, cleaned and freshly packed by ${BRAND.name} in a glass jar, refill pouch or box to protect its aroma and natural colour.`,
    originBadge: `${BRAND.compliance} · ${s.line === "Organic" ? "Organic collection" : "Regal Heritage collection"}`,
    packImg: spiceImg.pouch(s.id, "200g"),
    bowlImg: spiceImg.jar(s.id),
    boxImg: spiceImg.boxShowcase(s.id),
    bowlAlt: `${BRAND.name} ${s.name} in a 200 g glass jar`,
    packAlt: `${BRAND.name} ${s.name} refill pouch`,
    colors: s.colors,
    pricePerKg: s.pricePerKg,
    fromPrice: formatINR(from),
    retailSizes: ["200 g jar", ...PACK_SIZES.map((z) => PACK_SIZE_LABEL[z])],
    bulkSizes: ["Carton of 12", "Master carton of 24", "5 kg sack", "10 kg sack", "25 kg bag", "Private label"],
    specs: [
      { label: "Hindi name", value: s.hi },
      { label: "Collection", value: s.line === "Organic" ? "Organic" : "Regal Heritage" },
      { label: "Form", value: s.type },
      { label: "Best for", value: USES[s.type] },
      { label: "Packs", value: "Glass jar · Refill pouch · Box" },
      { label: "Compliance", value: BRAND.compliance },
    ],
    keyHighlights: [
      s.note,
      "No added fillers or artificial colours",
      "Batch-checked for moisture, purity, colour and aroma",
      "Available in a 200 g glass jar, refill pouches and boxes from 50 g to 1 kg",
    ],
  };
}

export const STATIC_PRODUCTS: CommodityProduct[] = SPICES.map(spiceToProduct);

export const PRODUCTS: CommodityProduct[] = STATIC_PRODUCTS;

export function getProductsByCategory(categoryKey: string): CommodityProduct[] {
  return PRODUCTS.filter((p) => p.categoryKey === categoryKey);
}

export function getProductById(id: string): CommodityProduct | undefined {
  return PRODUCTS.find((p) => p.id === id || p.slug === id);
}
