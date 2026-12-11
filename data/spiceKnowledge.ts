// Spice knowledge used by the storytelling sections of the home page.
//
// Everything here is general, verifiable spice history, botany and cooking
// knowledge. It describes where a spice is traditionally grown in India, NOT
// where Monarch Flavor sources it, and it makes no health claims beyond widely
// documented compounds. Keep it that way when editing.

import { SPICE_BY_ID } from "@/data/spices";

/* ---------------- The spice route: a short history ---------------- */

export interface RouteChapter {
  key: string;
  era: string;
  title: string;
  body: string;
  /** Spice ids the chapter is about (used for imagery and shop links). */
  spices: string[];
  /** Ingredient artwork for the chapter's foreground layer. */
  ingredient?: string;
}

export const SPICE_ROUTE: RouteChapter[] = [
  {
    key: "malabar",
    era: "Antiquity",
    title: "Black gold of the Malabar coast",
    body:
      "Black pepper is native to the Western Ghats of South India. Traders from Rome sailed to ports on the Malabar coast such as Muziris for it, and the Roman writer Pliny the Elder complained about how much gold the empire spent on goods from India.",
    spices: ["m06", "w03"],
    ingredient: "/spices/ingredients/m06_left.webp",
  },
  {
    key: "turmeric",
    era: "Thousands of years",
    title: "The golden root of every Indian kitchen",
    body:
      "Turmeric has coloured Indian food, weddings and rituals for millennia. India still grows most of the world's turmeric, and its bright colour comes from a natural compound called curcumin.",
    spices: ["m01", "w01"],
    ingredient: "/spices/ingredients/m01_left.webp",
  },
  {
    key: "searoute",
    era: "1498",
    title: "A sea route built for spices",
    body:
      "When Vasco da Gama landed near Calicut in 1498, Europe finally had a sea route to the spice coast. Pepper, cardamom, cinnamon and cloves shaped empires, maps and trade for the next three centuries.",
    spices: ["w06", "w07", "w08"],
    ingredient: "/spices/ingredients/w06_left.webp",
  },
  {
    key: "chilli",
    era: "16th century",
    title: "The newcomer that conquered Bharat",
    body:
      "Chillies are native to the Americas and reached India with Portuguese traders in the 1500s. Within a few generations they were everywhere, and today India is the world's largest producer of chillies.",
    spices: ["m02", "m09", "w04"],
    ingredient: "/spices/ingredients/m02_left.webp",
  },
  {
    key: "today",
    era: "Today",
    title: "The same heritage, sealed fresh",
    body:
      "The spices that once crossed oceans now travel from farm to your shelf. Cleaned, dried, milled in small batches and sealed in glass, pouch or box so the aroma that made them precious is still there when you open the lid.",
    spices: ["m05"],
    ingredient: "/spices/ingredients/m05_left.webp",
  },
];

/* ---------------- Spice atlas: know your spice ---------------- */

export interface FlavourProfile {
  /** 0–5 editorial scale describing taste, not a quality rating. */
  heat: number;
  warmth: number;
  earthy: number;
  aroma: number;
  tang: number;
}

export interface SpiceKnowledge {
  /** Indian growing regions traditionally known for this spice. */
  regions: string[];
  /** Approximate map position of the main region on the India outline (0–100). */
  pin: { x: number; y: number };
  compound: { name: string; note: string };
  profile: FlavourProfile;
  uses: string[];
  pairsWith: string[];
  tip: string;
  fact: string;
}

const turmeric: SpiceKnowledge = {
  regions: ["Erode, Tamil Nadu", "Sangli, Maharashtra", "Nizamabad, Telangana", "Kandhamal, Odisha"],
  pin: { x: 47, y: 82 },
  compound: { name: "Curcumin", note: "The natural pigment behind turmeric's golden colour." },
  profile: { heat: 0, warmth: 3, earthy: 5, aroma: 3, tang: 0 },
  uses: ["Dals and curries", "Haldi doodh", "Pickles", "Marinades"],
  pairsWith: ["m06", "m04", "m02"],
  tip: "Bloom it in hot oil or ghee for a few seconds. Its colour and aroma dissolve in fat, not water.",
  fact: "Turmeric is traditionally cooked with black pepper. Piperine, the compound in pepper, is widely studied for helping the body absorb curcumin.",
};

const redChilli: SpiceKnowledge = {
  regions: ["Guntur, Andhra Pradesh", "Byadgi, Karnataka", "Khammam, Telangana"],
  pin: { x: 50, y: 70 },
  compound: { name: "Capsaicin", note: "The compound that creates a chilli's heat." },
  profile: { heat: 4, warmth: 4, earthy: 2, aroma: 2, tang: 1 },
  uses: ["Tadka", "Gravies", "Chutneys", "Dry rubs"],
  pairsWith: ["m01", "m03", "m08"],
  tip: "Add it to oil off direct flame, or with a splash of water, so it reddens without scorching.",
  fact: "Guntur in Andhra Pradesh is home to one of the largest chilli markets in Asia.",
};

const cumin: SpiceKnowledge = {
  regions: ["Unjha, Gujarat", "Jodhpur, Rajasthan", "Barmer, Rajasthan"],
  pin: { x: 22, y: 45 },
  compound: { name: "Cuminaldehyde", note: "Gives cumin its warm, nutty, slightly smoky aroma." },
  profile: { heat: 0, warmth: 4, earthy: 4, aroma: 4, tang: 0 },
  uses: ["Jeera rice", "Tadka", "Raita", "Roasted masalas"],
  pairsWith: ["m03", "m01", "m11"],
  tip: "Dry-roast whole seeds until they darken a shade and smell toasty, then grind for the best jeera powder.",
  fact: "India is the world's largest producer of cumin, and Unjha in Gujarat hosts one of Asia's biggest spice markets.",
};

const coriander: SpiceKnowledge = {
  regions: ["Kota, Rajasthan", "Ramganj Mandi, Rajasthan", "Guna, Madhya Pradesh"],
  pin: { x: 34, y: 45 },
  compound: { name: "Linalool", note: "A floral, citrusy aroma compound also found in lavender." },
  profile: { heat: 0, warmth: 2, earthy: 3, aroma: 4, tang: 2 },
  uses: ["Curries", "Dry sabzis", "Spice rubs", "Masala blends"],
  pairsWith: ["m04", "m02", "m01"],
  tip: "Coriander powder thickens gravies naturally. Add it with a little water so it cooks without burning.",
  fact: "Ramganj Mandi in Rajasthan is one of the largest coriander markets in Asia.",
};

const pepper: SpiceKnowledge = {
  regions: ["Wayanad, Kerala", "Idukki, Kerala", "Kodagu, Karnataka"],
  pin: { x: 33, y: 86 },
  compound: { name: "Piperine", note: "The source of pepper's sharp, pungent bite." },
  profile: { heat: 3, warmth: 4, earthy: 3, aroma: 4, tang: 0 },
  uses: ["Rasam", "Pepper chicken", "Soups", "Finishing"],
  pairsWith: ["m01", "w06", "w08"],
  tip: "Grind pepper just before serving. Its aroma fades within minutes of cracking.",
  fact: "Long called the 'king of spices', black pepper is native to the Western Ghats.",
};

const cardamom: SpiceKnowledge = {
  regions: ["Idukki, Kerala", "Cardamom Hills, Kerala", "Kodagu, Karnataka"],
  pin: { x: 36, y: 89 },
  compound: { name: "Cineole", note: "A cool, eucalyptus-like note inside cardamom's sweetness." },
  profile: { heat: 0, warmth: 3, earthy: 1, aroma: 5, tang: 0 },
  uses: ["Masala chai", "Kheer and sweets", "Biryani", "Garam masala"],
  pairsWith: ["w07", "w08", "m06"],
  tip: "Crush pods lightly before adding to chai. The seeds inside carry the fragrance.",
  fact: "Green cardamom is often called the 'queen of spices', and grows wild in the hills of the Western Ghats.",
};

const KNOWLEDGE: Record<string, SpiceKnowledge> = {
  m01: turmeric,
  w01: turmeric,
  m02: redChilli,
  w04: redChilli,
  m03: coriander,
  m15: { ...coriander, uses: ["Dry roasting", "Pickles", "Fresh masalas", "Rasam"], tip: "Toast whole seeds gently and grind them coarse. The aroma is noticeably brighter than ready powder." },
  m04: cumin,
  w02: cumin,
  m08: { ...cumin, tip: "Sprinkle roasted cumin powder over raita, chaat and buttermilk at the end." },
  m06: pepper,
  w03: pepper,
  w06: cardamom,
  m05: {
    regions: ["A North Indian blend", "Each region and family has its own recipe"],
    pin: { x: 40, y: 30 },
    compound: { name: "Many", note: "Usually cinnamon, clove, cardamom, pepper, cumin, coriander and bay leaf." },
    profile: { heat: 2, warmth: 5, earthy: 3, aroma: 5, tang: 0 },
    uses: ["Finishing curries", "Biryani", "Kebabs", "Dal makhani"],
    pairsWith: ["m02", "m03", "m04"],
    tip: "Add garam masala in the last minutes of cooking, so its aromatic oils stay alive.",
    fact: "'Garam' means warm. The name describes a feeling of warmth in traditional Indian thinking, not chilli heat.",
  },
  m07: {
    regions: ["Bharatpur, Rajasthan", "Haryana", "Madhya Pradesh"],
    pin: { x: 37, y: 37 },
    compound: { name: "Allyl isothiocyanate", note: "The sharp pungency released when mustard is crushed or soaked." },
    profile: { heat: 3, warmth: 3, earthy: 2, aroma: 3, tang: 1 },
    uses: ["South Indian tadka", "Pickles", "Bengali dishes", "Kasundi"],
    pairsWith: ["m12", "m11", "m01"],
    tip: "Wait for the seeds to pop in hot oil before adding anything else. That crackle is the flavour.",
    fact: "Rajasthan grows nearly half of India's rapeseed and mustard.",
  },
  m09: {
    regions: ["Jammu and Kashmir", "Similar deep-red varieties grow in Karnataka"],
    pin: { x: 30, y: 10 },
    compound: { name: "Capsanthin", note: "The natural red pigment that gives deep colour with mild heat." },
    profile: { heat: 2, warmth: 3, earthy: 2, aroma: 2, tang: 1 },
    uses: ["Rogan josh", "Tandoori marinades", "Butter chicken", "Gravies"],
    pairsWith: ["m05", "m03", "m08"],
    tip: "Use it when you want rich red colour without overpowering heat.",
    fact: "Kashmiri chilli is prized for colour more than fire, which is why restaurant gravies glow red without being fiery.",
  },
  m10: {
    regions: ["A North Indian street-food blend"],
    pin: { x: 42, y: 32 },
    compound: { name: "Kala namak", note: "Black salt adds the blend's distinctive savoury, eggy note." },
    profile: { heat: 1, warmth: 2, earthy: 1, aroma: 3, tang: 5 },
    uses: ["Fruit chaat", "Papdi chaat", "Salads", "Fries and snacks"],
    pairsWith: ["w05", "m08", "m02"],
    tip: "Sprinkle it at the very end, over food that is already cooked or raw.",
    fact: "Chaat comes from the Hindi 'chaatna', to lick, a fair description of how good it tastes.",
  },
  m11: {
    regions: ["Traditionally imported from Afghanistan and Iran", "Now grown experimentally in Himachal Pradesh"],
    pin: { x: 36, y: 15 },
    compound: { name: "Sulphur compounds", note: "Pungent when raw; mellow, onion-garlic savouriness once cooked in oil." },
    profile: { heat: 0, warmth: 2, earthy: 3, aroma: 5, tang: 0 },
    uses: ["Dal tadka", "Sambar", "Kadhi", "Pickles"],
    pairsWith: ["m04", "m07", "m01"],
    tip: "One pinch, into hot oil, for a few seconds. That is all a pot of dal needs.",
    fact: "Hing is the dried resin of a giant fennel-like plant. Cultivation in India began only recently, in Himachal Pradesh's cold desert.",
  },
  m12: {
    regions: ["Nagaur, Rajasthan", "Gujarat", "Madhya Pradesh"],
    pin: { x: 26, y: 36 },
    compound: { name: "Sotolon", note: "Gives fenugreek its sweet, maple-like aroma." },
    profile: { heat: 0, warmth: 3, earthy: 4, aroma: 3, tang: 0 },
    uses: ["Pickles", "Sambar", "Methi tadka", "Panch phoron"],
    pairsWith: ["m07", "m14", "m04"],
    tip: "Fry the seeds only until golden. Darker than that and they turn bitter.",
    fact: "India grows most of the world's fenugreek, and Rajasthan leads its production.",
  },
  m13: {
    regions: ["Rajasthan", "Gujarat", "Madhya Pradesh"],
    pin: { x: 24, y: 40 },
    compound: { name: "Thymol", note: "The same aromatic compound that defines thyme." },
    profile: { heat: 1, warmth: 4, earthy: 2, aroma: 5, tang: 0 },
    uses: ["Parathas", "Pakoras", "Mathri", "Fish fry"],
    pairsWith: ["m04", "m11", "m14"],
    tip: "Rub the seeds between your palms before adding them to dough to release the oils.",
    fact: "Ajwain is a classic in fried snacks, where its sharp aroma cuts through richness.",
  },
  m14: {
    regions: ["Unjha, Gujarat", "Rajasthan"],
    pin: { x: 22, y: 48 },
    compound: { name: "Anethole", note: "The sweet, anise-like note shared with star anise." },
    profile: { heat: 0, warmth: 2, earthy: 1, aroma: 4, tang: 0 },
    uses: ["Mukhwas", "Kashmiri curries", "Pickles", "Panch phoron"],
    pairsWith: ["m12", "m07", "w06"],
    tip: "Lightly roast and chew a few after meals, the way Indian homes have for generations.",
    fact: "Gujarat produces most of India's fennel.",
  },
  w05: {
    regions: ["Uttar Pradesh", "Andhra Pradesh", "Madhya Pradesh"],
    pin: { x: 50, y: 35 },
    compound: { name: "Fruit acids", note: "Natural acids from unripe mango deliver a clean, fruity sourness." },
    profile: { heat: 0, warmth: 1, earthy: 1, aroma: 2, tang: 5 },
    uses: ["Chana masala", "Chaat", "Bhindi fry", "Marinades"],
    pairsWith: ["m10", "m03", "m08"],
    tip: "Use amchur where you want sourness without adding liquid, like dry sabzis.",
    fact: "Amchur is made by slicing unripe green mangoes, sun-drying them and grinding them to powder.",
  },
  w07: {
    regions: ["Kerala", "Western Ghats"],
    pin: { x: 35, y: 87 },
    compound: { name: "Cinnamaldehyde", note: "Responsible for cinnamon's sweet, woody warmth." },
    profile: { heat: 1, warmth: 5, earthy: 2, aroma: 5, tang: 0 },
    uses: ["Biryani", "Masala chai", "Garam masala", "Desserts"],
    pairsWith: ["w06", "w08", "m06"],
    tip: "Fry a stick in ghee at the start of a biryani or pulao to perfume the whole pot.",
    fact: "Cinnamon is the inner bark of a tree, peeled and dried until it curls into quills.",
  },
  w08: {
    regions: ["Kerala", "Nilgiris, Tamil Nadu", "Karnataka"],
    pin: { x: 39, y: 84 },
    compound: { name: "Eugenol", note: "The intense, numbing aroma behind clove's warmth." },
    profile: { heat: 2, warmth: 5, earthy: 2, aroma: 5, tang: 0 },
    uses: ["Garam masala", "Biryani", "Masala chai", "Pickles"],
    pairsWith: ["w07", "w06", "m06"],
    tip: "Cloves are powerful. Two or three are enough for a family-sized pot.",
    fact: "Cloves are unopened flower buds, picked by hand before they bloom and dried in the sun.",
  },
};

export function spiceKnowledge(id: string): SpiceKnowledge | undefined {
  return KNOWLEDGE[id];
}

/** Spices featured in the atlas, in display order. */
export const ATLAS_SPICES = ["m01", "m02", "m04", "m06", "w06", "m05", "m09", "m11", "m07", "w08"].filter(id => SPICE_BY_ID[id] && KNOWLEDGE[id]);

/* ---------------- Cook with Monarch: recipe pairings ---------------- */

export interface RecipePairing {
  key: string;
  dish: string;
  hi: string;
  time: string;
  serves: string;
  blurb: string;
  /** Spices used, each sold in the store. */
  spices: string[];
  steps: string[];
  /** Spice id whose jar leads the card artwork. */
  hero: string;
  tone: string;
}

export const RECIPES: RecipePairing[] = [
  {
    key: "dal-tadka",
    dish: "Dal tadka",
    hi: "दाल तड़का",
    time: "30 min",
    serves: "Serves 4",
    blurb: "Everyday comfort, finished with a sizzling tempering poured over the top.",
    spices: ["m01", "m04", "m07", "m11", "m02"],
    steps: [
      "Pressure-cook toor dal with turmeric and salt until soft.",
      "Heat ghee. Add mustard seeds; once they pop, add cumin and a pinch of hing.",
      "Off the heat, stir in red chilli powder and pour the tadka over the dal.",
    ],
    hero: "m01",
    tone: "#f4c542",
  },
  {
    key: "masala-chai",
    dish: "Masala chai",
    hi: "मसाला चाय",
    time: "10 min",
    serves: "Serves 2",
    blurb: "India's favourite ritual: strong tea, milk and a warm whisper of whole spices.",
    spices: ["w06", "w07", "w08", "m06"],
    steps: [
      "Lightly crush 3 cardamom pods, 2 cloves, a small cinnamon piece and 4 peppercorns.",
      "Simmer the spices in water for 3 minutes, then add tea leaves.",
      "Add milk and sugar, bring to a rolling boil twice, and strain.",
    ],
    hero: "w06",
    tone: "#7fb069",
  },
  {
    key: "chana-masala",
    dish: "Chana masala",
    hi: "छोले मसाला",
    time: "45 min",
    serves: "Serves 4",
    blurb: "A deep, tangy Punjabi classic where every spice has a job to do.",
    spices: ["m03", "m08", "m09", "m05", "w05"],
    steps: [
      "Cook onion, ginger, garlic and tomato into a thick masala.",
      "Add coriander powder, cumin powder and Kashmiri chilli; cook until oil separates.",
      "Simmer boiled chickpeas in the masala. Finish with garam masala and amchur.",
    ],
    hero: "m05",
    tone: "#c8692c",
  },
  {
    key: "fruit-chaat",
    dish: "Fruit chaat",
    hi: "फ्रूट चाट",
    time: "5 min",
    serves: "Serves 2",
    blurb: "Seasonal fruit, a squeeze of lime and the tangy magic of chaat masala.",
    spices: ["m10", "m08", "w05"],
    steps: [
      "Chop seasonal fruit into bite-sized pieces.",
      "Sprinkle chaat masala, roasted cumin powder and a pinch of amchur.",
      "Toss with lime juice and serve immediately.",
    ],
    hero: "m10",
    tone: "#e8833a",
  },
];

/* ---------------- Quick facts sprinkled through the page ---------------- */

export const SPICE_FACTS = [
  { stat: "Most", label: "of the world's turmeric is grown in India" },
  { stat: "1498", label: "the year a sea route to India's spice coast opened" },
  { stat: "1500s", label: "when chillies first arrived in India" },
  { stat: "2", label: "or 3 cloves are enough to perfume a family pot" },
];
