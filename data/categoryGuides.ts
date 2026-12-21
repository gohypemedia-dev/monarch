// Spice preparation guides shared by the four collection pages.
import { PACK_SIZE_KG, PACK_SIZE_LABEL, PACK_SIZES, retailPrice, type PackSize, type Spice, type SpiceCategoryKey } from "@/data/spices";

export interface SpiceMethod {
  n: string;
  blurb: string;
  a: string; // spices to use
  b: string; // preparation cue
  steps: string[];
}

export const spiceMethods: SpiceMethod[] = [
  {
    n: "Tempering (tadka)",
    blurb: "Whole seeds and a pinch of powder bloom in hot fat to flavour dals, rice and vegetables.",
    a: "Cumin, mustard, asafoetida, dried chilli",
    b: "Hot ghee or oil, seconds not minutes",
    steps: [
      "Heat ghee or oil in a small pan over medium heat.",
      "Add mustard seeds first and wait for them to crackle.",
      "Add cumin and let it sizzle until a shade darker and fragrant.",
      "Add a small pinch of asafoetida, then turn off the heat.",
      "Pour the tadka over your dal or vegetables straight away.",
    ],
  },
  {
    n: "Dry roasting",
    blurb: "A dry pan deepens flavour and readies whole spices for grinding into your own masala.",
    a: "Coriander, cumin, fennel, pepper, cinnamon",
    b: "Low heat, stir constantly",
    steps: [
      "Warm a heavy pan over low heat. Do not add oil.",
      "Add the whole spices in a single layer.",
      "Stir constantly until they smell toasty and darken slightly.",
      "Tip them onto a plate to stop the cooking and cool completely.",
      "Grind in small batches and use or store sealed.",
    ],
  },
  {
    n: "Bhuna (masala base)",
    blurb: "Cooking ground spices with onion, tomato and oil builds the base of most curries.",
    a: "Turmeric, coriander, cumin and chilli powders",
    b: "Cook until the oil separates",
    steps: [
      "Soften onions in oil, then add ginger and garlic.",
      "Lower the heat and add the ground spices.",
      "Stir for 30 seconds, adding a splash of water if the pan is dry.",
      "Add tomatoes and cook until the oil separates at the edges.",
      "Add your main ingredient and simmer as your recipe directs.",
    ],
  },
  {
    n: "Finishing",
    blurb: "A last flourish of aroma just before serving keeps a dish bright and fragrant.",
    a: "Garam masala, chaat masala, crushed cardamom",
    b: "Add off the heat or at the table",
    steps: [
      "Cook the dish through as usual.",
      "Turn the heat off or to the lowest setting.",
      "Sprinkle a small amount of garam masala or crushed cardamom.",
      "Stir gently, cover and rest for a minute so the aroma settles in.",
      "Finish chaats, fruit and salads with chaat masala at the table.",
    ],
  },
  {
    n: "Marinades & rubs",
    blurb: "Spices with yoghurt or oil season paneer, vegetables and meat from the inside out.",
    a: "Kashmiri chilli, turmeric, cumin, carom",
    b: "Rest before cooking",
    steps: [
      "Mix ground spices with yoghurt or oil, salt and lemon juice.",
      "Add a pinch of carom or amchur for brightness if you like.",
      "Coat your ingredient evenly with the marinade.",
      "Cover and refrigerate to marinate as your recipe directs.",
      "Grill, roast or pan-cook until done.",
    ],
  },
];

/** Product (spice id) shown beside each method, per collection. */
export const methodProducts: Record<SpiceCategoryKey, Record<string, string>> = {
  capsule: { "Tempering (tadka)": "c01", "Dry roasting": "c02", "Bhuna (masala base)": "c09", Finishing: "c01", "Marinades & rubs": "c06" },
  ground: { "Tempering (tadka)": "m09", "Dry roasting": "m08", "Bhuna (masala base)": "m01", Finishing: "m03", "Marinades & rubs": "m02" },
  whole: { "Tempering (tadka)": "m07", "Dry roasting": "m15", "Bhuna (masala base)": "m04", Finishing: "m14", "Marinades & rubs": "m13" },
  blends: { "Tempering (tadka)": "m11", "Dry roasting": "m05", "Bhuna (masala base)": "m05", Finishing: "m10", "Marinades & rubs": "m10" },
  organic: { "Tempering (tadka)": "w02", "Dry roasting": "w07", "Bhuna (masala base)": "w01", Finishing: "w06", "Marinades & rubs": "w04" },
  sprinkler: { "Tempering (tadka)": "s01", "Dry roasting": "s02", "Bhuna (masala base)": "s04", Finishing: "s03", "Marinades & rubs": "s01" },
};

const SIZE_GRAMS: { size: PackSize; g: number }[] = [...PACK_SIZES]
  .map((size) => ({ size, g: Math.round(PACK_SIZE_KG[size] * 1000) }))
  .sort((a, b) => b.g - a.g);

/** Suggests refill pouches that cover `grams` (rounded up to the nearest 50 g) and their retail cost. */
export function suggestPouches(spice: Spice, grams: number) {
  let left = Math.ceil(grams / 50) * 50;
  const packs: { size: PackSize; count: number }[] = [];
  for (const { size, g } of SIZE_GRAMS) {
    const count = Math.floor(left / g);
    if (count > 0) {
      packs.push({ size, count });
      left -= count * g;
    }
  }
  const cost = packs.reduce((sum, p) => sum + p.count * retailPrice(spice, "pouch", p.size), 0);
  const total = packs.reduce((sum, p) => sum + p.count * PACK_SIZE_KG[p.size] * 1000, 0);
  return {
    label: packs.map((p) => `${p.count} × ${PACK_SIZE_LABEL[p.size]}`).join(" + "),
    cost,
    grams: total,
    per100: total ? Math.round((cost / total) * 100) : 0,
  };
}
