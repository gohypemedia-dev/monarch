"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import { Search, SlidersHorizontal, X } from "lucide-react";
import ProductCard from "./ProductCard";
import { useCart } from "../cart/CartProvider";
import { PACK_GROUP_LABEL, ROLES, ROLE_ORDER, SHIPPING, defaultPack, packPrice, type PackKind } from "@/data/shop";
import { SPICES, type SpiceLine, type SpiceType } from "@/data/spices";

type Line = "all" | SpiceLine;
type Type = "all" | SpiceType;
type Sort = "featured" | "name" | "price-asc" | "price-desc";

const FEATURED_ORDER = ["m01", "m02", "m05", "m06", "m09", "w06"];
const TYPE_LABEL: Record<SpiceType, string> = { Powder: "Powder", Whole: "Whole", Blend: "Blend" };

function Chips<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: { id: T; label: string }[]; onChange: (value: T) => void }) {
  return (
    <div>
      <p className="text-[13.5px] font-medium text-[#1f1a16] mb-2.5">{label}</p>
      <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label={label}>
        {options.map(option => (
          <button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={value === option.id}
            onClick={() => onChange(option.id)}
            className={`px-3 h-[34px] [border-radius:var(--radius-sm)] text-[13.5px] font-medium transition-[background-color,color,box-shadow] duration-300 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9c6d26] ${value === option.id ? "bg-[#2b0711] text-white shadow-[0_6px_14px_-8px_rgba(43,7,17,0.6)]" : "bg-white text-[#3d342d] shadow-[inset_0_0_0_1px_rgba(43,7,17,0.12)] hover:shadow-[inset_0_0_0_1px_rgba(43,7,17,0.3)] hover:text-[#1f1a16]"}`}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function ShopCatalog() {
  const { role, setRole, money } = useCart();
  const buyer = ROLES[role];
  const [line, setLine] = useState<Line>("all");
  const [type, setType] = useState<Type>("all");
  const [pack, setPack] = useState<"all" | PackKind>("all");
  const [sort, setSort] = useState<Sort>("featured");
  const [query, setQuery] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);

  // Deep links: /shop?category=organic, ?type=Whole, ?pack=jar
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const category = params.get("category");
    const q = params.get("q");
    if (q) setQuery(q);
    if (category === "organic") setLine("Organic");
    if (category === "ground") { setLine("Heritage"); setType("Powder"); }
    if (category === "whole") { setLine("Heritage"); setType("Whole"); }
    if (category === "blends") { setLine("Heritage"); setType("Blend"); }
    const typeParam = params.get("type");
    if (typeParam === "Powder" || typeParam === "Whole" || typeParam === "Blend") setType(typeParam);
    const packParam = params.get("pack");
    if (packParam === "jar" || packParam === "pouch" || packParam === "box" || packParam === "bulk") setPack(packParam);
  }, []);

  // Pack groups differ per buyer type; reset a choice that no longer exists.
  const packKinds = Object.keys(PACK_GROUP_LABEL[role]) as PackKind[];
  useEffect(() => {
    if (pack !== "all" && !packKinds.includes(pack)) setPack("all");
  }, [role, pack, packKinds]);

  const packKind = pack === "all" ? undefined : pack;
  const visible = useMemo(() => {
    const term = query.trim().toLowerCase();
    const list = SPICES.filter(
      spice =>
        (line === "all" || spice.line === line) &&
        (type === "all" || spice.type === type) &&
        (!term || `${spice.name} ${spice.hi} ${spice.hiLatin}`.toLowerCase().includes(term)),
    );
    const price = (id: string) => {
      const spice = SPICES.find(s => s.id === id)!;
      return packPrice(role, spice, defaultPack(role, spice, packKind));
    };
    return [...list].sort((a, b) => {
      if (sort === "price-asc") return price(a.id) - price(b.id);
      if (sort === "price-desc") return price(b.id) - price(a.id);
      if (sort === "name") return a.name.localeCompare(b.name);
      const rank = (id: string) => {
        const index = FEATURED_ORDER.indexOf(id);
        return index === -1 ? FEATURED_ORDER.length + SPICES.findIndex(s => s.id === id) : index;
      };
      return rank(a.id) - rank(b.id);
    });
  }, [line, type, query, sort, role, packKind]);

  const activeFilters = [line !== "all", type !== "all", pack !== "all", query.trim() !== ""].filter(Boolean).length;
  const resetFilters = () => { setLine("all"); setType("all"); setPack("all"); setQuery(""); };

  const filters: ReactNode = (
    <div className="space-y-7">
      <div>
        <p className="text-[13.5px] font-medium text-[#1f1a16] mb-2.5">Buying as</p>
        <div className="grid grid-cols-2 gap-1 p-1 [border-radius:var(--radius)] bg-[#f1ece5]" role="radiogroup" aria-label="Buying as">
          {ROLE_ORDER.map(option => (
            <button
              key={option}
              type="button"
              role="radio"
              aria-checked={role === option}
              onClick={() => setRole(option)}
              className={`h-9 [border-radius:var(--radius-sm)] text-[13.5px] font-medium transition-[background-color,color,box-shadow] duration-300 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#9c6d26] ${role === option ? "bg-white text-[#2b0711] shadow-[0_1px_2px_rgba(43,7,17,0.08),0_4px_12px_-6px_rgba(43,7,17,0.25)]" : "text-[#5d5048] hover:text-[#1f1a16]"}`}
            >
              {ROLES[option].name}
            </button>
          ))}
        </div>
        <p className="mt-2.5 text-[12.5px] leading-relaxed text-[#75675d]">{buyer.blurb} {buyer.moq}.</p>
      </div>
      <Chips label="Collection" value={line} onChange={setLine} options={[{ id: "all", label: "All" }, { id: "Heritage", label: "Heritage" }, { id: "Organic", label: "Organic" }]} />
      <Chips label="Type" value={type} onChange={setType} options={[{ id: "all", label: "All" }, ...(Object.keys(TYPE_LABEL) as SpiceType[]).map(id => ({ id, label: TYPE_LABEL[id] }))]} />
      <Chips
        label="Shop by pack"
        value={pack}
        onChange={setPack}
        options={[{ id: "all" as const, label: "All" }, ...packKinds.map(id => ({ id, label: PACK_GROUP_LABEL[role][id] ?? id }))]}
      />
      {activeFilters > 0 && (
        <button type="button" onClick={resetFilters} className="text-[13.5px] font-medium text-[#2b0711] underline decoration-[#2b0711]/30 underline-offset-4 hover:decoration-[#2b0711] cursor-pointer">Clear all filters</button>
      )}
    </div>
  );

  return (
    <section className="pt-10 sm:pt-14 pb-[var(--section-space)]" aria-labelledby="shop-heading">
      <div className="site-container">
        <div className="section-header !mb-8">
          <div>
            <h1 id="shop-heading" className="section-title">Shop the <em>spice collection.</em></h1>
            <p className="section-lead">Pure, aromatic spices, from Regal Heritage classics to Organic essentials, freshly packed in glass jars, refill pouches and boxes.</p>
          </div>
        </div>

        <div className="grid lg:grid-cols-[260px_minmax(0,1fr)] gap-8 lg:gap-10 items-start">
          {/* Filters: sidebar on desktop, sheet on mobile */}
          <aside className="hidden lg:block lg:sticky lg:top-24 p-5 bg-white [border-radius:var(--radius-lg)] border border-[#2b0711]/[0.06] shadow-[var(--shadow-card)]" aria-label="Filters">{filters}</aside>

          <div>
            <div className="sticky top-[var(--nav-h)] z-20 -mx-[var(--gutter)] px-[var(--gutter)] lg:mx-0 lg:px-0 py-2.5 sm:py-3 bg-[#fdfcfa]/92 backdrop-blur-md border-b border-[#2b0711]/[0.07]">
              <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setFiltersOpen(true)}
                aria-label={`Filters${activeFilters ? `, ${activeFilters} active` : ""}`}
                className="lg:hidden relative shrink-0 inline-flex items-center justify-center gap-2 h-10 w-10 sm:w-auto sm:px-3.5 [border-radius:var(--radius)] bg-white text-[13.5px] font-medium text-[#30241e] shadow-[inset_0_0_0_1px_rgba(43,7,17,0.12)] cursor-pointer"
              >
                <SlidersHorizontal size={16} aria-hidden="true" /> <span className="hidden sm:inline">Filters</span>
                {activeFilters > 0 && <span className="absolute -top-1.5 -right-1.5 sm:static grid place-items-center min-w-5 h-5 px-1 rounded-full bg-[#2b0711] text-white text-[11px] font-semibold tabular-nums">{activeFilters}</span>}
              </button>
              <label className="relative flex-1 min-w-0">
                <span className="sr-only">Search spices</span>
                <Search size={16} className="absolute left-3 sm:left-3.5 top-1/2 -translate-y-1/2 text-[#9a8b79]" aria-hidden="true" />
                <input
                  type="search"
                  value={query}
                  onChange={event => setQuery(event.target.value)}
                  placeholder="Search spices"
                  className="w-full h-10 pl-9 sm:pl-10 pr-3 sm:pr-4 [border-radius:var(--radius)] bg-white text-sm text-[#30241e] placeholder:text-[#a89a8c] shadow-[inset_0_0_0_1px_rgba(43,7,17,0.12)] focus:outline-none focus:shadow-[inset_0_0_0_1.5px_#2b0711] transition-shadow"
                />
              </label>
              <label className="shrink-0">
                <span className="sr-only">Sort by</span>
                <select
                  value={sort}
                  onChange={event => setSort(event.target.value as Sort)}
                  className="h-10 w-[128px] sm:w-auto pl-3 sm:pl-3.5 pr-7 sm:pr-9 [border-radius:var(--radius)] bg-white text-[13.5px] font-medium text-[#30241e] shadow-[inset_0_0_0_1px_rgba(43,7,17,0.12)] focus:outline-none focus:shadow-[inset_0_0_0_1.5px_#2b0711] cursor-pointer"
                >
                  <option value="featured">Featured</option>
                  <option value="name">A to Z</option>
                  <option value="price-asc">Price: low to high</option>
                  <option value="price-desc">Price: high to low</option>
                </select>
              </label>
              </div>
            </div>
            <p className="mt-3 mb-4 sm:mb-5 text-[12.5px] text-[#75675d]" aria-live="polite">
              <span className="font-medium text-[#1f1a16]">{visible.length} {visible.length === 1 ? "spice" : "spices"}</span> · {buyer.name} prices
              {role === "customer" ? ` · free delivery on orders over ${money(SHIPPING.standard.freeOver ?? 0)}` : ` · ${buyer.moq.toLowerCase()}`}
            </p>

            {visible.length === 0 ? (
              <div className="py-16 text-center">
                <p className="font-serif text-[26px] text-[#1f1a16]">No spices match these filters.</p>
                <button type="button" onClick={resetFilters} className="mt-4 text-sm text-[#2b0711] underline underline-offset-4 cursor-pointer">Clear filters</button>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 min-[85rem]:grid-cols-4 gap-2.5 sm:gap-4 xl:gap-5">
                {visible.map(spice => <ProductCard key={spice.id} spiceId={spice.id} packKind={packKind} />)}
              </div>
            )}

            <div className="mt-12 [border-radius:var(--radius-lg)] bg-gradient-to-br from-[#2b0711] via-[#1f050c] to-[#3a000e] text-white p-7 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-[var(--shadow-float)]">
              <div>
                <h2 className="font-serif font-medium text-[28px] sm:text-[34px] leading-tight">Buying by the carton or the sack?</h2>
                <p className="mt-2 text-sm text-white/80 max-w-[520px]">Switch “Buying as” to see carton, bulk and export packs with trade pricing, or send us an enquiry.</p>
              </div>
              <Link href="/contact" className="self-start md:self-auto inline-flex items-center h-11 px-5 [border-radius:var(--radius)] bg-white text-[#2b0711] text-sm font-semibold hover:bg-[#f5efe6] transition-colors whitespace-nowrap">
                Send a trade enquiry
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile filter sheet */}
      {filtersOpen && (
        <div className="lg:hidden fixed inset-0 z-[60]" role="dialog" aria-modal="true" aria-label="Filters" data-scroll-modal>
          <button type="button" aria-label="Close filters" className="absolute inset-0 bg-black/40" onClick={() => setFiltersOpen(false)} />
          <div className="absolute inset-x-0 bottom-0 max-h-[85dvh] overflow-y-auto [border-radius:12px_12px_0_0] bg-[#fdfcfa] p-6 shadow-[var(--shadow-float)]" data-lenis-prevent>
            <div className="flex items-center justify-between mb-5">
              <p className="font-serif text-[24px] text-[#1f1a16]">Filters</p>
              <button type="button" onClick={() => setFiltersOpen(false)} aria-label="Close filters" className="grid place-items-center w-10 h-10 rounded-full bg-white shadow-[var(--shadow-xs)] text-[#2b0711] cursor-pointer"><X size={18} /></button>
            </div>
            {filters}
            <button type="button" onClick={() => setFiltersOpen(false)} className="sticky bottom-0 mt-6 w-full h-12 [border-radius:var(--radius)] bg-[#2b0711] text-white text-sm font-semibold cursor-pointer shadow-[0_10px_24px_-12px_rgba(43,7,17,0.7)]">
              Show {visible.length} {visible.length === 1 ? "spice" : "spices"}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
