"use client";

import { Fragment, useCallback, useEffect, useId, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties, type KeyboardEvent as ReactKeyboardEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, CornerDownLeft, Search, X } from "lucide-react";
import { useCart } from "../cart/CartProvider";
import { ROLES, fromPrice } from "@/data/shop";
import { CATEGORY_ORDER, SPICE_CATEGORIES, categoryHref, spiceImg, type Spice } from "@/data/spices";
import { SUGGESTIONS, normalise, searchCategories, searchSpices } from "./searchIndex";
import styles from "./SearchCommand.module.css";

/** Category names read in sentence case ("Ground spices"). */
const sentenceCase = (text: string) => text.charAt(0) + text.slice(1).toLowerCase();

type Option =
  | { kind: "category"; key: string; href: string; name: string; count: number }
  | { kind: "spice"; key: string; href: string; spice: Spice }
  | { kind: "all"; key: string; href: string };

const noop = () => () => {};
const isMacPlatform = () => /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
const DESKTOP = "(min-width: 1280px)";

function useSearch(query: string) {
  return useMemo<Option[]>(() => {
    const q = query.trim();
    if (!q) return [];
    const categories = searchCategories(q).map(c => ({ kind: "category" as const, key: `c-${c.key}`, href: c.href, name: c.name, count: c.count }));
    const spices = searchSpices(q, 7).map(({ spice }) => ({ kind: "spice" as const, key: spice.id, href: `/shop/${spice.slug}`, spice }));
    return [...categories, ...spices, { kind: "all" as const, key: "all", href: `/shop?q=${encodeURIComponent(q)}` }];
  }, [query]);
}

const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Bolds the part of `text` that the first matching query word starts. */
function Highlight({ text, query }: { text: string; query: string }) {
  const lower = text.toLowerCase();
  for (const token of normalise(query).split(" ")) {
    if (!token) continue;
    let at = lower.startsWith(token) ? 0 : -1;
    if (at === -1) {
      const match = new RegExp(`[\\s(–-]${escapeRegExp(token)}`).exec(lower);
      if (match) at = match.index + 1;
    }
    if (at !== -1) {
      return <>{text.slice(0, at)}<mark className={styles.mark}>{text.slice(at, at + token.length)}</mark>{text.slice(at + token.length)}</>;
    }
  }
  return <>{text}</>;
}

function Results({
  query,
  options,
  active,
  idPrefix,
  setActive,
  onPick,
  onSuggest,
}: {
  query: string;
  options: Option[];
  active: number;
  idPrefix: string;
  setActive: (index: number) => void;
  onPick: (option: Option) => void;
  onSuggest: (text: string) => void;
}) {
  const { role, money } = useCart();
  const quote = ROLES[role].quote;
  const q = query.trim();

  if (!q) {
    return (
      <div className={styles.empty}>
        <p className={styles.groupLabel}>Try</p>
        <div className={styles.chips}>
          {SUGGESTIONS.map(text => (
            <button key={text} type="button" className={styles.chip} onClick={() => onSuggest(text)}>{text}</button>
          ))}
        </div>
        <p className={`${styles.groupLabel} ${styles.groupGap}`}>Browse</p>
        <div className={styles.browse}>
          {CATEGORY_ORDER.map(key => (
            <Link key={key} href={categoryHref(key)} className={styles.browseLink} onClick={() => onPick({ kind: "category", key, href: categoryHref(key), name: "", count: 0 })}>
              {sentenceCase(SPICE_CATEGORIES[key].navName)}
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
          ))}
        </div>
      </div>
    );
  }

  const spiceCount = options.filter(option => option.kind === "spice").length;

  return (
    <div>
      <ul role="listbox" id={`${idPrefix}-list`} aria-label="Search results" className={styles.list}>
        {options.map((option, index) => {
          const selected = index === active;
          const common = {
            id: `${idPrefix}-opt-${index}`,
            role: "option" as const,
            "aria-selected": selected,
            "data-active": selected,
            onMouseMove: () => { if (!selected) setActive(index); },
            onClick: (event: React.MouseEvent) => { event.preventDefault(); onPick(option); },
          };
          const previous = options[index - 1];
          const heading =
            option.kind === "category" && previous?.kind !== "category" ? "Categories" :
            option.kind === "spice" && previous?.kind !== "spice" ? "Spices" : null;

          return (
            <Fragment key={option.key}>
              {heading && <li role="presentation" className={styles.groupLabel}>{heading}</li>}
              {option.kind === "category" && (
                <li {...common} className={styles.row}>
                  <a href={option.href} tabIndex={-1} className={styles.rowLink}>
                    <span className={styles.catIcon} aria-hidden="true"><Search size={15} /></span>
                    <span className={styles.rowText}>
                      <b><Highlight text={option.name} query={q} /></b>
                      <small>{option.count} spices</small>
                    </span>
                    <ArrowRight size={16} className={styles.rowArrow} aria-hidden="true" />
                  </a>
                </li>
              )}
              {option.kind === "spice" && (
                <li {...common} className={styles.row}>
                  <a href={option.href} tabIndex={-1} className={styles.rowLink}>
                    <span className={styles.thumb} style={{ "--tint": option.spice.colors[0] } as CSSProperties} aria-hidden="true">
                      <Image src={spiceImg.jar(option.spice.id)} alt="" width={36} height={60} unoptimized className={styles.thumbImg} />
                    </span>
                    <span className={styles.rowText}>
                      <b><Highlight text={option.spice.name} query={q} /></b>
                      <small>
                        <span lang="hi">{option.spice.hi}</span> · {option.spice.line} · {option.spice.type}
                      </small>
                    </span>
                    <span className={styles.price}>
                      <small>{quote ? "Indicative from" : "From"}</small>
                      <b>{money(fromPrice(option.spice, role))}</b>
                    </span>
                  </a>
                </li>
              )}
              {option.kind === "all" && (
                <li {...common} className={`${styles.row} ${styles.allRow}`}>
                  <a href={option.href} tabIndex={-1} className={styles.rowLink}>
                    <span className={styles.rowText}>
                      <b>{spiceCount ? `See all results for “${q}”` : `Browse all spices`}</b>
                    </span>
                    <ArrowRight size={16} className={styles.rowArrow} aria-hidden="true" />
                  </a>
                </li>
              )}
            </Fragment>
          );
        })}
      </ul>
      {spiceCount === 0 && (
        <div className={styles.noResults}>
          <p>No spices match “{q}”. Try a Hindi name or a simpler word:</p>
          <div className={styles.chips}>
            {SUGGESTIONS.slice(0, 5).map(text => (
              <button key={text} type="button" className={styles.chip} onClick={() => onSuggest(text)}>{text}</button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Instant product search for the navigation bar.
 * Desktop (≥1280px): a compact field that widens on focus with a results panel.
 * Smaller screens: an icon that opens a full-screen search sheet.
 * Ctrl/⌘ K (or "/") opens it from anywhere.
 */
export default function SearchCommand() {
  const router = useRouter();
  const baseId = useId().replace(/:/g, "");
  const isMac = useSyncExternalStore(noop, isMacPlatform, () => false);

  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [fieldOpen, setFieldOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);

  const fieldRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const sheetRef = useRef<HTMLDialogElement>(null);
  const sheetInputRef = useRef<HTMLInputElement>(null);

  const options = useSearch(query);
  const activeIndex = Math.min(active, Math.max(0, options.length - 1));

  const updateQuery = (value: string) => {
    setQuery(value);
    setActive(0);
  };

  const close = useCallback(() => {
    setFieldOpen(false);
    setSheetOpen(false);
    inputRef.current?.blur();
  }, []);

  const pick = useCallback((option: Option) => {
    close();
    setQuery("");
    setActive(0);
    router.push(option.href);
  }, [close, router]);

  // Ctrl/⌘ K or "/" from anywhere on the page.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing = !!target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));
      const shortcut = (event.key === "k" || event.key === "K") && (event.metaKey || event.ctrlKey);
      if (!shortcut && !(event.key === "/" && !typing)) return;
      event.preventDefault();
      if (window.matchMedia(DESKTOP).matches) {
        inputRef.current?.focus();
        inputRef.current?.select();
        setFieldOpen(true);
      } else {
        setSheetOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Desktop panel closes on an outside press.
  useEffect(() => {
    if (!fieldOpen) return;
    const onDown = (event: PointerEvent) => {
      if (fieldRef.current && !fieldRef.current.contains(event.target as Node)) setFieldOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [fieldOpen]);

  // Mobile sheet: a native modal dialog keeps focus inside and restores it on close.
  useEffect(() => {
    const dialog = sheetRef.current;
    if (!dialog) return;
    if (!sheetOpen) {
      if (dialog.open) dialog.close();
      return;
    }
    const previous = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = "hidden";
    requestAnimationFrame(() => sheetInputRef.current?.focus());
    return () => {
      document.body.style.overflow = previous;
      if (dialog.open) dialog.close();
    };
  }, [sheetOpen]);

  const onInputKey = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      if (!options.length) return;
      event.preventDefault();
      const step = event.key === "ArrowDown" ? 1 : -1;
      setActive((activeIndex + step + options.length) % options.length);
    } else if (event.key === "Enter") {
      event.preventDefault();
      const option = options[activeIndex];
      if (option) pick(option);
      else if (query.trim() === "") pick({ kind: "all", key: "all", href: "/shop" });
    } else if (event.key === "Escape") {
      event.preventDefault();
      if (query) updateQuery("");
      else close();
    }
  };

  const shortcutLabel = isMac ? "⌘K" : "Ctrl K";
  const fieldId = `${baseId}-field`;
  const sheetId = `${baseId}-sheet`;
  const panelVisible = fieldOpen;

  const comboProps = (prefix: string) => ({
    role: "combobox" as const,
    "aria-expanded": prefix === fieldId ? panelVisible : sheetOpen,
    "aria-controls": `${prefix}-list`,
    "aria-autocomplete": "list" as const,
    "aria-activedescendant": options.length ? `${prefix}-opt-${activeIndex}` : undefined,
    autoComplete: "off",
    autoCorrect: "off",
    spellCheck: false,
    enterKeyHint: "search" as const,
    value: query,
    onChange: (event: React.ChangeEvent<HTMLInputElement>) => updateQuery(event.target.value),
    onKeyDown: onInputKey,
  });

  return (
    <>
      {/* Desktop: compact field that widens over the links while in use */}
      <div ref={fieldRef} className={`${styles.fieldSlot} hidden xl:block`} data-open={panelVisible}>
        <div className={styles.field}>
          <Search size={17} strokeWidth={1.9} className={styles.fieldIcon} aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            placeholder="Search spices"
            aria-label="Search spices"
            className={styles.input}
            onFocus={() => setFieldOpen(true)}
            {...comboProps(fieldId)}
          />
          {query ? (
            <button type="button" className={styles.clear} aria-label="Clear search" onClick={() => { updateQuery(""); inputRef.current?.focus(); }}>
              <X size={15} />
            </button>
          ) : (
            <kbd className={styles.kbd} aria-hidden="true">{shortcutLabel}</kbd>
          )}
        </div>
        <div className={styles.panel} hidden={!panelVisible} onMouseDown={event => event.preventDefault()}>
          <Results query={query} options={options} active={activeIndex} idPrefix={fieldId} setActive={setActive} onPick={pick} onSuggest={text => { updateQuery(text); inputRef.current?.focus(); }} />
          <p className={styles.hints} aria-hidden="true">
            <span><kbd>↑</kbd><kbd>↓</kbd> to move</span>
            <span><kbd><CornerDownLeft size={11} /></kbd> to open</span>
            <span><kbd>Esc</kbd> to close</span>
          </p>
        </div>
      </div>

      {/* Phones and tablets: icon that opens a full-screen sheet */}
      <button
        type="button"
        onClick={() => setSheetOpen(true)}
        aria-label="Search spices"
        aria-haspopup="dialog"
        aria-controls={sheetId}
        className="xl:hidden grid place-items-center w-10 h-10 sm:w-11 sm:h-11 rounded-full text-[#fdfcfa] hover:bg-white/10 transition-colors cursor-pointer"
      >
        <Search size={21} strokeWidth={1.7} />
      </button>

      <dialog
        ref={sheetRef}
        id={sheetId}
        aria-label="Search spices"
        className={styles.sheet}
        onCancel={event => { event.preventDefault(); setSheetOpen(false); }}
        onClose={() => setSheetOpen(false)}
      >
        <div className={styles.sheetBar}>
          <button type="button" className={styles.sheetBack} aria-label="Close search" onClick={() => setSheetOpen(false)}>
            <ArrowLeft size={20} />
          </button>
          <div className={styles.sheetField}>
            <Search size={17} strokeWidth={1.9} className={styles.fieldIcon} aria-hidden="true" />
            <input
              ref={sheetInputRef}
              type="search"
              placeholder="Search spices, e.g. jeera"
              aria-label="Search spices"
              className={styles.input}
              {...comboProps(sheetId)}
            />
            {query && (
              <button type="button" className={styles.clear} aria-label="Clear search" onClick={() => { updateQuery(""); sheetInputRef.current?.focus(); }}>
                <X size={15} />
              </button>
            )}
          </div>
        </div>
        <div className={styles.sheetBody} data-lenis-prevent>
          <Results query={query} options={options} active={activeIndex} idPrefix={sheetId} setActive={setActive} onPick={pick} onSuggest={text => { updateQuery(text); sheetInputRef.current?.focus(); }} />
        </div>
      </dialog>
    </>
  );
}
