import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import StoreShell from "@/components/shop/StoreShell";
import ProductDetail from "@/components/shop/ProductDetail";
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

function ProductSkeleton() {
  return (
    <section className="pt-8 sm:pt-12 pb-[var(--section-space)]" aria-busy="true" aria-label="Loading product">
      <div className="site-container grid lg:grid-cols-2 gap-8 lg:gap-16">
        <div className="aspect-square rounded-3xl bg-[#e7e4df] animate-pulse" />
        <div className="space-y-4 pt-4">
          <div className="h-3 w-32 rounded bg-[#e7e4df]" />
          <div className="h-12 w-3/4 rounded bg-[#e7e4df]" />
          <div className="h-4 w-full rounded bg-[#e7e4df]" />
          <div className="h-4 w-5/6 rounded bg-[#e7e4df]" />
          <div className="h-10 w-40 rounded bg-[#e7e4df] mt-6" />
        </div>
      </div>
    </section>
  );
}
