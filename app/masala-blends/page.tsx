import type { Metadata } from "next";
import PremiumCommodityPage from "@/components/PremiumCommodityPage";
import { getProductsByCategory } from "@/data/commodityData";
import { BRAND, SPICE_CATEGORIES, spicesInCategory } from "@/data/spices";

const category = SPICE_CATEGORIES.blends;

export const metadata: Metadata = {
  title: `${category.navName} | ${BRAND.name} – ${BRAND.tagline}`,
  description: `${category.subtitle} Explore ${spicesInCategory("blends").map((s) => s.name).join(", ")} in glass jars, refill pouches and boxes.`,
};

export default function MasalaBlendsPage() {
  return <PremiumCommodityPage category="blends" products={getProductsByCategory("blends")} />;
}
