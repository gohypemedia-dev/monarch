import { spiceImg } from "@/data/spices";

// "From source to shelf": the four chapters of the Monarch Flavor process,
// illustrated with the process plates in /public/spices/plates.
export const JOURNEY_STAGES = [
  {
    name: "Source", title: "Selected for aroma, colour and flavour.",
    copy: "Good spices start with good raw material. We select naturally aromatic spices for their aroma, colour, texture and flavour profile, from traceable sources, for both our Regal Heritage and Organic collections.",
    tags: ["Traceable raw material", "Heritage & Organic", "Flavour profile"],
    image: "/spices/plates/journey-source.webp", alt: "Whole spices selected at source, ready for cleaning",
  },
  {
    name: "Clean & Dry", title: "Sorted, cleaned and dried with care.",
    copy: "Every lot is sorted and cleaned of impurities, then dried to the right moisture. It is the quiet work that keeps colour bright, aroma intact and every pack free of fillers.",
    tags: ["Sorted and cleaned", "Right moisture", "No fillers"],
    image: "/spices/plates/journey-dry.webp", alt: "Spices drying to the right moisture before milling",
  },
  {
    name: "Grind & Test", title: "Milled for aroma. Checked for purity.",
    copy: "Spices are milled to protect their essential oils, colour and fragrance. Moisture, purity, colour, aroma and safety are then verified for each batch before it is packed.",
    tags: ["Milled for aroma", "Batch testing", "FSSAI Registered"],
    image: "/spices/plates/journey-grind.webp", alt: "Freshly milled turmeric and red chilli spice powders",
  },
  {
    name: "Pack", title: "Sealed fresh, for every kitchen and shelf.",
    copy: "Finally, spices are sealed in glass jars, refill pouches and boxes to help retain their fragrance and character, then packed into cartons, bulk sacks or private-label packs for retail, wholesale and export.",
    tags: ["Glass jars", "Refill pouches & boxes", "Retail to export"],
    image: "/spices/plates/journey-pack.webp", alt: "Monarch Flavor spices packed in glass jars",
  },
];
