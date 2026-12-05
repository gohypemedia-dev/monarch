import type { Metadata } from "next";
import StoreShell from "@/components/shop/StoreShell";
import ShopCatalog from "@/components/shop/ShopCatalog";
import { BRAND } from "@/data/spices";

export const metadata: Metadata = {
  title: `Shop Spices Online | ${BRAND.name} – ${BRAND.tagline}`,
  description: `Buy ${BRAND.name} turmeric, chilli, garam masala, whole spices and organic spices online in refill pouches, glass jars and boxes. Free delivery over ₹999.`,
};

export default function ShopPage() {
  return (
    <StoreShell>
      <ShopCatalog />
    </StoreShell>
  );
}
