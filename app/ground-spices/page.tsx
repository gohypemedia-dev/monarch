import type { Metadata } from "next";
import PremiumCommodityPage from "@/components/PremiumCommodityPage";
import { getProductsByCategory } from "@/data/commodityData";
import { BRAND, SPICE_CATEGORIES, spicesInCategory } from "@/data/spices";

const category = SPICE_CATEGORIES.ground;

export const metadata: Metadata = {
  title: `${category.navName} | ${BRAND.name} – ${BRAND.tagline}`,
  description: `${category.subtitle} Explore ${spicesInCategory("ground").map((s) => s.name).join(", ")} in glass jars, refill pouches and boxes.`,
};

export default function GroundSpicesPage() {
  return <PremiumCommodityPage category="ground" products={getProductsByCategory("ground")} />;
}
