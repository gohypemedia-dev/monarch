import { DotsLoader } from "@/components/ui/3-dots-loader";
import { BRAND } from "@/data/spices";

// Shown instantly while a page loads.
export default function Loading() {
  return (
    <main className="grid min-h-[100svh] place-items-center bg-[#faf8f5] px-6">
      <div className="flex flex-col items-center gap-7 text-center">
        <DotsLoader size={110} label={`Loading ${BRAND.name}`} />
        <p className="font-serif text-[15px] font-semibold uppercase tracking-[0.32em] text-[#740707]">
          {BRAND.name}
        </p>
      </div>
    </main>
  );
}
