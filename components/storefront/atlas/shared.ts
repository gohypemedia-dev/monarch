import { ATLAS_SPICES, spiceKnowledge, type FlavourProfile, type SpiceKnowledge } from "@/data/spiceKnowledge";
import { SPICE_BY_ID, type Spice } from "@/data/spices";

export type Entry = { spice: Spice; know: SpiceKnowledge };

export const ENTRIES: Entry[] = ATLAS_SPICES.flatMap(id => {
  const spice = SPICE_BY_ID[id];
  const know = spiceKnowledge(id);
  return spice && know ? [{ spice, know }] : [];
});

export const ENTRY_INDEX: Record<string, number> = Object.fromEntries(ENTRIES.map((e, i) => [e.spice.id, i]));

export const PROFILE: { key: keyof FlavourProfile; label: string }[] = [
  { key: "heat", label: "Heat" },
  { key: "warmth", label: "Warmth" },
  { key: "earthy", label: "Earthy" },
  { key: "aroma", label: "Aroma" },
  { key: "tang", label: "Tang" },
];

export const EASE = [0.22, 1, 0.36, 1] as const;

/** Display name without the line prefix ("Organic") or a pack suffix. */
export const shortName = (spice: Spice) => spice.name.replace(/^Organic /, "").replace(/ – .*$/, "");

/** Compact name for selector chips. */
export const chipName = (spice: Spice) => shortName(spice).replace(/ (Powder|Seeds)$/, "");
