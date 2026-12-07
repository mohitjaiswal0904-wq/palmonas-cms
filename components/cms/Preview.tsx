"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";

import type { CatalogueProduct, CategoryCard, CmsPage, FooterColumn, HeaderItem, Section } from "@/lib/types";
import { categoryCardBasis, categoryCards, categoryVisibility, heroBannerAsset, heroBannerSize, heroBanners, imageGridView, pageIsAvailable, safeCustomCss, sectionAlign, sectionBackground, sectionBackgroundStyle, sectionSpacing, sectionTypeMeta } from "@/lib/types";

const tileTones = [
  "from-[#3d342c] to-[#8d6a3f]",
  "from-[#2c333d] to-[#6d7c8d]",
  "from-[#3d2c32] to-[#8d5d6a]",
  "from-[#2f332c] to-[#6f8d62]",
];

function sectionLabel(type: Section["type"]): string {
  return sectionTypeMeta.find((item) => item.type === type)?.label ?? type;
}

function ProductCard({ name, price }: { name: string; price: string }) {
  return (
    <article className="min-w-[9.5rem] flex-1 overflow-hidden rounded-md border border-black/10 bg-white">
      <div className="aspect-square bg-[radial-gradient(circle_at_30%_20%,#f7f1e8,#e4d3bf_55%,#c7b29a)]" />
      <div className="px-2.5 py-2">
        <p className="truncate text-xs font-medium">{name}</p>
        <p className="text-[11px] text-stone-500">{price}</p>
      </div>
    </article>
  );
}

function NavAnchor({
  label,
  href,
  pageSlug,
  className,
}: {
  label: string;
  href: string;
  pageSlug: string | null;
  className?: string;
}) {
  if (pageSlug) {
    return (
      <Link href={`/admin/pages/${pageSlug}`} className={className}>
        {label}
      </Link>
    );
  }

  return (
    <span className={className} title={href}>
      {label}
    </span>
  );
}

function PreviewHeader({
  header,
  device,
}: {
  header: HeaderItem[];
  device: "desktop" | "mobile";
}) {
  const desktop = device === "desktop";
  return (
    <header className="border-b border-black/10 bg-white text-[#1c1c1c]">
      <div className={`flex items-center gap-3 px-4 ${desktop ? "h-[72px]" : "h-14"}`}>
        <p className={`shrink-0 font-medium tracking-[0.22em] ${desktop ? "text-[15px]" : "text-xs"}`}>PALMONAS</p>
        <label className="relative mx-auto min-w-0 flex-1 max-w-xl">
          <span className="sr-only">Search products</span>
          <input
            readOnly
            placeholder="Search products..."
            className="h-9 w-full rounded-full border border-[#e4e4e4] bg-white pr-9 pl-4 text-xs text-stone-700 outline-none"
          />
          <svg viewBox="0 0 16 16" className="absolute top-1/2 right-3 h-3.5 w-3.5 -translate-y-1/2 text-stone-500" aria-hidden="true">
            <circle cx="7" cy="7" r="4.5" fill="none" stroke="currentColor" strokeWidth="1.2" />
            <path d="M10.5 10.5 13 13" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
          </svg>
        </label>
        <div className={`flex shrink-0 items-center text-stone-700 ${desktop ? "gap-3" : "gap-2"}`}>
          {desktop ? (
            <span className="flex items-center gap-1.5 text-left">
              <svg viewBox="0 0 16 16" className="h-4 w-4" aria-hidden="true">
                <path d="M8 1.5a4.5 4.5 0 0 0-4.5 4.5c0 3.2 4.5 8.5 4.5 8.5s4.5-5.3 4.5-8.5A4.5 4.5 0 0 0 8 1.5Z" fill="none" stroke="currentColor" strokeWidth="1.1" />
                <circle cx="8" cy="6" r="1.3" fill="currentColor" />
              </svg>
              <span className="leading-tight">
                <span className="block text-[10px]">Update Pincode</span>
                <span className="block text-[10px] text-[#1f6feb] underline">Delivering to 221007</span>
              </span>
            </span>
          ) : null}
          <HeaderIcon label="Calendar">
            <rect x="2.5" y="3.5" width="11" height="10" rx="1.2" fill="none" stroke="currentColor" strokeWidth="1.1" />
            <path d="M2.5 6.5h11M5.5 2.5v2M10.5 2.5v2" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
          </HeaderIcon>
          <HeaderIcon label="Wishlist">
            <path d="M8 13s-4.8-2.9-4.8-6.1A2.7 2.7 0 0 1 8 5.2a2.7 2.7 0 0 1 4.8 1.7C12.8 10.1 8 13 8 13Z" fill="none" stroke="currentColor" strokeWidth="1.1" />
          </HeaderIcon>
          <HeaderIcon label="Account">
            <circle cx="8" cy="5.5" r="2.2" fill="none" stroke="currentColor" strokeWidth="1.1" />
            <path d="M3.5 13.2a4.5 4.5 0 0 1 9 0" fill="none" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
          </HeaderIcon>
          <HeaderIcon label="Bag">
            <path d="M4 5.5h8l-.7 7.2H4.7L4 5.5Z" fill="none" stroke="currentColor" strokeWidth="1.1" />
            <path d="M6 5.5a2 2 0 0 1 4 0" fill="none" stroke="currentColor" strokeWidth="1.1" />
            <circle cx="11.5" cy="4.2" r="2.1" fill="#111" />
            <text x="11.5" y="5" textAnchor="middle" fontSize="2.4" fill="white">0</text>
          </HeaderIcon>
        </div>
      </div>
      <nav className={`flex items-center justify-center gap-5 border-t border-transparent px-4 pb-3 text-[12px] ${desktop ? "" : "justify-start overflow-x-auto"}`} aria-label="Preview header">
        {header.map((item) => (
          <div key={item.id} className="group relative shrink-0">
            <span className="inline-flex items-center gap-1">
              <NavAnchor label={item.label} href={item.href} pageSlug={item.pageSlug} className="text-[#222] hover:underline" />
              {item.children.length > 0 ? <span aria-hidden="true" className="text-[9px] text-stone-500">▼</span> : null}
            </span>
            {item.children.length > 0 ? (
              <div className="invisible absolute top-full left-1/2 z-20 -translate-x-1/2 pt-3 group-hover:visible">
                <div className="w-44 rounded-lg border border-black/10 bg-white p-2 shadow-lg">
                  {item.children.map((child) => (
                    <NavAnchor key={child.id} label={child.label} href={child.href} pageSlug={child.pageSlug} className="block rounded-md px-2 py-1.5 text-sm hover:bg-stone-100" />
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        ))}
      </nav>
    </header>
  );
}

function HeaderIcon({ label, children }: { label: string; children: ReactNode }) {
  return (
    <span className="grid h-8 w-8 place-items-center" title={label} aria-label={label}>
      <svg viewBox="0 0 16 16" className="h-4 w-4" aria-hidden="true">
        {children}
      </svg>
    </span>
  );
}

function PreviewFooter({ footer, device }: { footer: FooterColumn[]; device: "desktop" | "mobile" }) {
  return (
    <footer className="bg-sidebar px-5 py-8 text-stone-200">
      <div className={`grid gap-6 ${device === "desktop" ? "grid-cols-3" : "grid-cols-1"}`}>
        {footer.map((column) => (
          <div key={column.id}>
            <p className="text-xs tracking-[0.16em] text-stone-400 uppercase">{column.heading}</p>
            <ul className="mt-3 space-y-2 text-sm">
              {column.links.map((link) => (
                <li key={link.id}>
                  <NavAnchor
                    label={link.label}
                    href={link.href}
                    pageSlug={link.pageSlug}
                    className="hover:text-white"
                  />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </footer>
  );
}

function HeroCarousel({
  section,
  device,
  painted = false,
}: {
  section: Section;
  device: "desktop" | "mobile";
  painted?: boolean;
}) {
  const banners = heroBanners(section);
  const [index, setIndex] = useState(0);
  const activeIndex = banners.length === 0 ? 0 : index % banners.length;
  const banner = banners[activeIndex];
  const frame = heroBannerSize(section.bannerSize)[device];
  const assetUrl = banner ? heroBannerAsset(banner, device) : "";

  if (!banner) return null;

  function show(next: number) {
    const count = banners.length;
    setIndex((next + count) % count);
  }

  return (
    <div>
      <div
        className={`relative text-[#f6f1ea] ${painted ? "" : "bg-[#2a2420]"}`}
        style={{ aspectRatio: `${frame.width} / ${frame.height}` }}
      >
        {assetUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={assetUrl} alt={banner.name} className="h-full w-full object-cover" />
        ) : painted ? null : (
          <div className="h-full w-full bg-[linear-gradient(135deg,#4a3d34,#8d6a3f)]" />
        )}
        {banner.name ? (
          <p className="absolute bottom-4 left-4 text-sm font-medium">{banner.name}</p>
        ) : null}
        {banners.length > 1 ? (
          <>
            <button
              type="button"
              aria-label="Previous banner"
              onClick={(event) => {
                event.stopPropagation();
                show(activeIndex - 1);
              }}
              className="absolute top-1/2 left-2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full bg-black/40 text-sm"
            >
              ‹
            </button>
            <button
              type="button"
              aria-label="Next banner"
              onClick={(event) => {
                event.stopPropagation();
                show(activeIndex + 1);
              }}
              className="absolute top-1/2 right-2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full bg-black/40 text-sm"
            >
              ›
            </button>
          </>
        ) : null}
      </div>
      {banners.length > 1 ? (
        <div className="flex justify-center gap-1.5 py-3" role="tablist" aria-label="Hero banners">
          {banners.map((item, itemIndex) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-label={item.name || `Banner ${itemIndex + 1}`}
              aria-selected={itemIndex === activeIndex}
              onClick={(event) => {
                event.stopPropagation();
                show(itemIndex);
              }}
              className={`h-1.5 rounded-full ${itemIndex === activeIndex ? "w-4 bg-[#2a2420]" : "w-1.5 bg-[#2a2420]/35"}`}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}

function CategoryCardFace({ card, index }: { card: CategoryCard; index: number }) {
  const tone = tileTones[index % tileTones.length];
  return (
    <div
      className={`relative flex h-24 items-end overflow-hidden rounded-lg p-3 text-sm text-white ${
        card.imageUrl ? "bg-[#3d342c]" : `bg-gradient-to-br ${tone}`
      }`}
    >
      {card.imageUrl ? <img src={card.imageUrl} alt="" className="absolute inset-0 h-full w-full object-cover" /> : null}
      <span className="relative">{card.name || `Card ${index + 1}`}</span>
    </div>
  );
}

function CategoryCardSlide({ card, index, basis }: { card: CategoryCard; index: number; basis: string }) {
  return (
    <div data-card className="shrink-0" style={{ width: basis }}>
      <CategoryCardFace card={card} index={index} />
    </div>
  );
}

function GridCards({
  cards,
  visibility,
  basis,
}: {
  cards: CategoryCard[];
  visibility: number;
  basis: string;
}) {
  const fullCount = Math.max(1, Math.floor(visibility));
  const firstCount = Math.max(fullCount, Math.ceil(visibility - 1e-6));
  const opening = cards.slice(0, firstCount);
  const rest = cards.slice(fullCount);
  const restBasis = categoryCardBasis(fullCount);

  return (
    <div className="mt-4 space-y-3">
      <div data-card-row data-visibility={visibility} className="flex gap-3 overflow-hidden">
        {opening.map((card, index) => (
          <CategoryCardSlide key={card.id} card={card} index={index} basis={basis} />
        ))}
      </div>
      {rest.length > 0 ? (
        <div className="flex flex-wrap gap-3">
          {rest.map((card) => (
            <CategoryCardSlide key={`${card.id}-rest`} card={card} index={cards.indexOf(card)} basis={restBasis} />
          ))}
        </div>
      ) : null}
    </div>
  );
}

function CategoryTiles({ section }: { section: Section }) {
  const cards = categoryCards(section);
  const layout = section.cardLayout ?? "grid";
  const visibility = categoryVisibility(section.cardVisibility);
  const basis = categoryCardBasis(visibility);
  const scroller = useRef<HTMLDivElement>(null);
  const canSlide = cards.length > visibility;

  useEffect(() => {
    if (scroller.current) scroller.current.scrollLeft = 0;
  }, [visibility, cards.length, layout]);

  function slide(direction: number) {
    const node = scroller.current;
    if (!node) return;
    const card = node.querySelector<HTMLElement>("[data-card]");
    if (!card) return;
    const styles = getComputedStyle(node);
    const gap = Number.parseFloat(styles.columnGap || styles.gap) || 0;
    node.scrollBy({ left: direction * (card.offsetWidth + gap) });
  }

  return (
    <div className="px-6 py-8">
      <p className="font-serif text-2xl">{section.title}</p>
      {layout === "carousel" ? (
        <div className="relative mt-4">
          <div ref={scroller} data-card-row data-visibility={visibility} className="flex gap-3 overflow-hidden">
            {cards.map((card, index) => (
              <CategoryCardSlide key={card.id} card={card} index={index} basis={basis} />
            ))}
          </div>
          {canSlide ? (
            <>
              <button
                type="button"
                aria-label="Previous cards"
                onClick={(event) => {
                  event.stopPropagation();
                  slide(-1);
                }}
                className="absolute top-1/2 left-2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full bg-black/40 text-sm text-white"
              >
                ‹
              </button>
              <button
                type="button"
                aria-label="Next cards"
                onClick={(event) => {
                  event.stopPropagation();
                  slide(1);
                }}
                className="absolute top-1/2 right-2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full bg-black/40 text-sm text-white"
              >
                ›
              </button>
            </>
          ) : null}
        </div>
      ) : (
        <GridCards cards={cards} visibility={visibility} basis={basis} />
      )}
    </div>
  );
}

function SpacingBlock({ space, guide }: { space: number; guide: boolean }) {
  const [showMark, setShowMark] = useState(space < 0);

  useEffect(() => {
    if (!guide || space >= 0) return;
    setShowMark(true);
    const timer = window.setTimeout(() => setShowMark(false), 3500);
    return () => window.clearTimeout(timer);
  }, [guide, space]);

  const showGuide = guide && (space >= 0 || showMark);

  return (
    <div className="relative z-10" style={{ height: Math.max(space, 0), marginBottom: Math.min(space, 0) }}>
      {showGuide ? (
        <span
          className={`absolute inset-x-0 grid place-items-center text-[10px] tracking-[0.14em] uppercase ${
            space < 0
              ? "top-0 h-7 -translate-y-1/2 bg-[#f6e8e4] text-[#8f3d3d]"
              : "inset-y-0 bg-black/[0.03] text-stone-400"
          }`}
        >
          {space}px
        </span>
      ) : null}
    </div>
  );
}

function sectionPaint(section: Section) {
  const style = sectionBackgroundStyle(sectionBackground(section));
  return Object.keys(style).length > 0 ? style : undefined;
}

function SectionBlock({
  section,
  device,
  guide = false,
  catalogue,
}: {
  section: Section;
  device: "desktop" | "mobile";
  guide?: boolean;
  catalogue: CatalogueProduct[];
}) {
  const paint = sectionPaint(section);
  function frame(node: ReactNode) {
    return paint ? <div style={paint}>{node}</div> : node;
  }

  if (section.type === "spacing") {
    return frame(<SpacingBlock space={sectionSpacing(section)} guide={guide} />);
  }

  if (section.type === "hero") {
    return frame(<HeroCarousel section={section} device={device} painted={Boolean(paint)} />);
  }

  if (section.type === "banner") {
    const bannerFrame = heroBannerSize(section.bannerSize)[device];
    const uploaded = (device === "mobile" ? section.bannerMobileUrl?.trim() || section.bannerDesktopUrl : section.bannerDesktopUrl)?.trim();
    return frame(
      <div
        className={`relative overflow-hidden text-white ${uploaded || paint ? "" : "bg-[#8d6a3f]"}`}
        style={{ aspectRatio: `${bannerFrame.width} / ${bannerFrame.height}` }}
      >
        {uploaded ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={uploaded} alt="" className="absolute inset-0 h-full w-full object-cover" />
        ) : null}
        {section.title ? <p className="absolute bottom-4 left-4 font-serif text-2xl">{section.title}</p> : null}
      </div>,
    );
  }

  if (section.type === "rich_text") {
    const align = sectionAlign(section);
    return frame(
      <div className={`px-6 py-8 ${align === "center" ? "text-center" : align === "right" ? "text-right" : "text-left"}`}>
        <p className="font-serif text-2xl">{section.title}</p>
        {section.body ? (
          <p
            className={`mt-3 max-w-xl text-sm leading-6 text-stone-600 ${
              align === "center" ? "mx-auto" : align === "right" ? "ml-auto" : ""
            }`}
          >
            {section.body}
          </p>
        ) : null}
      </div>,
    );
  }

  if (section.type === "category_tiles") {
    return frame(<CategoryTiles section={section} />);
  }

  if (section.type === "image_grid") {
    const images = section.cards ?? [];
    return frame(
      <div className="px-6 py-8">
        <p className="font-serif text-2xl">{section.title}</p>
        <div
          className="mt-4 grid gap-3"
          style={{ gridTemplateColumns: `repeat(${imageGridView(section.view)}, minmax(0, 1fr))` }}
        >
          {images.map((card, index) => (
            <div key={card.id} className="aspect-square overflow-hidden rounded-lg bg-[#efe7dc]">
              {card.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={card.imageUrl} alt="" className="h-full w-full object-cover" />
              ) : (
                <div className={`h-full w-full bg-gradient-to-br ${tileTones[index % tileTones.length]}`} />
              )}
            </div>
          ))}
        </div>
      </div>,
    );
  }

  if (section.type === "card_grid") {
    const cards = (section.subtitle || "For her, For him, Wedding").split(",").map((item) => item.trim()).filter(Boolean);
    return frame(
      <div className="px-6 py-8">
        <p className="font-serif text-2xl">{section.title}</p>
        <div className="mt-4 grid grid-cols-3 gap-3">
          {cards.slice(0, 3).map((card) => (
            <div key={card} className="rounded-lg border border-black/10 bg-white p-3">
              <div className="mb-3 h-16 rounded bg-[#efe7dc]" />
              <p className="text-sm">{card}</p>
            </div>
          ))}
        </div>
      </div>,
    );
  }

  if (section.type === "product_tabs") {
    return frame(
      <div className="px-6 py-8">
        <p className="font-serif text-2xl">{section.title}</p>
        <div className="mt-4 flex gap-2">
          {section.tabs.map((tab, index) => (
            <span
              key={tab}
              className={`rounded-full px-3 py-1 text-xs ${index === 0 ? "bg-[#2a2420] text-white" : "bg-white text-stone-600"}`}
            >
              {tab}
            </span>
          ))}
        </div>
        <div className="mt-4 flex gap-3 overflow-hidden">
          {catalogue.slice(0, 3).map((product) => (
            <ProductCard key={product.name} {...product} />
          ))}
        </div>
      </div>,
    );
  }

  const row = section.type === "product_carousel";
  const viewAll = section.ctaLabel.trim() || "View all";
  return frame(
    <div className="px-6 py-8">
      <div className="flex items-baseline justify-between gap-3">
        <p className="font-serif text-2xl">{section.title}</p>
        <span className="shrink-0 text-sm text-brass">{viewAll}</span>
      </div>
      <div className={`mt-4 flex gap-3 ${row ? "overflow-hidden" : "flex-wrap"}`}>
        {catalogue.map((product) => (
          <ProductCard key={product.name} {...product} />
        ))}
      </div>
    </div>
  );
}

interface StorefrontPreviewProps {
  page: CmsPage;
  header: HeaderItem[];
  footer: FooterColumn[];
  announcement: string;
  announcementText?: string;
  announcementBar?: string;
  announcementFont?: "sans" | "serif" | "wide";
  device: "desktop" | "mobile";
  selectedId: string | null;
  onSelect: (id: string) => void;
  selectable?: boolean;
  catalogue: CatalogueProduct[];
}

export function StorefrontPreview({
  page,
  header,
  footer,
  announcement,
  announcementText = "#ffffff",
  announcementBar = "#000000",
  announcementFont = "sans",
  device,
  selectedId,
  onSelect,
  selectable = true,
  catalogue,
}: StorefrontPreviewProps) {
  const visible = page.sections.filter((section) => !section.hidden);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex items-center justify-between px-1 pb-3">
        <p className="text-[11px] tracking-[0.16em] text-muted uppercase">Page preview</p>
        <p className="text-xs text-muted">{device === "desktop" ? "Desktop" : "Mobile"}</p>
      </div>
      <div className="min-h-0 flex-1 overflow-auto rounded-2xl border border-line bg-[#e7e1d8] p-4">
        <div
          className={`mx-auto overflow-hidden rounded-xl border border-black/10 bg-[#f7f4ef] shadow-sm ${
            device === "mobile" ? "w-[390px]" : "w-full max-w-5xl"
          }`}
        >
          {pageIsAvailable(page) && safeCustomCss(page.customCss ?? "") ? (
            <style>{safeCustomCss(page.customCss ?? "")}</style>
          ) : null}
          {page.saleStart || page.saleEnd ? (
            <p className="bg-[#c6a15b] px-4 py-2 text-center text-[11px] tracking-wide text-[#2a2420]">
              {`Sale ${page.saleStart ? `from ${new Date(page.saleStart).toLocaleString()}` : ""}${page.saleStart && page.saleEnd ? " " : ""}${page.saleEnd ? `until ${new Date(page.saleEnd).toLocaleString()}` : ""}`}
            </p>
          ) : null}
          {announcement ? (
            <p
              className={`px-4 py-2 text-center text-[11px] ${announcementFont === "serif" ? "font-serif" : ""} ${announcementFont === "wide" ? "tracking-[0.18em] uppercase" : ""}`}
              style={{ color: announcementText, backgroundColor: announcementBar }}
            >
              {announcement}
            </p>
          ) : null}
          <PreviewHeader header={header} device={device} />
          <main>
            {visible.length === 0 ? (
              <p className="px-6 py-16 text-center text-sm text-stone-500">
                Every section on this page is hidden.
              </p>
            ) : (
              visible.map((section) => (
                <div
                  key={section.id}
                  role={selectable ? "button" : undefined}
                  tabIndex={selectable ? 0 : undefined}
                  onClick={selectable ? () => onSelect(section.id) : undefined}
                  onKeyDown={
                    selectable
                      ? (event) => {
                          if (event.key === "Enter" || event.key === " ") {
                            event.preventDefault();
                            onSelect(section.id);
                          }
                        }
                      : undefined
                  }
                  className={`block w-full text-left ${
                    selectable && selectedId === section.id ? "ring-2 ring-brass ring-inset" : ""
                  } ${selectable ? "hover:bg-black/[0.02]" : ""}`}
                >
                  <span className="sr-only">{sectionLabel(section.type)}</span>
                  <SectionBlock section={section} device={device} guide={selectable} catalogue={catalogue} />
                </div>
              ))
            )}
          </main>
          <PreviewFooter footer={footer} device={device} />
        </div>
      </div>
    </div>
  );
}
