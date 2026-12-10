// Monarch Flavor — single source of truth for the spice catalogue, brand copy
// and imagery. All product pages and home sections read from here.

export const BRAND = {
  name: "Monarch Flavor",
  legalName: "Monarch Flavor Private Limited",
  tm: "Monarch Flavor™",
  tagline: "The Regal Taste of Bharat",
  motto: "Rooted in Heritage. Defined by Excellence.",
  packLine: "Monarch Flavor Everywhere",
  city: "New Delhi, India",
  email: "info@monarchflavor.com",
  phone: "", // Phone and WhatsApp to be added.
  founded: "November 2026",
  compliance: "FSSAI Registered",
  // 14-digit FSSAI licence or registration number, shown next to the FSSAI logo once filled in.
  fssaiLicence: "",
  crest: "/spices/brand/crest.webp",
  lockup: "/spices/brand/lockup.webp",
  pdfCrest: "/spices/brand/pdf-crest.jpg",
} as const;

export type SpiceLine = "Heritage" | "Organic";
export type SpiceType = "Powder" | "Whole" | "Blend";
export type SpiceCategoryKey = "ground" | "whole" | "blends" | "organic";
export type PackFormat = "jar" | "pouch" | "box";
export type PackSize = "50g" | "100g" | "200g" | "500g" | "1kg";

export interface Spice {
  id: string; // m01…m15 (Heritage), w01…w08 (Organic) — matches image file names
  slug: string;
  name: string;
  hi: string; // Hindi name (Devanagari)
  hiLatin: string; // common Hinglish search names
  line: SpiceLine;
  type: SpiceType;
  category: SpiceCategoryKey;
  pricePerKg: number; // INR base price per kg (customer pouch reference)
  note: string;
  colors: [string, string]; // [light accent, deep accent]
}

const S = (
  id: string,
  slug: string,
  name: string,
  hi: string,
  hiLatin: string,
  line: SpiceLine,
  type: SpiceType,
  pricePerKg: number,
  colors: [string, string],
  note: string,
): Spice => ({
  id,
  slug,
  name,
  hi,
  hiLatin,
  line,
  type,
  pricePerKg,
  colors,
  note,
  category: line === "Organic" ? "organic" : type === "Powder" ? "ground" : type === "Whole" ? "whole" : "blends",
});

export const SPICES: Spice[] = [
  S("m01", "turmeric-powder", "Turmeric Powder", "हल्दी", "haldi", "Heritage", "Powder", 360, ["#ffd23a", "#8a4a00"], "Deep golden colour with a warm, earthy aroma. The everyday base of Indian cooking."),
  S("m02", "red-chilli-powder", "Red Chilli Powder", "लाल मिर्च", "lal mirch", "Heritage", "Powder", 520, ["#ff5233", "#6a0a08"], "Bright red, bold heat. Finely milled for a smooth, even dispersion in gravies and tadkas."),
  S("m03", "coriander-powder", "Coriander Powder", "धनिया", "dhania", "Heritage", "Powder", 300, ["#d4d45e", "#4a5316"], "Citrusy, mellow and sweet. Thickens and balances curries and dry masalas."),
  S("m04", "cumin", "Cumin", "जीरा", "jeera", "Heritage", "Whole", 620, ["#d2a96c", "#4f3519"], "Whole cumin seeds with a warm, nutty fragrance. Perfect for tempering."),
  S("m05", "garam-masala", "Garam Masala", "गरम मसाला", "garam masala", "Heritage", "Blend", 900, ["#d98445", "#46200d"], "A rich, aromatic finishing blend of warm whole spices, ground fresh."),
  S("m06", "black-pepper", "Black Pepper", "काली मिर्च", "kali mirch", "Heritage", "Whole", 1100, ["#9a9aa8", "#15151b"], "Bold, pungent peppercorns, the classic king of spices."),
  S("m07", "mustard-seeds", "Mustard Seeds", "राई", "rai", "Heritage", "Whole", 260, ["#e0ae4a", "#553508"], "Small, sharp seeds that pop and bloom in hot oil for tempering and pickles."),
  S("m08", "cumin-powder", "Cumin Powder", "जीरा पाउडर", "jeera powder", "Heritage", "Powder", 680, ["#dcb982", "#5a3d1d"], "Freshly ground cumin with a deep, toasty aroma for raitas, rubs and masalas."),
  S("m09", "kashmiri-chilli-powder", "Kashmiri Chilli Powder", "कश्मीरी मिर्च", "kashmiri mirch", "Heritage", "Powder", 780, ["#ff3a3a", "#721018"], "Brilliant red colour with gentle heat. Gives dishes their signature rich hue."),
  S("m10", "chaat-masala", "Chaat Masala", "चाट मसाला", "chaat masala", "Heritage", "Blend", 750, ["#ff9a48", "#632808"], "Tangy, salty and zesty. A sprinkle that lifts fruit, chaats and snacks."),
  S("m11", "asafoetida", "Asafoetida", "हींग", "hing", "Heritage", "Blend", 3200, ["#ecd695", "#5f4c22"], "A pungent, savoury aroma that mellows in hot oil. A little goes a long way."),
  S("m12", "fenugreek-seeds", "Fenugreek Seeds", "मेथी दाना", "methi dana", "Heritage", "Whole", 280, ["#f4cd45", "#614a0b"], "Slightly bitter, maple-like seeds used in pickles, dals and tempering."),
  S("m13", "carom-seeds", "Carom Seeds", "अजवाइन", "ajwain", "Heritage", "Whole", 520, ["#c4966a", "#452e17"], "Sharp, thyme-like seeds. A classic in parathas, snacks and digestive blends."),
  S("m14", "fennel-seeds", "Fennel Seeds", "सौंफ", "saunf", "Heritage", "Whole", 560, ["#a8d868", "#33561a"], "Sweet, cooling and aromatic. Used in curries, pickles and as an after-meal freshener."),
  S("m15", "coriander-seeds", "Coriander Seeds", "साबुत धनिया", "sabut dhania", "Heritage", "Whole", 280, ["#d8c080", "#54421c"], "Whole coriander with a bright, floral-citrus note. Ideal for dry roasting and grinding."),
  S("w01", "organic-turmeric", "Organic Turmeric", "हल्दी", "haldi", "Organic", "Powder", 520, ["#ffd23a", "#8a4a00"], "Organic turmeric with a vivid golden-yellow colour and a clean, earthy aroma."),
  S("w02", "organic-cumin", "Organic Cumin", "जीरा", "jeera", "Organic", "Whole", 780, ["#cdb07c", "#463419"], "Organic whole cumin seeds, warm and nutty, for tempering and grinding."),
  S("w03", "organic-black-pepper", "Organic Black Pepper", "काली मिर्च", "kali mirch", "Organic", "Whole", 1400, ["#9a9aa8", "#15151b"], "Organic peppercorns with a bold bite and a deep, woody aroma."),
  S("w04", "organic-red-chilli", "Organic Red Chilli", "लाल मिर्च", "lal mirch", "Organic", "Powder", 680, ["#ff5a36", "#700c08"], "Organic chilli with vibrant colour and a clean, lingering heat."),
  S("w05", "organic-amchur", "Organic Amchur – Dry Mango Powder", "अमचूर", "amchur", "Organic", "Powder", 620, ["#dedb72", "#4e5016"], "Tangy organic dry mango powder for chaats, curries and marinades."),
  S("w06", "organic-green-cardamom", "Organic Green Cardamom", "इलायची", "elaichi", "Organic", "Whole", 4200, ["#98da72", "#22561f"], "Fragrant organic green cardamom pods, sweet and floral, for chai, sweets and biryani."),
  S("w07", "organic-cinnamon", "Organic Cinnamon – Dalchini Sticks", "दालचीनी", "dalchini", "Organic", "Whole", 960, ["#da9560", "#52280f"], "Organic cinnamon sticks with a sweet, woody warmth for sweet and savoury cooking."),
  S("w08", "organic-clove", "Organic Clove", "लौंग", "laung", "Organic", "Whole", 2400, ["#a8654a", "#2e140c"], "Organic whole cloves, intensely aromatic with a warm, numbing sweetness."),
];

export const SPICE_BY_ID: Record<string, Spice> = Object.fromEntries(SPICES.map((s) => [s.id, s]));

export const PACK_SIZES: PackSize[] = ["50g", "100g", "200g", "500g", "1kg"];
export const PACK_SIZE_LABEL: Record<PackSize, string> = { "50g": "50 g", "100g": "100 g", "200g": "200 g", "500g": "500 g", "1kg": "1 kg" };
export const PACK_SIZE_KG: Record<PackSize, number> = { "50g": 0.05, "100g": 0.1, "200g": 0.2, "500g": 0.5, "1kg": 1 };

/** Spices whose new box design so far exists in one size only. That size is
 *  used wherever a box stands for the spice in general (cards, gallery). */
const NEW_BOX_SIZE: Partial<Record<string, PackSize>> = {
  m02: "100g",
};

/** The box size that carries a spice's new design, if it has one. */
export const featuredBoxSize = (id: string): PackSize | undefined => NEW_BOX_SIZE[id];

/** Spices with a back-of-box photo. */
const BOX_BACK: Record<string, string> = {
  m02: "/spices/box/m02_100g_back.webp",
};

/** Image paths (files live in /public/spices). */
export const spiceImg = {
  jar: (id: string) => `/spices/jar/${id}.webp`,
  /** Spout refill pouch (the hero/product pouch). */
  pouch: (id: string, size: PackSize = "200g") => `/spices/spout3/${id}_${size}.webp`,
  /** Flat stand-up pouch, used for bulk / 1 kg imagery. */
  flatPouch: (id: string, size: PackSize = "1kg") => `/spices/pouch/${id}_${size}.webp`,
  box: (id: string, size: PackSize = "200g") => `/spices/box/${id}_${size}.webp`,
  /** The box shown for a spice in general (product cards, gallery, details). */
  boxShowcase: (id: string) => `/spices/box/${id}_${NEW_BOX_SIZE[id] ?? "200g"}.webp`,
  /** Back-of-box photo, for spices that have one (shown in the product gallery). */
  boxBack: (id: string): string | undefined => BOX_BACK[id],
  plate: (name: ProcessPlate) => `/spices/plates/${name}.webp`,
  ingredient: (id: string, side: "left" | "right") => `/spices/ingredients/${id}_${side}.webp`,
};

export type ProcessPlate = "source" | "clean" | "dry" | "grind" | "test" | "pack" | "governance" | "compliance" | "quality";

export const FORMAT_FACTOR: Record<PackFormat, number> = { jar: 1.28, pouch: 1, box: 1.18 };
const round5 = (n: number) => Math.max(5, Math.round(n / 5) * 5);

/** Retail (customer) MRP in INR for one pack. */
export function retailPrice(spice: Spice, format: PackFormat, size: PackSize = "200g"): number {
  const kg = format === "jar" ? 0.2 : PACK_SIZE_KG[size];
  return round5(spice.pricePerKg * kg * FORMAT_FACTOR[format] * (kg < 0.2 ? 1.12 : 1));
}

export const formatINR = (n: number) => "₹" + n.toLocaleString("en-IN");

/* ---------------- Categories (replace the four old commodity pages) ---------------- */

export interface SpiceCategory {
  key: SpiceCategoryKey;
  slug: string; // route path segment
  navName: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  heroSpice: string; // spice id that leads this category's hero
  accent: string; // light accent
  glow: string; // deep accent
  backdrop: string; // hero background
}

export const SPICE_CATEGORIES: Record<SpiceCategoryKey, SpiceCategory> = {
  ground: {
    key: "ground",
    slug: "ground-spices",
    navName: "Ground Spices",
    eyebrow: "Regal Heritage · Powders",
    title: "Ground spices, milled for colour and aroma",
    subtitle: "Turmeric, red chilli, Kashmiri chilli, coriander and cumin powders, finely milled in small batches so their essential oils, colour and aroma reach your kitchen intact.",
    heroSpice: "m01",
    accent: "#ffd23a",
    glow: "#8a4a00",
    backdrop: "#5a2a06",
  },
  whole: {
    key: "whole",
    slug: "whole-spices",
    navName: "Whole Spices",
    eyebrow: "Regal Heritage · Whole",
    title: "Whole spices for tempering, roasting and grinding",
    subtitle: "Cumin, black pepper, mustard, fenugreek, carom, fennel and coriander seeds, sorted and cleaned so every tadka blooms with full fragrance.",
    heroSpice: "m06",
    accent: "#d2a96c",
    glow: "#4f3519",
    backdrop: "#2a1d12",
  },
  blends: {
    key: "blends",
    slug: "masala-blends",
    navName: "Masala Blends",
    eyebrow: "Regal Heritage · Blends",
    title: "Signature masalas from royal kitchens",
    subtitle: "Garam masala, chaat masala and asafoetida, blended to time-honoured regional recipes for a finishing touch of warmth, tang and depth.",
    heroSpice: "m05",
    accent: "#d98445",
    glow: "#46200d",
    backdrop: "#3d0a17",
  },
  organic: {
    key: "organic",
    slug: "organic-spices",
    navName: "Organic Spices",
    eyebrow: "The Organic Collection",
    title: "Naturally cultivated organic spices",
    subtitle: "Turmeric, cumin, black pepper, red chilli, amchur, green cardamom, cinnamon and clove, produced with a focus on cleaner and more mindful farming practices.",
    heroSpice: "w06",
    accent: "#98da72",
    glow: "#22561f",
    backdrop: "#1f3a1c",
  },
};

export const CATEGORY_ORDER: SpiceCategoryKey[] = ["ground", "whole", "blends", "organic"];
export const categoryHref = (key: SpiceCategoryKey) => `/${SPICE_CATEGORIES[key].slug}`;
export const spicesInCategory = (key: SpiceCategoryKey) => SPICES.filter((s) => s.category === key);

/* ---------------- Packaging formats ---------------- */

export const FORMATS = [
  { key: "jar" as PackFormat, name: "Glass jar", sizes: "200 g glass jar", blurb: "A pantry showpiece with a gold-finish lid, ready for the kitchen shelf.", use: "For premium presentation and repeated kitchen use.", img: spiceImg.jar("m01") },
  { key: "pouch" as PackFormat, name: "Refill pouch", sizes: "50 g to 1 kg", blurb: "Refill your jar or stock your pantry. Light and easy to carry. Same great taste, less plastic.", use: "For convenient, value-conscious replenishment.", img: spiceImg.pouch("m02", "500g") },
  { key: "box" as PackFormat, name: "Box", sizes: "50 g to 1 kg", blurb: "Premium cartons with a strong presence on the shelf.", use: "For retail display and larger requirements.", img: spiceImg.box("m05", "500g") },
];

/* ---------------- Buyer types ---------------- */

export const BUYERS = [
  { key: "customer", name: "Customer", label: "Home cooks", blurb: "Buy for your kitchen. Jars, refill pouches and boxes, delivered to your door.", moq: "No minimum order", packs: "Glass jars, refill pouches and boxes", img: spiceImg.jar("m01") },
  { key: "retailer", name: "Retailer", label: "Retailers", blurb: "Stock your shelf. Cartons of ready-to-sell packs at trade prices with a GST invoice.", moq: "Min. 2 cartons per item", packs: "Cartons of 12 jars, pouches or boxes", img: spiceImg.box("m05", "200g") },
  { key: "wholesaler", name: "Wholesaler", label: "Wholesalers", blurb: "Bulk sacks and master cartons with volume pricing for distributors and institutions.", moq: "Min. 50 kg per item", packs: "5, 10 and 25 kg sacks · master cartons of 24", img: spiceImg.pouch("m02", "1kg") },
  { key: "exporter", name: "Exporter", label: "Exporters", blurb: "Export-grade bulk and private-label supply with documentation. Priced by quotation.", moq: "Min. 500 kg per item", packs: "25 kg bulk bags · 40 × 500 g cartons · private label", img: spiceImg.box("m09", "1kg") },
];

/* ---------------- Quality, process and promise ---------------- */

export const PILLARS = [
  { title: "Sourcing and records", copy: "We keep records for every batch, from our suppliers through to dispatch." },
  { title: "Food safety registration", copy: "We are registered with FSSAI and follow local rules for labelling and paperwork in the markets we serve." },
  { title: "Batch checks", copy: "Before packing, we check each batch for moisture, purity, colour, aroma and safety." },
];

export const PROCESS = [
  { key: "source" as ProcessPlate, title: "Source", copy: "Selected, traceable raw material" },
  { key: "clean" as ProcessPlate, title: "Clean", copy: "Sorted and cleaned of impurities" },
  { key: "dry" as ProcessPlate, title: "Dry", copy: "Dried to the right moisture" },
  { key: "grind" as ProcessPlate, title: "Grind", copy: "Milled for aroma and colour" },
  { key: "test" as ProcessPlate, title: "Test", copy: "Purity, colour and safety checked" },
  { key: "pack" as ProcessPlate, title: "Pack", copy: "Sealed in jars, pouches and boxes" },
];

export const PROMISE = [
  { title: "Quality first", copy: "We select spices for their aroma, colour, texture and flavour profile." },
  { title: "Purity you can trust", copy: "No added fillers or artificial colours, and no compromise on ingredient integrity." },
  { title: "Health-conscious choices", copy: "Our Organic range is created for customers who want naturally cultivated spices." },
  { title: "Freshness preserved", copy: "Spices are packed in glass jars, refill pouches and boxes to help retain their fragrance and character." },
  { title: "For every customer", copy: "We serve households, restaurants, retailers, wholesalers and export partners." },
];

export const TRUST = [
  { title: "FSSAI Registered", copy: "Food-safety compliant production" },
  { title: "Batch quality checks", copy: "Purity, colour and aroma verified" },
  { title: "Three pack formats", copy: "Jar, refill pouch and box" },
  { title: "Retail to export", copy: "Cartons, bulk and private label" },
];

export const ABOUT = {
  headline: "Monarch Flavor brings the Regal taste of Bharat to kitchens at home and abroad.",
  intro: [
    "Founded in November 2026 by two corporate leaders who share a firm belief in quality, purity and healthy living, we offer pure, aromatic and natural Indian spices. They are carefully selected, freshly packed and delivered in premium glass jars, refill pouches and boxes for customers, retailers, wholesalers and exporters.",
    "Our range includes Regal Heritage and Organic spices for those who value authenticity, wellness and uncompromising flavour.",
  ],
  story: [
    "Monarch Flavor was born with a simple vision: to make the timeless richness of Indian spices accessible in every kitchen, from everyday homes to professional kitchens and international markets.",
    "Our two founders believe that food should be pure, flavourful and nourishing. Monarch Flavor combines India’s centuries-old spice heritage with modern standards of quality, hygiene and packaging.",
    "Every product reflects our commitment to sourcing naturally aromatic spices, preserving their essential oils and packing them fresh, so that each meal carries the authentic taste of Bharat.",
  ],
  offer: [
    { title: "Regal Heritage spices", copy: "Classic Indian spices and blends inspired by traditional regional recipes, royal kitchens and time-honoured culinary practices.", img: spiceImg.jar("m05") },
    { title: "Organic spices", copy: "Naturally cultivated spices, produced with a focus on cleaner and more mindful farming practices.", img: spiceImg.jar("w01") },
    { title: "Pure and natural spices", copy: "Single-origin spices and carefully crafted blends with rich aroma, natural colour and authentic taste.", img: spiceImg.jar("m06") },
    { title: "Freshly packed products", copy: "Convenient glass jars, refill pouches and boxes designed to protect freshness, aroma and quality.", img: spiceImg.jar("m03") },
  ],
  wellness: "Indian spices are valued not only for their flavour but also for naturally occurring plant compounds, such as curcumin in turmeric, piperine in black pepper and cuminaldehyde in cumin. Spices such as turmeric, cumin, coriander and fennel are traditionally associated with digestive wellness and antioxidant-rich cooking.",
  wellnessNote: "General information only. It is not medical advice.",
};

export const FAQ = [
  { q: "Are Monarch Flavor spices FSSAI registered?", a: "Yes. Monarch Flavor Private Limited is FSSAI Registered, and every batch is checked for moisture, purity, colour, aroma and safety before it is packed." },
  { q: "Which pack formats are available?", a: "Every spice comes in a 200 g glass jar, a refill pouch (50 g, 100 g, 200 g, 500 g and 1 kg) and a box (50 g to 1 kg). Refill pouches let you top up your jar with less plastic." },
  { q: "What is the difference between the Heritage and Organic ranges?", a: "Regal Heritage spices are classic Indian spices and blends inspired by regional recipes and royal kitchens. The Organic range is naturally cultivated with a focus on cleaner, more mindful farming practices." },
  { q: "Do your spices contain fillers or artificial colours?", a: "No. We add no fillers and no artificial colours, and we make no compromise on ingredient integrity." },
  { q: "Can retailers and wholesalers buy in bulk?", a: "Yes. Retailers buy cartons of 12 packs (minimum 2 cartons per item) with a GST invoice. Wholesalers buy 5, 10 and 25 kg sacks or master cartons of 24 pouches, from 50 kg per item, with volume pricing." },
  { q: "Do you supply for export and private label?", a: "Yes. Exporters can order 25 kg bulk bags, export master cartons of 40 × 500 g, or private-label retail packs, from 500 kg per item. Export orders are priced by quotation and shipped with the documentation your market needs." },
  { q: "How should I store spices to keep them fresh?", a: "Keep spices in a closed glass jar away from heat, light and moisture. Use a dry spoon, and refill the jar from a pouch rather than leaving pouches open." },
];

export const TESTIMONIALS = [
  { name: "Home cook", place: "New Delhi", quote: "The turmeric has a colour and aroma I have not found in supermarket packs. The glass jar looks lovely on my shelf and the refill pouch makes topping up easy." },
  { name: "Restaurant owner", place: "Gurugram", quote: "Consistent heat and colour batch after batch. The Kashmiri chilli gives our gravies exactly the hue we want without overpowering them." },
  { name: "Retail store", place: "Jaipur", quote: "The boxes stand out on the shelf and customers trust the FSSAI marking. Carton ordering with a GST invoice keeps restocking simple." },
  { name: "Distributor", place: "Mumbai", quote: "Master cartons arrive well packed and the volume pricing works for our network. The team replies quickly with availability." },
];

/** Hero showcase: the four spices that lead the scroll-driven home hero. */
export const HERO_SPICES = ["m01", "m02", "m05", "w06"];
