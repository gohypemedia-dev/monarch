import { CATEGORY_ORDER, SPICES, SPICE_CATEGORIES, categoryHref, type Spice, type SpiceCategoryKey } from "@/data/spices";

/**
 * Client-side product search over the spice catalogue. Matches English names,
 * Hinglish names (haldi, jeera), Devanagari, type, line and category, and
 * forgives a typo or two ("tumeric", "chili", "cardomom").
 */

/** Lower-case, strip Latin accents and punctuation; keeps Devanagari letters and vowel signs. */
export function normalise(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[–—-]/g, " ")
    .replace(/[^\p{L}\p{M}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

type Field = { text: string; words: string[]; weight: number };
type Entry = { spice: Spice; fields: Field[]; name: string };

const field = (text: string, weight: number): Field => {
  const norm = normalise(text);
  return { text: norm, words: norm.split(" ").filter(Boolean), weight };
};

const INDEX: Entry[] = SPICES.map(spice => ({
  spice,
  name: normalise(spice.name),
  fields: [
    field(spice.name, 1),
    field(spice.hiLatin, 0.95),
    field(spice.hi, 0.9),
    field(`${spice.type} ${spice.type === "Powder" ? "ground" : spice.type === "Blend" ? "masala" : "seeds"}`, 0.7),
    field(spice.line, 0.7),
    field(SPICE_CATEGORIES[spice.category].navName, 0.6),
    field(spice.note, 0.3),
  ],
}));

/** Edit distance with an early exit once it exceeds `max`. */
function distance(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    let best = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      row[j] = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + cost);
      best = Math.min(best, row[j]);
    }
    if (best > max) return max + 1;
    prev = row;
  }
  return prev[b.length];
}

function tokenScore(token: string, f: Field): number {
  let best = 0;
  for (const word of f.words) {
    if (word === token) return 1;
    if (word.startsWith(token)) best = Math.max(best, token.length > 1 ? 0.85 : 0.5);
    else if (token.length >= 4) {
      const allowed = token.length >= 7 ? 2 : 1;
      // Whole-word typo ("tumeric") or a typo inside what is being typed ("cardam").
      if (distance(token, word, allowed) <= allowed || distance(token, word.slice(0, token.length), 1) <= 1) {
        best = Math.max(best, 0.55);
      }
    }
  }
  if (!best && token.length >= 3 && f.text.includes(token)) best = 0.6;
  return best;
}

export type SpiceHit = { spice: Spice; score: number };

export function searchSpices(query: string, limit = 8): SpiceHit[] {
  const q = normalise(query);
  if (!q) return [];
  const tokens = q.split(" ");
  const hits: SpiceHit[] = [];
  for (const entry of INDEX) {
    let total = 0;
    let matchedAll = true;
    for (const token of tokens) {
      let best = 0;
      for (const f of entry.fields) best = Math.max(best, tokenScore(token, f) * f.weight);
      if (best === 0) { matchedAll = false; break; }
      total += best;
    }
    if (!matchedAll) continue;
    if (entry.name.startsWith(q)) total += 0.6;
    else if (entry.fields[1].text.startsWith(q)) total += 0.5;
    hits.push({ spice: entry.spice, score: total });
  }
  return hits
    .sort((a, b) => b.score - a.score || (a.spice.line === b.spice.line ? 0 : a.spice.line === "Heritage" ? -1 : 1) || a.spice.name.localeCompare(b.spice.name))
    .slice(0, limit);
}

export type CategoryHit = { key: SpiceCategoryKey; name: string; href: string; count: number };

/** Categories whose name the query names outright ("organic", "whole", "masala"). */
export function searchCategories(query: string): CategoryHit[] {
  const q = normalise(query);
  if (q.length < 3) return [];
  return CATEGORY_ORDER.filter(key => {
    const cat = SPICE_CATEGORIES[key];
    const words = normalise(`${cat.navName} ${cat.slug} ${key}`).split(" ");
    return q.split(" ").every(token => words.some(word => word.startsWith(token)));
  }).map(key => ({
    key,
    name: SPICE_CATEGORIES[key].navName,
    href: categoryHref(key),
    count: SPICES.filter(spice => spice.category === key).length,
  }));
}

/** Popular starting points shown before anything is typed. */
export const SUGGESTIONS = ["Haldi", "Jeera", "Garam masala", "Kashmiri chilli", "Elaichi", "Organic", "Whole spices"];
