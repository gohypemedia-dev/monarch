import type { Metadata } from "next";
import PremiumCommodityPage from "@/components/PremiumCommodityPage";
import { getProductsByCategory } from "@/data/commodityData";
import { BRAND, SPICE_CATEGORIES, spicesInCategory } from "@/data/spices";

const category = SPICE_CATEGORIES.whole;

export const metadata: Metadata = {
  title: `${category.navName} | ${BRAND.name} – ${BRAND.tagline}`,
  description: `${category.subtitle} Explore ${spicesInCategory("whole").map((s) => s.name).join(", ")} in glass jars, refill pouches and boxes.`,
};

export default function WholeSpicesPage() {
  return <PremiumCommodityPage category="whole" products={getProductsByCategory("whole")} />;
}
