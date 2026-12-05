import type { Metadata } from "next";
import StoreShell from "@/components/shop/StoreShell";
import AccountView from "@/components/account/AccountView";
import { BRAND } from "@/data/spices";

export const metadata: Metadata = {
  title: `My account | ${BRAND.name}`,
  robots: { index: false },
};

export default function AccountPage() {
  return (
    <StoreShell>
      <AccountView />
    </StoreShell>
  );
}
