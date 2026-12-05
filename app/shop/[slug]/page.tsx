import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import StoreShell from "@/components/shop/StoreShell";
import ProductDetail from "@/components/shop/ProductDetail";
import { DotsLoader } from "@/components/ui/3-dots-loader";
import { DEFAULT_FORMAT, DEFAULT_SIZE, formatINR, priceOf } from "@/data/shop";
import { BRAND, SPICES } from "@/data/spices";

export function generateStaticParams() {
  return SPICES.map(spice => ({ slug: spice.slug }));
}

export async function generateMetadata({ params }: PageProps<"/shop/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const spice = SPICES.find(item => item.slug === slug);
  if (!spice) return {};
  return {
    title: `${spice.name} (${spice.hi}) – Buy Online | ${BRAND.name}`,
    description: `${spice.note} Buy ${BRAND.name} ${spice.name} online from ${formatINR(priceOf(spice, DEFAULT_FORMAT, DEFAULT_SIZE))} for a 200 g refill pouch.`,
  };
}

// The navbar and footer render straight away; only the product body waits on
// the URL, so navigating between products stays instant.
export default function ProductPage({ params }: PageProps<"/shop/[slug]">) {
  return (
    <StoreShell>
      <Suspense fallback={<ProductSkeleton />}>
        <ProductBody params={params} />
      </Suspense>
    </StoreShell>
  );
}

async function ProductBody({ params }: { params: PageProps<"/shop/[slug]">["params"] }) {
  const { slug } = await params;
  const spice = SPICES.find(item => item.slug === slug);
  if (!spice) notFound();
  return <ProductDetail spiceId={spice.id} />;
}

// Holds the product's space (no jump when it arrives) with the brand loader.
function ProductSkeleton() {
  return (
    <section className="grid min-h-[78svh] place-items-center" aria-busy="true" aria-label="Loading product">
      <DotsLoader size={96} label="Loading product" />
    </section>
  );
}
