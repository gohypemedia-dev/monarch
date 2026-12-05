import type { Metadata } from "next";
import StoreShell from "@/components/shop/StoreShell";
import CheckoutView from "@/components/shop/CheckoutView";
import { BRAND } from "@/data/spices";

export const metadata: Metadata = {
  title: `Checkout | ${BRAND.name}`,
  robots: { index: false },
};

export default function CheckoutPage() {
  return (
    <StoreShell>
      <CheckoutView />
    </StoreShell>
  );
}
