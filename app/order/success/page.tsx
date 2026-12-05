import type { Metadata } from "next";
import StoreShell from "@/components/shop/StoreShell";
import OrderSuccess from "@/components/shop/OrderSuccess";
import { BRAND } from "@/data/spices";

export const metadata: Metadata = {
  title: `Order confirmed | ${BRAND.name}`,
  robots: { index: false },
};

export default function OrderSuccessPage() {
  return (
    <StoreShell>
      <OrderSuccess />
    </StoreShell>
  );
}
