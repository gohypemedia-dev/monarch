import type { Metadata } from "next";
import PremiumCommodityPage from "@/components/PremiumCommodityPage";
import { getProductsByCategory } from "@/data/commodityData";
import { BRAND, SPICE_CATEGORIES, spicesInCategory } from "@/data/spices";

const category = SPICE_CATEGORIES.organic;

export const metadata: Metadata = {
  title: `${category.navName} | ${BRAND.name} – ${BRAND.tagline}`,
  description: `${category.subtitle} Explore ${spicesInCategory("organic").map((s) => s.name).join(", ")} in glass jars, refill pouches and boxes.`,
};

export default function OrganicSpicesPage() {
  return <PremiumCommodityPage category="organic" products={getProductsByCategory("organic")} />;
}
