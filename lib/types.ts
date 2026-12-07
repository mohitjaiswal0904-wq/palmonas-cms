export type SectionType =
  | "hero"
  | "banner"
  | "product_grid"
  | "image_grid"
  | "product_carousel"
  | "product_tabs"
  | "category_tiles"
  | "card_grid"
  | "rich_text"
  | "spacing";

export type PageGroup = "home" | "campaign" | "content" | "slot";

export type PagePlatform = "app" | "web";

export type PageStatus = "draft" | "published";

export function pageStudioStatus(page: CmsPage, now = new Date()): { label: "Draft" | "Scheduled" | "Published" | "Force off" | "Outside schedule"; detail: string } {
  if (page.status !== "published") return { label: "Draft", detail: "This page is a draft. Publish it when it should be available." };
  const control = pageControl(page);
  if (control === "force_off") return { label: "Force off", detail: "Hidden even though it is published. Preview uses the fallback page." };
  if (control === "force_on") return { label: "Published", detail: "Forced on, including outside the schedule." };
  const start = page.scheduleStart ? new Date(page.scheduleStart) : null;
  if (start && !Number.isNaN(start.getTime()) && now < start) {
    return { label: "Scheduled", detail: "Published. It becomes visible when the start date arrives." };
  }
  if (!pageIsAvailable(page, now)) return { label: "Outside schedule", detail: "Published, but the current time is outside the schedule." };
  return { label: "Published", detail: "Visible on schedule." };
}

export function pagePlatform(page: { platform?: PagePlatform }): PagePlatform {
  return page.platform === "app" ? "app" : "web";
}

export interface HeroBanner {
  id: string;
  name: string;
  cdnUrl: string;
  desktopUrl?: string;
  mobileUrl?: string;
  href: string;
}

export function heroBannerAsset(banner: HeroBanner, device: "desktop" | "mobile"): string {
  if (device === "mobile") return banner.mobileUrl?.trim() ?? "";
  return (banner.desktopUrl || banner.cdnUrl || "").trim();
}

export interface CategoryCard {
  id: string;
  name: string;
  imageUrl: string;
  href: string;
}

export type CardLayout = "grid" | "carousel";

export type TextAlign = "left" | "center" | "right";

export function sectionAlign(section: { align?: TextAlign }): TextAlign {
  if (section.align === "center" || section.align === "right") return section.align;
  return "left";
}

export type BackgroundFill = "none" | "image" | "code" | "gradient" | "solid";

export interface SectionBackground {
  fill: BackgroundFill;
  imageUrl: string;
  /** CSS, or an HTML style attribute, used only for the background. */
  code: string;
  from: string;
  to: string;
  angle: number;
  color: string;
}

const backgroundFills: readonly BackgroundFill[] = ["none", "image", "code", "gradient", "solid"];

export function emptyBackground(): SectionBackground {
  return {
    fill: "none",
    imageUrl: "",
    code: "",
    from: "#2a2420",
    to: "#c6a15b",
    angle: 135,
    color: "#f6f1ea",
  };
}

export function sectionBackground(section: { background?: Partial<SectionBackground> | null }): SectionBackground {
  const fallback = emptyBackground();
  const value = section.background;
  if (!value) return fallback;
  const angle = typeof value.angle === "number" && !Number.isNaN(value.angle) ? Math.round(value.angle) : fallback.angle;
  return {
    fill: value.fill && backgroundFills.includes(value.fill) ? value.fill : "none",
    imageUrl: value.imageUrl ?? "",
    code: value.code ?? "",
    from: value.from ?? fallback.from,
    to: value.to ?? fallback.to,
    angle: Math.min(360, Math.max(0, angle)),
    color: value.color ?? fallback.color,
  };
}

export type HeroBannerSizeId = "wide" | "standard" | "cinematic" | "portrait" | "square";

export interface HeroBannerSize {
  id: HeroBannerSizeId;
  label: string;
  desktop: { width: number; height: number };
  mobile: { width: number; height: number };
}

export const heroBannerSizes: HeroBannerSize[] = [
  {
    id: "wide",
    label: "Wide",
    desktop: { width: 1920, height: 600 },
    mobile: { width: 750, height: 300 },
  },
  {
    id: "standard",
    label: "Standard",
    desktop: { width: 1920, height: 800 },
    mobile: { width: 750, height: 420 },
  },
  {
    id: "cinematic",
    label: "Cinematic",
    desktop: { width: 1920, height: 1080 },
    mobile: { width: 750, height: 422 },
  },
  {
    id: "portrait",
    label: "Portrait",
    desktop: { width: 1080, height: 1350 },
    mobile: { width: 750, height: 1000 },
  },
  {
    id: "square",
    label: "Square",
    desktop: { width: 1080, height: 1080 },
    mobile: { width: 800, height: 800 },
  },
];

export function heroBannerSize(id: HeroBannerSizeId | undefined): HeroBannerSize {
  return heroBannerSizes.find((size) => size.id === id) ?? heroBannerSizes[0];
}

export interface Section {
  id: string;
  type: SectionType;
  hidden: boolean;
  /** Name shown in the section list. The page heading stays on `title`. */
  name?: string;
  title: string;
  subtitle: string;
  body: string;
  collection: string;
  /** Page that lists every product in `collection`. */
  collectionHref?: string;
  ctaLabel: string;
  ctaHref: string;
  tabs: string[];
  banners?: HeroBanner[];
  bannerSize?: HeroBannerSizeId;
  cards?: CategoryCard[];
  cardLayout?: CardLayout;
  /** How many cards are in the first view. 2.1 and 2.5 leave a peek of the next card. */
  cardVisibility?: number;
  /** Cards in each row of an image grid. */
  view?: number;
  /** Empty gap, in pixels, for a spacing section. */
  spacing?: number;
  /** Text alignment for a rich text section. */
  align?: TextAlign;
  /** Fill behind this section. */
  background?: SectionBackground;
  /** Uploaded artwork for a single banner. */
  bannerDesktopUrl?: string;
  bannerMobileUrl?: string;
}

export type PageControl = "schedule" | "force_on" | "force_off";

export type StudioRole = "editor" | "reviewer" | "publisher" | "admin";

export interface PageVersion {
  id: string;
  savedAt: string;
  author: string;
  title: string;
  sections: Section[];
  customCss: string;
}

export interface HeaderVersion {
  id: string;
  savedAt: string;
  author: string;
  announcement: string;
  announcementText: string;
  announcementBar: string;
  announcementFont: "sans" | "serif" | "wide";
  header: HeaderItem[];
}

export interface StudioMember {
  id: string;
  name: string;
  team: string;
  role: StudioRole;
}

export interface CmsPage {
  slug: string;
  title: string;
  description: string;
  group: PageGroup;
  platform?: PagePlatform;
  builtIn: boolean;
  status: PageStatus;
  sections: Section[];
  /** Schedule follows dates. Force on and force off ignore the schedule. */
  control?: PageControl;
  scheduleStart?: string;
  scheduleEnd?: string;
  /** Page visitors open when this one is off. */
  fallbackSlug?: string;
  saleStart?: string;
  saleEnd?: string;
  tags?: string[];
  versions?: PageVersion[];
  /** Published CSS for this page. Scripts are never stored. */
  customCss?: string;
}

export function pageControl(page: Pick<CmsPage, "control">): PageControl {
  if (page.control === "force_on" || page.control === "force_off") return page.control;
  return "schedule";
}

export function pageTags(page: Pick<CmsPage, "tags">): string[] {
  return (page.tags ?? []).map((tag) => tag.trim()).filter(Boolean);
}

/** Whether visitors should see this page right now. Force on and force off beat the schedule. */
export function pageIsAvailable(page: CmsPage, now = new Date()): boolean {
  const control = pageControl(page);
  if (control === "force_on") return true;
  if (control === "force_off") return false;
  if (page.status !== "published") return false;
  const start = page.scheduleStart ? new Date(page.scheduleStart) : null;
  const end = page.scheduleEnd ? new Date(page.scheduleEnd) : null;
  if (start && !Number.isNaN(start.getTime()) && now < start) return false;
  if (end && !Number.isNaN(end.getTime()) && now > end) return false;
  return true;
}

export function pageAvailabilityLabel(page: CmsPage, now = new Date()): string {
  const control = pageControl(page);
  if (control === "force_on") return "Force on";
  if (control === "force_off") return "Force off";
  return pageIsAvailable(page, now) ? "On schedule" : "Off schedule";
}

export function safeCustomCss(code: string): string {
  const withoutComments = code.replace(/\/\*[\s\S]*?\*\//g, "");
  if (/javascript:|expression\s*\(|@import|<\/|url\s*\(\s*['"]?\s*javascript/i.test(withoutComments)) return "";
  return withoutComments.slice(0, 4000);
}

export interface NavLink {
  id: string;
  label: string;
  href: string;
  pageSlug: string | null;
}

export interface HeaderItem {
  id: string;
  label: string;
  href: string;
  pageSlug: string | null;
  children: NavLink[];
}

export interface FooterColumn {
  id: string;
  heading: string;
  links: NavLink[];
}

export type MediaKind = "image" | "video";

export interface MediaFolder {
  id: string;
  name: string;
  parentId: string | null;
  pageSlug: string | null;
}

export interface MediaAsset {
  id: string;
  name: string;
  kind: MediaKind;
  url: string;
  detail: string;
  folderId: string | null;
}

export interface Offer {
  id: string;
  name: string;
  code: string;
  detail: string;
}

export interface CatalogueProduct {
  id: string;
  name: string;
  price: string;
}

export interface CmsState {
  pages: CmsPage[];
  header: HeaderItem[];
  footer: FooterColumn[];
  announcement: string;
  announcementText?: string;
  announcementBar?: string;
  announcementFont?: "sans" | "serif" | "wide";
  headerStatus?: "draft" | "published";
  headerVersions?: HeaderVersion[];
  publishedHeaderVersionId?: string;
  editingHeaderVersionId?: string;
  mediaFolders: MediaFolder[];
  mediaAssets: MediaAsset[];
  offers: Offer[];
  catalogue: CatalogueProduct[];
  members?: StudioMember[];
  activeMemberId?: string;
  /** People, roles, and teams saved with the studio. */
  access?: import("@/lib/access").AccessState;
}

export interface SectionTypeMeta {
  type: SectionType;
  label: string;
  hint: string;
}

export function sectionFeatureLabel(type: SectionType): string {
  return sectionTypeMeta.find((item) => item.type === type)?.label ?? "Section";
}

/** The name a person gives this block, kept apart from the feature type. */
export function sectionGivenName(section: Pick<Section, "type" | "title" | "name" | "banners" | "spacing">): string {
  const feature = sectionFeatureLabel(section.type);
  if (section.name !== undefined) {
    const explicit = section.name.trim();
    if (!explicit || explicit.toLowerCase() === feature.toLowerCase()) {
      return section.type === "spacing" ? `${sectionSpacing(section)}px` : "";
    }
    return explicit;
  }
  if (section.type === "spacing") return `${sectionSpacing(section)}px`;
  if (section.type === "hero") {
    const bannerName = section.banners
      ?.map((banner) => banner.name.trim())
      .find((name) => name && !/^banner \d+$/i.test(name));
    if (bannerName && bannerName.toLowerCase() !== feature.toLowerCase()) return bannerName;
  }
  const title = section.title.trim();
  if (title && title.toLowerCase() !== feature.toLowerCase()) return title;
  return "";
}

export const sectionTypeMeta: SectionTypeMeta[] = [
  { type: "hero", label: "Hero banner", hint: "Banners that slide as a carousel" },
  { type: "banner", label: "Banner", hint: "A single promotional strip" },
  { type: "product_grid", label: "Product grid", hint: "Collection shown as a grid" },
  { type: "image_grid", label: "Image grid", hint: "Images shown as a grid" },
  { type: "product_carousel", label: "Product carousel", hint: "Collection in a horizontal row" },
  { type: "product_tabs", label: "Product tabs", hint: "Several collections as tabs" },
  { type: "category_tiles", label: "Category tiles", hint: "Image tiles that open a collection" },
  { type: "card_grid", label: "Card grid", hint: "Editorial cards" },
  { type: "rich_text", label: "Rich text", hint: "A heading and a paragraph" },
  { type: "spacing", label: "Spacing", hint: "An adjustable gap between sections" },
];

export function uid(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}`;
}

export function pagePath(slug: string): string {
  if (slug === "home") return "/";
  if (slug === "collection") return "/collections/bestsellers";
  if (slug === "product") return "/products/lune-ring";
  if (slug === "cart") return "/cart";
  if (slug === "wishlist") return "/wishlist";
  return `/${slug}`;
}

export function slugify(value: string): string {
  const slug = value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  return slug || "page";
}

export const heroBannerLimit = 8;

export function createHeroBanner(name: string, href = "/"): HeroBanner {
  return {
    id: uid("banner"),
    name,
    cdnUrl: "",
    desktopUrl: "",
    mobileUrl: "",
    href,
  };
}

export function heroBanners(section: Pick<Section, "id" | "type" | "title" | "ctaHref" | "banners">): HeroBanner[] {
  if (section.banners && section.banners.length > 0) return section.banners;
  if (section.type !== "hero") return [];
  return [
    {
      id: `${section.id}-banner`,
      name: section.title || "Banner 1",
      cdnUrl: "",
      desktopUrl: "",
      mobileUrl: "",
      href: section.ctaHref || "/",
    },
  ];
}

export function resizeHeroBanners(banners: HeroBanner[], count: number): HeroBanner[] {
  const nextCount = Math.min(heroBannerLimit, Math.max(1, count));
  if (banners.length === nextCount) return banners;
  if (banners.length > nextCount) return banners.slice(0, nextCount);
  const next = [...banners];
  while (next.length < nextCount) {
    next.push(createHeroBanner(`Banner ${next.length + 1}`));
  }
  return next;
}

export const categoryVisibilityOptions = [1.5, 2, 2.1, 2.5, 3, 3.5, 4, 4.5, 5, 5.5, 6, 6.5] as const;

export function categoryVisibility(value: number | undefined): number {
  return categoryVisibilityOptions.find((option) => option === value) ?? 2;
}

/** Card width that fits `visibility` cards, including a fractional peek, across the gaps. */
export function categoryCardBasis(visibility: number): string {
  const gaps = Number.isInteger(visibility) ? visibility - 1 : Math.floor(visibility);
  return `calc((100% - ${gaps} * 0.75rem) / ${visibility})`;
}

export const categoryCardLimit = 16;

const defaultCategoryNames = ["Rings", "Necklaces", "Earrings", "Bracelets"];

export function createCategoryCard(name: string, href = "/"): CategoryCard {
  return {
    id: uid("card"),
    name,
    imageUrl: "",
    href,
  };
}

export function categoryCards(section: Pick<Section, "id" | "type" | "subtitle" | "cards">): CategoryCard[] {
  if (section.cards && section.cards.length > 0) return section.cards;
  if (section.type !== "category_tiles") return [];
  const fromSubtitle = (section.subtitle || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, categoryCardLimit);
  const names = fromSubtitle.length > 0 ? fromSubtitle : defaultCategoryNames;
  return names.map((name, index) => ({
    id: `${section.id}-card-${index}`,
    name,
    imageUrl: "",
    href: "/",
  }));
}

export const imageGridViewLimit = 6;

export function imageGridView(value: number | undefined): number {
  if (typeof value !== "number" || Number.isNaN(value)) return 3;
  return Math.min(imageGridViewLimit, Math.max(1, Math.round(value)));
}

export function resizeImageCards(cards: CategoryCard[], count: number): CategoryCard[] {
  const nextCount = Math.min(categoryCardLimit, Math.max(1, count));
  if (cards.length === nextCount) return cards;
  if (cards.length > nextCount) return cards.slice(0, nextCount);
  const next = [...cards];
  while (next.length < nextCount) {
    next.push(createCategoryCard("", ""));
  }
  return next;
}

export function resizeCategoryCards(cards: CategoryCard[], count: number): CategoryCard[] {
  const nextCount = Math.min(categoryCardLimit, Math.max(1, count));
  if (cards.length === nextCount) return cards;
  if (cards.length > nextCount) return cards.slice(0, nextCount);
  const next = [...cards];
  while (next.length < nextCount) {
    next.push(createCategoryCard(`Card ${next.length + 1}`));
  }
  return next;
}

export const spacingLimit = 2400;

export function sectionSpacing(section: { spacing?: number }): number {
  const value = section.spacing;
  if (typeof value !== "number" || Number.isNaN(value)) return 48;
  return Math.min(spacingLimit, Math.max(-spacingLimit, Math.round(value)));
}

export function createSection(type: SectionType): Section {
  const meta = sectionTypeMeta.find((item) => item.type === type);
  return {
    id: uid("section"),
    type,
    hidden: false,
    title: meta?.label ?? "Section",
    subtitle: "",
    body: "",
    collection: "bestsellers",
    collectionHref: type === "product_carousel" || type === "product_grid" ? "" : undefined,
    ctaLabel: type === "hero" || type === "banner" ? "Shop now" : type === "product_carousel" || type === "product_grid" ? "View all" : "",
    ctaHref: type === "product_carousel" || type === "product_grid" ? "" : "/gifts",
    tabs: type === "product_tabs" ? ["Rings", "Necklaces", "Earrings"] : [],
    banners: type === "hero" ? [createHeroBanner("Banner 1", "/gifts")] : [],
    bannerSize: type === "hero" || type === "banner" ? "wide" : undefined,
    cards:
      type === "category_tiles"
        ? defaultCategoryNames.map((name) => createCategoryCard(name))
        : type === "image_grid"
          ? resizeImageCards([], 3)
          : [],
    cardLayout: type === "category_tiles" ? "grid" : undefined,
    cardVisibility: type === "category_tiles" ? 2 : undefined,
    view: type === "image_grid" ? 3 : undefined,
    spacing: type === "spacing" ? 48 : undefined,
    align: type === "rich_text" ? "left" : undefined,
    background: emptyBackground(),
  };
}

const backgroundProperties = new Set([
  "background",
  "background-color",
  "background-image",
  "background-size",
  "background-position",
  "background-repeat",
  "background-attachment",
  "background-clip",
  "background-origin",
  "background-blend-mode",
]);

function unsafeBackgroundValue(value: string): boolean {
  const lower = value.toLowerCase();
  return (
    lower.includes("expression(") ||
    lower.includes("javascript:") ||
    lower.includes("behavior:") ||
    lower.includes("@import") ||
    lower.includes("-moz-binding") ||
    lower.includes("<script") ||
    lower.includes("</")
  );
}

function safeImageUrl(url: string): boolean {
  const value = url.trim();
  if (!value || unsafeBackgroundValue(value)) return false;
  if (value.startsWith("/") && !value.startsWith("//")) return true;
  return /^https?:\/\//i.test(value) || /^data:image\/(png|jpe?g|gif|webp|svg\+xml|avif);/i.test(value);
}

function cssUrl(url: string): string {
  return url.replace(/[\n\r"\\)]/g, "");
}

function safeColor(value: string, fallback: string): string {
  const trimmed = value.trim();
  if (/^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(trimmed)) return trimmed;
  if (/^[a-z]{3,20}$/i.test(trimmed)) return trimmed;
  if (/^(rgb|hsl)a?\(\s*[\d.%\s,/+-]+\)$/i.test(trimmed)) return trimmed;
  return fallback;
}

function camelProperty(property: string): string {
  return property.replace(/-([a-z])/g, (_, letter: string) => letter.toUpperCase());
}

export interface BackgroundStyle {
  background?: string;
  backgroundColor?: string;
  backgroundImage?: string;
  backgroundSize?: string;
  backgroundPosition?: string;
  backgroundRepeat?: string;
  backgroundAttachment?: string;
  backgroundClip?: string;
  backgroundOrigin?: string;
  backgroundBlendMode?: string;
}

function backgroundDeclarations(source: string): BackgroundStyle {
  const styleAttribute = source.match(/style\s*=\s*"([^"]*)"/i)?.[1] ?? source.match(/style\s*=\s*'([^']*)'/i)?.[1];
  const text = styleAttribute ?? (source.includes("{") ? source.replace(/^[^{]*\{/, "").replace(/\}[^}]*$/, "") : source);
  const style: BackgroundStyle = {};
  for (const part of text.split(";")) {
    const index = part.indexOf(":");
    if (index < 0) continue;
    const property = part.slice(0, index).trim().toLowerCase();
    const value = part.slice(index + 1).trim();
    if (!backgroundProperties.has(property) || !value || unsafeBackgroundValue(value)) continue;
    const urls = [...value.matchAll(/url\(\s*(['"]?)(.*?)\1\s*\)/gi)];
    if (urls.some((match) => !safeImageUrl(match[2] ?? ""))) continue;
    style[camelProperty(property) as keyof BackgroundStyle] = value;
  }
  return style;
}

/** Paint behind a product carousel. Only background properties are applied. */
export function sectionBackgroundStyle(background: SectionBackground): BackgroundStyle {
  if (background.fill === "image") {
    const url = background.imageUrl.trim();
    if (!safeImageUrl(url)) return {};
    return {
      backgroundImage: `url("${cssUrl(url)}")`,
      backgroundSize: "cover",
      backgroundPosition: "center",
      backgroundRepeat: "no-repeat",
    };
  }
  if (background.fill === "solid") {
    return { backgroundColor: safeColor(background.color, "#f6f1ea") };
  }
  if (background.fill === "gradient") {
    const from = safeColor(background.from, "#2a2420");
    const to = safeColor(background.to, "#c6a15b");
    const angle = Math.min(360, Math.max(0, Math.round(background.angle)));
    return { backgroundImage: `linear-gradient(${angle}deg, ${from}, ${to})` };
  }
  if (background.fill === "code") {
    const trimmed = background.code.trim();
    if (!trimmed || unsafeBackgroundValue(trimmed)) return {};
    if (!trimmed.includes(":") && !trimmed.includes("<")) {
      if (/^(linear|radial|conic)-gradient\(/i.test(trimmed) || /^url\(/i.test(trimmed)) {
        const urls = [...trimmed.matchAll(/url\(\s*(['"]?)(.*?)\1\s*\)/gi)];
        if (urls.some((match) => !safeImageUrl(match[2] ?? ""))) return {};
        return { backgroundImage: trimmed, backgroundSize: "cover", backgroundPosition: "center" };
      }
      const color = safeColor(trimmed, "");
      return color ? { backgroundColor: color } : {};
    }
    return backgroundDeclarations(trimmed);
  }
  return {};
}
