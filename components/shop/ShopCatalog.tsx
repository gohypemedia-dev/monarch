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
      <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#8b7a6c] mb-2">{label}</p>
      <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label={label}>
        {options.map(option => (
          <button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={value === option.id}
            onClick={() => onChange(option.id)}
            className={`px-3.5 h-9 rounded-full text-sm font-semibold transition-colors cursor-pointer ${value === option.id ? "bg-[#740707] text-white" : "bg-white text-[#3d342d] border border-[#d9d4cc] hover:border-[#740707]/50 hover:text-[#740707]"}`}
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
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#8b7a6c] mb-2">Buying as</p>
        <div className="grid grid-cols-2 gap-1.5" role="radiogroup" aria-label="Buying as">
          {ROLE_ORDER.map(option => (
            <button
              key={option}
              type="button"
              role="radio"
              aria-checked={role === option}
              onClick={() => setRole(option)}
              className={`h-10 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${role === option ? "bg-[#740707] text-white" : "bg-white text-[#3d342d] border border-[#d9d4cc] hover:border-[#740707]/50"}`}
            >
              {ROLES[option].name}
            </button>
          ))}
        </div>
        <p className="mt-2 text-xs leading-relaxed text-[#75675d]">{buyer.blurb} {buyer.moq}.</p>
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
        <button type="button" onClick={resetFilters} className="text-sm text-[#740707] underline underline-offset-4 cursor-pointer">Clear all filters</button>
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
          <aside className="hidden lg:block lg:sticky lg:top-32" aria-label="Filters">{filters}</aside>

          <div>
            <div className="flex flex-wrap items-center gap-2 pb-5 mb-6 border-b border-[#dedad3]">
              <button
                type="button"
                onClick={() => setFiltersOpen(true)}
                className="lg:hidden inline-flex items-center gap-2 h-11 px-4 rounded-full border border-[#d9d4cc] bg-white text-sm font-semibold text-[#30241e] cursor-pointer"
              >
                <SlidersHorizontal size={16} /> Filters{activeFilters ? ` (${activeFilters})` : ""}
              </button>
              <label className="relative flex-1 min-w-[180px]">
                <span className="sr-only">Search spices</span>
                <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9a8b79]" aria-hidden="true" />
                <input
                  type="search"
                  value={query}
                  onChange={event => setQuery(event.target.value)}
                  placeholder="Search haldi, jeera, elaichi…"
                  className="w-full h-11 pl-10 pr-4 rounded-full border border-[#d9d4cc] bg-white text-sm text-[#30241e] placeholder:text-[#a89a8c] focus:outline-none focus:border-[#740707]"
                />
              </label>
              <label>
                <span className="sr-only">Sort by</span>
                <select
                  value={sort}
                  onChange={event => setSort(event.target.value as Sort)}
                  className="h-11 pl-4 pr-9 rounded-full border border-[#d9d4cc] bg-white text-sm text-[#30241e] focus:outline-none focus:border-[#740707] cursor-pointer"
                >
                  <option value="featured">Featured</option>
                  <option value="name">A to Z</option>
                  <option value="price-asc">Price: low to high</option>
                  <option value="price-desc">Price: high to low</option>
                </select>
              </label>
              <p className="basis-full text-xs text-[#75675d] mt-1">
                {visible.length} {visible.length === 1 ? "spice" : "spices"} · {buyer.name} prices
                {role === "customer" ? ` · free delivery on orders over ${money(SHIPPING.standard.freeOver ?? 0)}` : ` · ${buyer.moq.toLowerCase()}`}
              </p>
            </div>

            {visible.length === 0 ? (
              <div className="py-16 text-center">
                <p className="font-serif text-3xl text-[#1f1a16]">No spices match these filters.</p>
                <button type="button" onClick={resetFilters} className="mt-4 text-sm text-[#740707] underline underline-offset-4 cursor-pointer">Clear filters</button>
              </div>
            ) : (
              <div className="grid grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-6">
                {visible.map(spice => <ProductCard key={spice.id} spiceId={spice.id} packKind={packKind} />)}
              </div>
            )}

            <div className="mt-12 rounded-3xl bg-gradient-to-br from-[#740707] via-[#5b0606] to-[#3a000e] text-white p-7 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div>
                <h2 className="font-serif text-3xl sm:text-4xl leading-tight">Buying by the carton or the sack?</h2>
                <p className="mt-2 text-sm text-white/80 max-w-[520px]">Switch “Buying as” to see carton, bulk and export packs with trade pricing, or send us an enquiry.</p>
              </div>
              <Link href="/contact" className="self-start md:self-auto px-6 py-3 rounded-full bg-white text-[#740707] text-sm font-semibold hover:bg-[#efede9] transition-colors whitespace-nowrap">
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
          <div className="absolute inset-x-0 bottom-0 max-h-[85dvh] overflow-y-auto rounded-t-3xl bg-[#f8f5f0] p-6" data-lenis-prevent>
            <div className="flex items-center justify-between mb-5">
              <p className="font-serif text-2xl text-[#1f1a16]">Filters</p>
              <button type="button" onClick={() => setFiltersOpen(false)} aria-label="Close filters" className="grid place-items-center w-10 h-10 rounded-full border border-[#740707]/15 text-[#740707] cursor-pointer"><X size={18} /></button>
            </div>
            {filters}
            <button type="button" onClick={() => setFiltersOpen(false)} className="mt-6 w-full h-12 rounded-full bg-[#740707] text-white text-sm font-semibold cursor-pointer">
              Show {visible.length} {visible.length === 1 ? "spice" : "spices"}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
