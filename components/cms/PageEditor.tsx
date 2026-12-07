"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { AssetPicker } from "@/components/cms/AssetPicker";
import { PageLifecycle } from "@/components/cms/PageLifecycle";
import { Field, inputClass, TextButton } from "@/components/cms/Field";
import { StorefrontPreview } from "@/components/cms/Preview";
import { GripIcon, SortableList, SortableRow } from "@/components/cms/Sortable";
import { useCms } from "@/lib/store";
import {
  categoryCardLimit,
  categoryCards,
  categoryVisibility,
  categoryVisibilityOptions,
  heroBannerLimit,
  heroBannerSize,
  heroBannerSizes,
  heroBanners,
  resizeCategoryCards,
  imageGridView,
  imageGridViewLimit,
  resizeImageCards,
  pagePlatform,
  pageStudioStatus,
  resizeHeroBanners,
  sectionAlign,
  sectionBackground,
  sectionBackgroundStyle,
  sectionFeatureLabel,
  sectionGivenName,
  sectionSpacing,
  sectionTypeMeta,
  spacingLimit,
  type BackgroundFill,
  type CardLayout,
  type CategoryCard,
  type HeroBanner,
  type HeroBannerSizeId,
  type MediaAsset,
  type SectionBackground,
  type SectionType,
  type TextAlign,
} from "@/lib/types";

type AssetTarget =
  | { kind: "hero-desktop" | "hero-mobile"; sectionId: string; bannerId: string }
  | { kind: "card-image"; sectionId: string; cardId: string }
  | { kind: "section-background"; sectionId: string }
  | { kind: "banner-desktop" | "banner-mobile"; sectionId: string };

function assetTargetLabel(target: AssetTarget | null): string | null {
  if (!target) return null;
  if (target.kind === "hero-desktop") return "desktop asset";
  if (target.kind === "hero-mobile") return "phone asset";
  if (target.kind === "section-background") return "background image";
  if (target.kind === "banner-desktop") return "desktop banner";
  if (target.kind === "banner-mobile") return "phone banner";
  return "image";
}

export function PageEditor({ slug }: { slug: string }) {
  const cms = useCms();
  const router = useRouter();
  const page = cms.pages.find((item) => item.slug === slug);
  const [selectedId, setSelectedId] = useState<string | null>(page?.sections[0]?.id ?? null);
  const [adding, setAdding] = useState(false);
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const [shareLink, setShareLink] = useState<string | null>(null);
  const [shareCopied, setShareCopied] = useState(false);
  const [assetsOpen, setAssetsOpen] = useState(false);
  const [pane, setPane] = useState<"content" | "publishing">("content");
  const [assetTarget, setAssetTarget] = useState<AssetTarget | null>(null);

  if (!page) {
    return (
      <div className="px-8 py-16">
        <p className="text-sm text-muted">This page is not in the studio.</p>
        <Link href="/admin" className="mt-4 inline-block text-sm text-brass">
          Back to pages
        </Link>
      </div>
    );
  }

  const selected = page.sections.find((section) => section.id === selectedId) ?? null;
  const canPublish = cms.allowed("publish.publish");
  const canEdit = cms.allowed("pages.edit");
  const canDelete = cms.allowed("pages.delete");
  const pageSlug = page.slug;
  const shareSurface = pagePlatform(page) === "app" ? "?surface=app" : "";

  async function sharePreview() {
    const surface = shareSurface;
    const url = `${window.location.origin}/preview/${pageSlug}${surface}`;
    let copied = false;
    try {
      await navigator.clipboard.writeText(url);
      copied = true;
    } catch {
      copied = false;
    }
    setShareLink(url);
    setShareCopied(copied);
  }

  function addSection(type: SectionType) {
    const id = cms.addSection(page!.slug, type);
    setSelectedId(id);
    setAdding(false);
  }

  function useAsset(asset: MediaAsset) {
    if (!page || !asset.url || !assetTarget) {
      setAssetsOpen(false);
      return;
    }
    const section = page.sections.find((item) => item.id === assetTarget.sectionId);
    if (!section) {
      setAssetsOpen(false);
      return;
    }
    if (assetTarget.kind === "banner-desktop" || assetTarget.kind === "banner-mobile") {
      cms.updateSection(page.slug, section.id, {
        [assetTarget.kind === "banner-desktop" ? "bannerDesktopUrl" : "bannerMobileUrl"]: asset.url,
      });
    } else if (assetTarget.kind === "section-background") {
      cms.updateSection(page.slug, section.id, {
        background: { ...sectionBackground(section), fill: "image", imageUrl: asset.url },
      });
    } else if (assetTarget.kind === "card-image") {
      const cards = categoryCards(section).map((card) =>
        card.id === assetTarget.cardId ? { ...card, imageUrl: asset.url } : card,
      );
      cms.updateSection(page.slug, section.id, { cards });
    } else if (assetTarget.kind === "hero-desktop" || assetTarget.kind === "hero-mobile") {
      const banners = heroBanners(section).map((banner) => {
        if (banner.id !== assetTarget.bannerId) return banner;
        if (assetTarget.kind === "hero-desktop") return { ...banner, desktopUrl: asset.url, cdnUrl: asset.url };
        return { ...banner, mobileUrl: asset.url };
      });
      cms.updateSection(page.slug, section.id, { banners });
    }
    setAssetsOpen(false);
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <header className="flex flex-wrap items-center gap-3 border-b border-line bg-card px-6 py-4">
        <Link href="/admin" className="text-sm text-muted hover:text-ink">
          Pages
        </Link>
        <span className="text-stone-300">/</span>
        <h1 className="font-serif text-2xl">{page.title}</h1>
        <span
          className={`rounded-full px-2.5 py-1 text-[11px] tracking-wide uppercase ${
            pageStudioStatus(page).label === "Published" || pageStudioStatus(page).label === "Scheduled"
              ? "bg-[#e5f0e8] text-[#2f6b4f]"
              : pageStudioStatus(page).label === "Force off" || pageStudioStatus(page).label === "Outside schedule"
                ? "bg-stone-100 text-stone-500"
                : "bg-[#f3ead8] text-[#8d6a3f]"
          }`}
        >
          {pageStudioStatus(page).label}
        </span>
        <p className="text-xs text-muted">{pageStudioStatus(page).detail}</p>
        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => setAssetsOpen(true)}
            className="rounded-full border border-line px-4 py-2 text-sm"
          >
            Assets
          </button>
          {page.status === "published" ? (
            <button
              type="button"
              disabled={!canPublish}
              onClick={() => cms.setPageStatus(page.slug, "draft")}
              className="rounded-full border border-line px-4 py-2 text-sm disabled:opacity-40"
            >
              Mark as draft
            </button>
          ) : null}
          <button
            type="button"
            disabled={!canPublish}
            onClick={() => cms.setPageStatus(page.slug, "published")}
            className="rounded-full bg-ink px-4 py-2 text-sm text-white disabled:opacity-40"
          >
            Publish page
          </button>
          <div className="relative">
            <button
              type="button"
              onClick={() => void sharePreview()}
              className="rounded-full border border-line px-4 py-2 text-sm"
            >
              Open preview
            </button>
            {shareLink ? (
              <div className="absolute top-full right-0 z-10 mt-2 w-80 rounded-xl border border-line bg-card p-3 shadow-sm">
                <p className="text-sm">{shareCopied ? "Preview link copied." : "Preview link"}</p>
                <a href={shareLink} target="_blank" rel="noreferrer" className="mt-1 block truncate text-xs text-brass">
                  {shareLink}
                </a>
              </div>
            ) : null}
          </div>
          {page.builtIn || !canDelete ? null : (
            <button
              type="button"
              onClick={() => {
                if (!window.confirm(`Delete ${page.title}? This removes it from this browser.`)) return;
                cms.removePage(page.slug);
                router.push("/admin");
              }}
              className="rounded-full border border-line px-3 py-2 text-sm text-[#8f3d3d]"
            >
              Delete page
            </button>
          )}
        </div>
      </header>
      <div className="flex gap-1 border-b border-line bg-card px-6">
        {(["content", "publishing"] as const).map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setPane(item)}
            className={`-mb-px border-b-2 px-3 py-2 text-sm capitalize ${pane === item ? "border-ink text-ink" : "border-transparent text-muted"}`}
          >
            {item}
          </button>
        ))}
      </div>
      {pane === "publishing" ? <PageLifecycle page={page} panel /> : null}
      {assetsOpen ? (
        <AssetPicker targetLabel={assetTargetLabel(assetTarget)} onClose={() => setAssetsOpen(false)} onUse={useAsset} />
      ) : null}

      <div className={`grid min-h-0 flex-1 grid-cols-1 overflow-hidden xl:grid-cols-[320px_minmax(0,1fr)_300px] ${pane === "publishing" ? "hidden" : ""}`}>
        <section className="min-h-0 overflow-auto border-r border-line bg-card p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-[11px] tracking-[0.16em] text-muted uppercase">Sections</h2>
            <button type="button" onClick={() => setAdding((open) => !open)} className="text-sm font-medium text-brass">
              {adding ? "Close" : "Add"}
            </button>
          </div>
          {adding ? (
            <div className="mb-3 grid grid-cols-1 gap-1.5">
              {sectionTypeMeta.map((meta) => (
                <button
                  key={meta.type}
                  type="button"
                  onClick={() => addSection(meta.type)}
                  className="rounded-lg border border-line px-3 py-2 text-left hover:border-brass"
                >
                  <span className="block text-sm">{meta.label}</span>
                  <span className="block text-xs text-muted">{meta.hint}</span>
                </button>
              ))}
            </div>
          ) : null}
          {page.sections.length === 0 ? (
            <p className="text-sm text-muted">Add a section to start this page.</p>
          ) : (
            <SortableList
              ids={page.sections.map((section) => section.id)}
              onReorder={(activeId, overId) => cms.reorderSections(page.slug, activeId, overId)}
            >
              {page.sections.map((section) => {
                const feature = sectionFeatureLabel(section.type);
                const given = sectionGivenName(section);
                const active = section.id === selected?.id;
                return (
                  <SortableRow key={section.id} id={section.id}>
                    {(handleProps) => (
                      <div
                        className={`flex items-center gap-2 rounded-xl border px-2 py-2 ${
                          active ? "border-brass bg-[#faf6f0]" : "border-line bg-white"
                        } ${section.hidden ? "opacity-60" : ""}`}
                      >
                        <button
                          type="button"
                          className="grid h-8 w-8 place-items-center rounded-md hover:bg-black/5"
                          aria-label={`Reorder ${given || feature}`}
                          {...handleProps}
                        >
                          <GripIcon />
                        </button>
                        <button type="button" onClick={() => setSelectedId(section.id)} className="min-w-0 flex-1 text-left">
                          <span className="block truncate text-[10px] font-medium tracking-[0.14em] text-brass uppercase">
                            {feature}
                          </span>
                          <span className={`mt-0.5 block truncate text-sm ${given ? "font-medium text-ink" : "text-muted"}`}>
                            {given || "Untitled"}
                          </span>
                        </button>
                      </div>
                    )}
                  </SortableRow>
                );
              })}
            </SortableList>
          )}
        </section>

        <section className="flex min-h-0 flex-col overflow-hidden p-4">
          <div className="mb-2 flex justify-end">
            <div className="flex rounded-full border border-line bg-card p-0.5 text-xs">
              {(["desktop", "mobile"] as const).map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setDevice(option)}
                  className={`rounded-full px-3 py-1.5 capitalize ${device === option ? "bg-ink text-white" : "text-muted"}`}
                  aria-pressed={device === option}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>
          <StorefrontPreview
            page={page}
            header={cms.header}
            footer={cms.footer}
            announcement={cms.announcement}
            announcementText={cms.announcementText}
            announcementBar={cms.announcementBar}
            announcementFont={cms.announcementFont}
            device={device}
            catalogue={cms.catalogue}
            selectedId={selected?.id ?? null}
            onSelect={setSelectedId}
          />
        </section>

        <aside className="min-h-0 overflow-auto border-l border-line bg-card p-4">
          <fieldset disabled={!canEdit} className="min-w-0 border-0 p-0 disabled:opacity-60">
          {selected ? (
            <SectionForm
              slug={page.slug}
              sectionId={selected.id}
              onRemoved={() => setSelectedId(null)}
              onFocusAsset={setAssetTarget}
            />
          ) : (
            <p className="text-sm leading-6 text-muted">Select a section to edit its heading and content.</p>
          )}
          </fieldset>
        </aside>
      </div>
    </div>
  );
}

function HeroBannerFields({
  banners,
  sizeId,
  onChange,
  onSizeChange,
  onFocusAsset,
}: {
  banners: HeroBanner[];
  sizeId: HeroBannerSizeId;
  onChange: (banners: HeroBanner[]) => void;
  onSizeChange: (sizeId: HeroBannerSizeId) => void;
  onFocusAsset: (bannerId: string, kind: "hero-desktop" | "hero-mobile") => void;
}) {
  const size = heroBannerSize(sizeId);

  return (
    <div className="space-y-3">
      <Field label="Size">
        <select
          className={inputClass}
          value={size.id}
          onChange={(event) => onSizeChange(event.target.value as HeroBannerSizeId)}
        >
          {heroBannerSizes.map((option) => (
            <option key={option.id} value={option.id}>
              {option.label}
            </option>
          ))}
        </select>
      </Field>
      <p className="text-xs leading-5 text-muted">
        Desktop and phone each need their own file. The widths do not match, so one image cannot cover both.
      </p>
      <Field label="Banners to show">
        <select
          className={inputClass}
          value={banners.length}
          onChange={(event) => onChange(resizeHeroBanners(banners, Number(event.target.value)))}
        >
          {Array.from({ length: heroBannerLimit }, (_, index) => index + 1).map((count) => (
            <option key={count} value={count}>
              {count}
            </option>
          ))}
        </select>
      </Field>
      {banners.map((banner, index) => (
        <div key={banner.id} className="space-y-3 rounded-xl border border-line bg-white p-3">
          <p className="text-[11px] tracking-[0.14em] text-muted uppercase">Banner {index + 1}</p>
          <Field label="Name">
            <input
              className={inputClass}
              value={banner.name}
              placeholder="Festive edit"
              onChange={(event) =>
                onChange(banners.map((item) => (item.id === banner.id ? { ...item, name: event.target.value } : item)))
              }
            />
          </Field>
          <Field label={`Desktop asset · ${size.desktop.width}×${size.desktop.height}`}>
            <input
              className={inputClass}
              value={banner.desktopUrl || banner.cdnUrl}
              placeholder="https://cdn.example.com/banner-desktop.jpg"
              onFocus={() => onFocusAsset(banner.id, "hero-desktop")}
              onChange={(event) =>
                onChange(
                  banners.map((item) =>
                    item.id === banner.id ? { ...item, desktopUrl: event.target.value, cdnUrl: event.target.value } : item,
                  ),
                )
              }
            />
          </Field>
          <Field label={`Phone asset · ${size.mobile.width}×${size.mobile.height}`}>
            <input
              className={inputClass}
              value={banner.mobileUrl ?? ""}
              placeholder="https://cdn.example.com/banner-phone.jpg"
              onFocus={() => onFocusAsset(banner.id, "hero-mobile")}
              onChange={(event) =>
                onChange(banners.map((item) => (item.id === banner.id ? { ...item, mobileUrl: event.target.value } : item)))
              }
            />
          </Field>
          <Field label="Redirect link">
            <input
              className={inputClass}
              value={banner.href}
              placeholder="/gifts"
              onChange={(event) =>
                onChange(banners.map((item) => (item.id === banner.id ? { ...item, href: event.target.value } : item)))
              }
            />
          </Field>
        </div>
      ))}
    </div>
  );
}

function CategoryCardFields({
  cards,
  layout,
  visibility,
  onChange,
  onLayoutChange,
  onVisibilityChange,
  onFocusAsset,
}: {
  cards: CategoryCard[];
  layout: CardLayout;
  visibility: number;
  onChange: (cards: CategoryCard[]) => void;
  onLayoutChange: (layout: CardLayout) => void;
  onVisibilityChange: (visibility: number) => void;
  onFocusAsset: (cardId: string) => void;
}) {
  return (
    <div className="space-y-3">
      <div>
        <span className="mb-1.5 block text-[11px] font-medium tracking-[0.14em] text-muted uppercase">Layout</span>
        <div className="flex rounded-full border border-line p-0.5 text-xs">
          {(["grid", "carousel"] as const).map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => onLayoutChange(option)}
              className={`flex-1 rounded-full px-3 py-1.5 capitalize ${layout === option ? "bg-ink text-white" : "text-muted"}`}
              aria-pressed={layout === option}
            >
              {option}
            </button>
          ))}
        </div>
      </div>
      <Field label="Visibility">
        <select
          className={inputClass}
          value={visibility}
          onChange={(event) => onVisibilityChange(Number(event.target.value))}
        >
          {categoryVisibilityOptions.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Cards to show">
        <select
          className={inputClass}
          value={cards.length}
          onChange={(event) => onChange(resizeCategoryCards(cards, Number(event.target.value)))}
        >
          {Array.from({ length: categoryCardLimit }, (_, index) => index + 1).map((count) => (
            <option key={count} value={count}>
              {count}
            </option>
          ))}
        </select>
      </Field>
      {cards.map((card, index) => (
        <div key={card.id} className="space-y-3 rounded-xl border border-line bg-white p-3">
          <p className="text-[11px] tracking-[0.14em] text-muted uppercase">Card {index + 1}</p>
          <Field label="Name">
            <input
              className={inputClass}
              value={card.name}
              placeholder="Rings"
              onChange={(event) =>
                onChange(cards.map((item) => (item.id === card.id ? { ...item, name: event.target.value } : item)))
              }
            />
          </Field>
          <Field label="Image link">
            <input
              className={inputClass}
              value={card.imageUrl}
              placeholder="https://cdn.example.com/rings.jpg"
              onFocus={() => onFocusAsset(card.id)}
              onChange={(event) =>
                onChange(cards.map((item) => (item.id === card.id ? { ...item, imageUrl: event.target.value } : item)))
              }
            />
          </Field>
          <Field label="Redirect link">
            <input
              className={inputClass}
              value={card.href}
              placeholder="/collections/rings"
              onChange={(event) =>
                onChange(cards.map((item) => (item.id === card.id ? { ...item, href: event.target.value } : item)))
              }
            />
          </Field>
        </div>
      ))}
    </div>
  );
}

function ImageGridFields({
  cards,
  view,
  onChange,
  onViewChange,
  onFocusAsset,
}: {
  cards: CategoryCard[];
  view: number;
  onChange: (cards: CategoryCard[]) => void;
  onViewChange: (view: number) => void;
  onFocusAsset: (cardId: string) => void;
}) {
  const rows = Math.ceil(cards.length / view);
  return (
    <div className="space-y-3">
      <Field label="View">
        <select
          className={inputClass}
          value={view}
          onChange={(event) => onViewChange(imageGridView(Number(event.target.value)))}
        >
          {Array.from({ length: imageGridViewLimit }, (_, index) => index + 1).map((count) => (
            <option key={count} value={count}>
              {count}
            </option>
          ))}
        </select>
        <span className="mt-1.5 block text-xs leading-5 text-muted">
          {`${view} card${view === 1 ? "" : "s"} in each row. ${cards.length} image${cards.length === 1 ? "" : "s"} make a ${view}×${rows} grid.`}
        </span>
      </Field>
      <Field label="Images to show">
        <select
          className={inputClass}
          value={cards.length}
          onChange={(event) => onChange(resizeImageCards(cards, Number(event.target.value)))}
        >
          {Array.from({ length: categoryCardLimit }, (_, index) => index + 1).map((count) => (
            <option key={count} value={count}>
              {count}
            </option>
          ))}
        </select>
      </Field>
      {cards.map((card, index) => (
        <div key={card.id} className="space-y-3 rounded-xl border border-line bg-white p-3">
          <p className="text-[11px] tracking-[0.14em] text-muted uppercase">Image {index + 1}</p>
          <Field label="Image link">
            <input
              className={inputClass}
              value={card.imageUrl}
              placeholder="https://cdn.example.com/look.jpg"
              onFocus={() => onFocusAsset(card.id)}
              onChange={(event) =>
                onChange(cards.map((item) => (item.id === card.id ? { ...item, imageUrl: event.target.value } : item)))
              }
            />
          </Field>
          <Field label="Redirect link">
            <input
              className={inputClass}
              value={card.href}
              placeholder="/collections/rings"
              onChange={(event) =>
                onChange(cards.map((item) => (item.id === card.id ? { ...item, href: event.target.value } : item)))
              }
            />
          </Field>
        </div>
      ))}
    </div>
  );
}

const backgroundOptions = [
  { id: "image", label: "Image" },
  { id: "code", label: "HTML / CSS" },
  { id: "gradient", label: "Gradient" },
  { id: "solid", label: "Solid colour" },
] as const satisfies readonly { id: BackgroundFill; label: string }[];

function colorPickerValue(value: string, fallback: string): string {
  const full = value.trim().match(/^#([0-9a-f]{6})$/i);
  if (full) return `#${full[1].toLowerCase()}`;
  const short = value.trim().match(/^#([0-9a-f]{3})$/i);
  if (!short) return fallback;
  const [red, green, blue] = short[1].split("");
  return `#${red}${red}${green}${green}${blue}${blue}`;
}

function ColorField({
  label,
  value,
  fallback,
  onChange,
}: {
  label: string;
  value: string;
  fallback: string;
  onChange: (value: string) => void;
}) {
  return (
    <Field label={label}>
      <div className="flex items-center gap-2">
        <input
          type="color"
          aria-label={label}
          value={colorPickerValue(value, fallback)}
          onChange={(event) => onChange(event.target.value)}
          className="h-9 w-9 shrink-0 cursor-pointer rounded-lg border border-line bg-white p-1"
        />
        <input className={inputClass} value={value} onChange={(event) => onChange(event.target.value)} />
      </div>
    </Field>
  );
}

function SectionBackgroundFields({
  background,
  onChange,
  onFocusImage,
}: {
  background: SectionBackground;
  onChange: (background: SectionBackground) => void;
  onFocusImage: () => void;
}) {
  const style = sectionBackgroundStyle(background);

  return (
    <div className="space-y-3">
      <div>
        <span className="mb-1.5 block text-[11px] font-medium tracking-[0.14em] text-muted uppercase">Background</span>
        <div className="grid grid-cols-2 gap-1 rounded-xl border border-line p-1">
          {backgroundOptions.map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => onChange({ ...background, fill: background.fill === option.id ? "none" : option.id })}
              className={`rounded-lg px-2 py-1.5 text-xs ${
                background.fill === option.id ? "bg-ink text-white" : "text-muted hover:bg-black/[0.03]"
              }`}
              aria-pressed={background.fill === option.id}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>
      {background.fill === "none" ? (
        <p className="text-xs leading-5 text-muted">This section uses the page background. Pick a fill to paint behind it.</p>
      ) : (
        <div className="h-8 rounded-lg border border-line" style={style} aria-hidden="true" />
      )}
      {background.fill === "image" ? (
        <Field label="Image">
          <input
            className={inputClass}
            value={background.imageUrl}
            placeholder="Focus, then choose from Assets"
            onFocus={onFocusImage}
            onChange={(event) => onChange({ ...background, imageUrl: event.target.value })}
          />
        </Field>
      ) : null}
      {background.fill === "code" ? (
        <Field label="HTML / CSS">
          <textarea
            className={`${inputClass} min-h-28 font-mono text-xs`}
            value={background.code}
            placeholder={"background: linear-gradient(135deg, #2a2420, #c6a15b);"}
            onChange={(event) => onChange({ ...background, code: event.target.value })}
          />
        </Field>
      ) : null}
      {background.fill === "gradient" ? (
        <>
          <ColorField
            label="From"
            value={background.from}
            fallback="#2a2420"
            onChange={(from) => onChange({ ...background, from })}
          />
          <ColorField label="To" value={background.to} fallback="#c6a15b" onChange={(to) => onChange({ ...background, to })} />
          <Field label="Angle">
            <div className="flex items-center gap-3">
              <input
                type="range"
                min={0}
                max={360}
                value={background.angle}
                aria-label="Gradient angle"
                onChange={(event) => onChange({ ...background, angle: Number(event.target.value) })}
                className="h-2 min-w-0 flex-1 accent-brass"
              />
              <div className="flex items-center gap-1">
                <input
                  type="number"
                  min={0}
                  max={360}
                  value={background.angle}
                  aria-label="Gradient angle in degrees"
                  onChange={(event) => onChange({ ...background, angle: Number(event.target.value) })}
                  className={`${inputClass} w-20`}
                />
                <span className="text-xs text-muted">°</span>
              </div>
            </div>
          </Field>
        </>
      ) : null}
      {background.fill === "solid" ? (
        <ColorField
          label="Colour"
          value={background.color}
          fallback="#f6f1ea"
          onChange={(color) => onChange({ ...background, color })}
        />
      ) : null}
    </div>
  );
}

function SectionForm({
  slug,
  sectionId,
  onRemoved,
  onFocusAsset,
}: {
  slug: string;
  sectionId: string;
  onRemoved: () => void;
  onFocusAsset: (target: AssetTarget) => void;
}) {
  const cms = useCms();
  const page = cms.pages.find((item) => item.slug === slug);
  const section = page?.sections.find((item) => item.id === sectionId);
  if (!page || !section) return null;

  const patch = (next: Partial<typeof section>) => cms.updateSection(slug, section.id, next);
  const feature = sectionFeatureLabel(section.type);
  const given = sectionGivenName(section);

  return (
    <div className="space-y-4">
      <div>
        <p className="text-[11px] tracking-[0.16em] text-muted uppercase">{feature}</p>
        <div className="mt-2 flex gap-3">
          <TextButton onClick={() => patch({ hidden: !section.hidden })}>
            {section.hidden ? "Show on page" : "Hide on page"}
          </TextButton>
          <TextButton onClick={() => cms.duplicateSection(slug, section.id)}>Duplicate</TextButton>
          <TextButton
            tone="danger"
            onClick={() => {
              cms.removeSection(slug, section.id);
              onRemoved();
            }}
          >
            Remove
          </TextButton>
        </div>
      </div>
      <Field label="Section name">
        <input
          className={inputClass}
          value={section.type === "spacing" ? (section.name ?? "") : (section.name ?? given)}
          placeholder={section.type === "spacing" ? "Name this space" : "Name this section"}
          onChange={(event) => patch({ name: event.target.value })}
        />
      </Field>
      {section.type === "hero" || section.type === "spacing" ? null : (
        <Field label="Heading">
          <input className={inputClass} value={section.title} onChange={(event) => patch({ title: event.target.value })} />
        </Field>
      )}
      {section.type === "spacing" ? (
        <Field label="Space">
          <div className="flex items-center gap-3">
            <input
              type="range"
              min={-spacingLimit}
              max={spacingLimit}
              step={4}
              value={sectionSpacing(section)}
              aria-label="Space"
              onChange={(event) => patch({ spacing: sectionSpacing({ spacing: Number(event.target.value) }) })}
              className="h-2 min-w-0 flex-1 accent-brass"
            />
            <div className="flex items-center gap-1">
              <input
                type="number"
                min={-spacingLimit}
                max={spacingLimit}
                value={sectionSpacing(section)}
                aria-label="Space in pixels"
                onChange={(event) => patch({ spacing: sectionSpacing({ spacing: Number(event.target.value) }) })}
                className={`${inputClass} w-24`}
              />
              <span className="text-xs text-muted">px</span>
            </div>
          </div>
        </Field>
      ) : null}
      {section.type === "hero" ? (
        <HeroBannerFields
          banners={heroBanners(section)}
          sizeId={section.bannerSize ?? "wide"}
          onChange={(banners) => patch({ banners })}
          onSizeChange={(bannerSize) => patch({ bannerSize })}
          onFocusAsset={(bannerId, kind) => onFocusAsset({ kind, sectionId: section.id, bannerId })}
        />
      ) : null}
      {section.type === "image_grid" ? (
        <ImageGridFields
          cards={section.cards ?? []}
          view={imageGridView(section.view)}
          onChange={(cards) => patch({ cards })}
          onViewChange={(view) => patch({ view })}
          onFocusAsset={(cardId) => onFocusAsset({ kind: "card-image", sectionId: section.id, cardId })}
        />
      ) : null}
      {section.type === "category_tiles" ? (
        <CategoryCardFields
          cards={categoryCards(section)}
          layout={section.cardLayout ?? "grid"}
          visibility={categoryVisibility(section.cardVisibility)}
          onChange={(cards) => patch({ cards })}
          onLayoutChange={(cardLayout) => patch({ cardLayout })}
          onVisibilityChange={(cardVisibility) => patch({ cardVisibility })}
          onFocusAsset={(cardId) => onFocusAsset({ kind: "card-image", sectionId: section.id, cardId })}
        />
      ) : null}
      {section.type === "banner" ? (
        <Field label="Size">
          <select
            className={inputClass}
            value={heroBannerSize(section.bannerSize).id}
            onChange={(event) => patch({ bannerSize: event.target.value as HeroBannerSizeId })}
          >
            {heroBannerSizes.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </select>
          <span className="mt-1.5 block text-xs text-muted">
            Desktop {heroBannerSize(section.bannerSize).desktop.width}×{heroBannerSize(section.bannerSize).desktop.height}
            {" · "}
            Phone {heroBannerSize(section.bannerSize).mobile.width}×{heroBannerSize(section.bannerSize).mobile.height}
          </span>
        </Field>
      ) : null}
      {section.type === "banner" ? (
        <>
          <Field label={`Desktop banner · ${heroBannerSize(section.bannerSize).desktop.width}×${heroBannerSize(section.bannerSize).desktop.height}`}>
            <input
              className={inputClass}
              value={section.bannerDesktopUrl ?? ""}
              placeholder="Focus, then choose from Assets"
              onFocus={() => onFocusAsset({ kind: "banner-desktop", sectionId: section.id })}
              onChange={(event) => patch({ bannerDesktopUrl: event.target.value })}
            />
          </Field>
          <Field label={`Phone banner · ${heroBannerSize(section.bannerSize).mobile.width}×${heroBannerSize(section.bannerSize).mobile.height}`}>
            <input
              className={inputClass}
              value={section.bannerMobileUrl ?? ""}
              placeholder="Focus, then choose from Assets"
              onFocus={() => onFocusAsset({ kind: "banner-mobile", sectionId: section.id })}
              onChange={(event) => patch({ bannerMobileUrl: event.target.value })}
            />
          </Field>
          <Field label="Redirect link">
            <input
              className={inputClass}
              value={section.ctaHref}
              placeholder="/gifts"
              onChange={(event) => patch({ ctaHref: event.target.value })}
            />
          </Field>
        </>
      ) : null}
      {section.type === "card_grid" ? (
        <Field label="Cards, separated by commas">
          <input
            className={inputClass}
            value={section.subtitle}
            onChange={(event) => patch({ subtitle: event.target.value })}
          />
        </Field>
      ) : null}
      {section.type === "rich_text" ? (
        <>
          <div>
            <span className="mb-1.5 block text-[11px] font-medium tracking-[0.14em] text-muted uppercase">Alignment</span>
            <div className="flex rounded-full border border-line p-0.5 text-xs">
              {(["left", "center", "right"] as const satisfies readonly TextAlign[]).map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => patch({ align: option })}
                  className={`flex-1 rounded-full px-3 py-1.5 capitalize ${
                    sectionAlign(section) === option ? "bg-ink text-white" : "text-muted"
                  }`}
                  aria-pressed={sectionAlign(section) === option}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>
          <Field label="Body">
            <textarea
              className={`${inputClass} min-h-32`}
              value={section.body}
              onChange={(event) => patch({ body: event.target.value })}
            />
          </Field>
        </>
      ) : null}
      {section.type === "product_grid" || section.type === "product_carousel" || section.type === "product_tabs" ? (
        <Field label="Collection">
          <input
            className={inputClass}
            value={section.collection}
            onChange={(event) => patch({ collection: event.target.value })}
          />
        </Field>
      ) : null}
      {section.type === "product_grid" ? (
        <>
          <Field label="Collection link">
            <input
              className={inputClass}
              value={section.collectionHref ?? ""}
              placeholder="/collections/bestsellers"
              onChange={(event) => patch({ collectionHref: event.target.value })}
            />
          </Field>
          <p className="text-xs leading-5 text-muted">Products in this grid come from this collection. View all opens the same link.</p>
          <Field label="View all">
            <input
              className={inputClass}
              value={section.ctaLabel}
              placeholder="View all"
              onChange={(event) => patch({ ctaLabel: event.target.value })}
            />
          </Field>
        </>
      ) : null}
      {section.type === "product_carousel" ? (
        <>
          <Field label="Collection link">
            <input
              className={inputClass}
              value={section.collectionHref ?? ""}
              placeholder="/collections/bestsellers"
              onChange={(event) => patch({ collectionHref: event.target.value })}
            />
          </Field>
          <p className="text-xs leading-5 text-muted">Every product in this row comes from this collection.</p>
          <Field label="View all">
            <input
              className={inputClass}
              value={section.ctaLabel}
              placeholder="View all"
              onChange={(event) => patch({ ctaLabel: event.target.value })}
            />
          </Field>
          <Field label="Redirect link">
            <input
              className={inputClass}
              value={section.ctaHref}
              placeholder="/collections/bestsellers"
              onChange={(event) => patch({ ctaHref: event.target.value })}
            />
          </Field>
        </>
      ) : null}
      {section.type === "product_tabs" ? (
        <Field label="Tabs, separated by commas">
          <input
            className={inputClass}
            value={section.tabs.join(", ")}
            onChange={(event) =>
              patch({
                tabs: event.target.value
                  .split(",")
                  .map((tab) => tab.trim())
                  .filter(Boolean),
              })
            }
          />
        </Field>
      ) : null}
      <SectionBackgroundFields
        background={sectionBackground(section)}
        onChange={(background) => patch({ background })}
        onFocusImage={() => onFocusAsset({ kind: "section-background", sectionId: section.id })}
      />
    </div>
  );
}
