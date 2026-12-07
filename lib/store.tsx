"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { accessFromMembers, activeAdmins, activeUser, can, emptyAccess, readAccess, type AccessState } from "@/lib/access";
import { createSeed } from "@/lib/seed";
import {
  createSection,
  pagePath,
  pagePlatform,
  safeCustomCss,
  slugify,
  uid,
  type CatalogueProduct,
  type CmsPage,
  type CmsState,
  type Offer,
  type FooterColumn,
  type HeaderItem,
  type MediaFolder,
  type MediaKind,
  type NavLink,
  type PageVersion,
  type Section,
  type SectionType,
  type StudioMember,
} from "@/lib/types";

const STORAGE_KEY = "palmonas-cms-ui-v1";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Keep a saved studio only when the lists the editor reads are real objects. */
function readStoredState(raw: string): CmsState | null {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!isRecord(parsed)) return null;
  if (!Array.isArray(parsed.pages) || !Array.isArray(parsed.header) || !Array.isArray(parsed.footer)) return null;

  const pages = parsed.pages.filter(
    (page): page is CmsState["pages"][number] =>
      isRecord(page) && typeof page.slug === "string" && typeof page.title === "string" && Array.isArray(page.sections),
  );
  if (pages.length === 0) return null;

  const header = parsed.header.filter(
    (item): item is CmsState["header"][number] => isRecord(item) && typeof item.id === "string" && typeof item.label === "string",
  );
  const footer = parsed.footer.filter(
    (column): column is CmsState["footer"][number] =>
      isRecord(column) && typeof column.id === "string" && typeof column.heading === "string" && Array.isArray(column.links),
  );

  return {
    ...(parsed as unknown as CmsState),
    pages,
    header,
    footer,
    announcement: typeof parsed.announcement === "string" ? parsed.announcement : "",
    announcementText: typeof parsed.announcementText === "string" ? parsed.announcementText : "#ffffff",
    announcementBar: typeof parsed.announcementBar === "string" ? parsed.announcementBar : "#000000",
    announcementFont: parsed.announcementFont === "serif" || parsed.announcementFont === "wide" ? parsed.announcementFont : "sans",
    headerStatus: parsed.headerStatus === "draft" ? "draft" : "published",
    headerVersions: Array.isArray(parsed.headerVersions) ? parsed.headerVersions : [],
    publishedHeaderVersionId: typeof parsed.publishedHeaderVersionId === "string" ? parsed.publishedHeaderVersionId : undefined,
    editingHeaderVersionId: typeof parsed.editingHeaderVersionId === "string" ? parsed.editingHeaderVersionId : undefined,
  };
}

function inheritFolderPages(folders: MediaFolder[]): MediaFolder[] {
  const byId = new Map(folders.map((folder) => [folder.id, folder]));
  const cache = new Map<string, string | null>();
  const pageFor = (id: string | null, seen: Set<string>): string | null => {
    if (!id || seen.has(id)) return null;
    const cached = cache.get(id);
    if (cached !== undefined) return cached;
    const folder = byId.get(id);
    if (!folder) return null;
    seen.add(id);
    const page = folder.pageSlug || pageFor(folder.parentId, seen);
    cache.set(id, page);
    return page;
  };
  return folders.map((folder) => {
    const page = pageFor(folder.id, new Set());
    if (!page || page === folder.pageSlug) return folder;
    return { ...folder, pageSlug: page };
  });
}

interface CmsApi extends CmsState {
  addPage: (title: string, platform: "app" | "web") => string;
  removePage: (slug: string) => void;
  setPageStatus: (slug: string, status: CmsState["pages"][number]["status"]) => void;
  addSection: (slug: string, type: SectionType) => string;
  updateSection: (slug: string, sectionId: string, patch: Partial<Section>) => void;
  removeSection: (slug: string, sectionId: string) => void;
  duplicateSection: (slug: string, sectionId: string) => void;
  reorderSections: (slug: string, activeId: string, overId: string) => void;
  setAnnouncement: (value: string) => void;
  setAnnouncementStyle: (patch: { announcementText?: string; announcementBar?: string; announcementFont?: "sans" | "serif" | "wide" }) => void;
  setHeaderStatus: (status: "draft" | "published") => void;
  publishHeaderVersion: (versionId: string) => void;
  editHeaderVersion: (versionId: string) => void;
  addHeaderItem: () => void;
  updateHeaderItem: (id: string, patch: Partial<HeaderItem>) => void;
  removeHeaderItem: (id: string) => void;
  reorderHeader: (activeId: string, overId: string) => void;
  addHeaderChild: (headerId: string) => void;
  updateHeaderChild: (headerId: string, linkId: string, patch: Partial<NavLink>) => void;
  removeHeaderChild: (headerId: string, linkId: string) => void;
  addFooterColumn: () => void;
  updateFooterColumn: (id: string, patch: Partial<FooterColumn>) => void;
  removeFooterColumn: (id: string) => void;
  reorderFooter: (activeId: string, overId: string) => void;
  addFooterLink: (columnId: string) => void;
  updateFooterLink: (columnId: string, linkId: string, patch: Partial<NavLink>) => void;
  removeFooterLink: (columnId: string, linkId: string) => void;
  addMediaFolder: (name: string, parentId: string | null, pageSlug: string | null) => void;
  addMediaAsset: (asset: { name: string; kind: MediaKind; url: string; folderId: string | null }) => void;
  saveOffers: (offers: Offer[]) => void;
  saveCatalogue: (catalogue: CatalogueProduct[]) => void;
  updatePage: (slug: string, patch: Partial<CmsPage>) => void;
  savePageVersion: (slug: string) => void;
  restorePageVersion: (slug: string, versionId: string, publish: boolean) => void;
  activeMember: () => StudioMember;
  accessState: () => AccessState;
  setActiveUser: (id: string) => void;
  saveAccess: (recipe: (access: AccessState) => AccessState, audit?: { action: string; target: string; detail: string }) => void;
  allowed: (key: string) => boolean;
}

const CmsContext = createContext<CmsApi | null>(null);

function moveItem<T>(items: T[], from: number, to: number): T[] {
  const next = [...items];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

function reorderById<T extends { id: string }>(items: T[], activeId: string, overId: string): T[] {
  const from = items.findIndex((item) => item.id === activeId);
  const to = items.findIndex((item) => item.id === overId);
  if (from < 0 || to < 0 || from === to) return items;
  return moveItem(items, from, to);
}

function withLibrary(state: CmsState): CmsState {
  const seed = createSeed();
  return {
    ...state,
    offers: Array.isArray(state.offers) ? state.offers : seed.offers,
    catalogue: Array.isArray(state.catalogue) ? state.catalogue : seed.catalogue,
  };
}

function withAccess(state: CmsState): CmsState {
  if (state.access?.users?.length) return state;
  const access = state.members?.length ? accessFromMembers(state.members) : emptyAccess();
  if (state.activeMemberId && access.users.some((user) => user.id === state.activeMemberId)) access.activeUserId = state.activeMemberId;
  return { ...state, access };
}

function snapshotHeader(state: CmsState) {
  return {
    id: uid("header-version"),
    savedAt: new Date().toISOString(),
    author: activeUser(state).name || "This browser",
    announcement: state.announcement,
    announcementText: state.announcementText || "#ffffff",
    announcementBar: state.announcementBar || "#000000",
    announcementFont: state.announcementFont === "serif" || state.announcementFont === "wide" ? state.announcementFont : "sans" as const,
    header: state.header,
  };
}

function snapshotVersion(page: CmsPage, state: CmsState): PageVersion[] {
  const author = activeUser(state).name || "This browser";
  const next: PageVersion = {
    id: uid("version"),
    savedAt: new Date().toISOString(),
    author,
    title: page.title,
    sections: page.sections,
    customCss: page.customCss ?? "",
  };
  return [next, ...(page.versions ?? [])].slice(0, 30);
}

function withPageLink(patch: Partial<NavLink>): Partial<NavLink> {
  if (!("pageSlug" in patch)) return patch;
  if (!patch.pageSlug) return { ...patch, pageSlug: null };
  return { ...patch, href: pagePath(patch.pageSlug), pageSlug: patch.pageSlug };
}

function prepareStudio(parsed: CmsState): CmsState {
  if (!parsed.pages.some((page) => pagePlatform(page) === "app")) {
    const appPages = createSeed().pages.filter((page) => page.platform === "app");
    parsed.pages = [...appPages, ...parsed.pages];
  }
  const seed = createSeed();
  if (!Array.isArray(parsed.mediaFolders) || !Array.isArray(parsed.mediaAssets)) {
    parsed.mediaFolders = seed.mediaFolders;
    parsed.mediaAssets = seed.mediaAssets;
  } else {
    const urls = new Map(seed.mediaAssets.map((asset) => [asset.id, asset.url]));
    parsed.mediaAssets = parsed.mediaAssets.map((asset) => {
      const seededUrl = urls.get(asset.id);
      const missingPreview = !asset.url || asset.url.includes("://cdn.palmonas.com/");
      return missingPreview && seededUrl ? { ...asset, url: seededUrl } : asset;
    });
  }
  parsed.mediaFolders = inheritFolderPages(parsed.mediaFolders);
  return withAccess(withLibrary(parsed));
}

export function CmsProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<CmsState | null>(null);
  const fromServer = useRef(false);

  useEffect(() => {
    let cancel = false;
    async function load() {
      try {
        const response = await fetch("/api/studio");
        if (response.ok) {
          const parsed = readStoredState(await response.text());
          if (parsed && !cancel) {
            fromServer.current = true;
            setState(prepareStudio(parsed));
            return;
          }
        }
      } catch {
        // Fall through to this browser's last copy.
      }
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = readStoredState(saved);
        if (parsed && !cancel) {
          setState(prepareStudio(parsed));
          return;
        }
      }
      if (!cancel) setState(withAccess(withLibrary(createSeed())));
    }
    void load();
    return () => {
      cancel = true;
    };
  }, []);

  useEffect(() => {
    if (!state) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    if (fromServer.current) {
      fromServer.current = false;
      return;
    }
    const handle = window.setTimeout(() => {
      void fetch("/api/studio", {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(state),
      });
    }, 400);
    return () => window.clearTimeout(handle);
  }, [state]);

  const api = useMemo<CmsApi | null>(() => {
    if (!state) return null;

    const update = (recipe: (current: CmsState) => CmsState) => {
      setState((current) => (current ? recipe(current) : current));
    };

    return {
      ...state,
      addPage: (title: string, platform) => {
        const base = slugify(title);
        let slug = base;
        let count = 2;
        while (state.pages.some((page) => page.slug === slug)) {
          slug = `${base}-${count}`;
          count += 1;
        }
        const nextPage = {
          slug,
          title: title.trim() || "Untitled page",
          description: "Custom page",
          group: "campaign" as const,
          platform,
          builtIn: false,
          status: "draft" as const,
          sections: [createSection("hero")],
        };
        update((current) => ({ ...current, pages: [...current.pages, nextPage] }));
        return slug;
      },
      removePage: (slug) =>
        update((current) => ({
          ...current,
          pages: current.pages.filter((page) => page.slug !== slug || page.builtIn),
        })),
      setPageStatus: (slug, status) =>
        update((current) => ({
          ...current,
          pages: current.pages.map((page) =>
            page.slug === slug ? { ...page, status, versions: status === "published" ? snapshotVersion(page, current) : page.versions } : page,
          ),
        })),
      updatePage: (slug, patch) =>
        update((current) => ({
          ...current,
          pages: current.pages.map((page) =>
            page.slug === slug
              ? { ...page, ...patch, customCss: patch.customCss !== undefined ? safeCustomCss(patch.customCss) : page.customCss }
              : page,
          ),
        })),
      savePageVersion: (slug) =>
        update((current) => ({
          ...current,
          pages: current.pages.map((page) => (page.slug === slug ? { ...page, versions: snapshotVersion(page, current) } : page)),
        })),
      restorePageVersion: (slug, versionId, publish) =>
        update((current) => ({
          ...current,
          pages: current.pages.map((page) => {
            if (page.slug !== slug) return page;
            const version = page.versions?.find((item) => item.id === versionId);
            if (!version) return page;
            const restored = {
              ...page,
              title: version.title,
              sections: version.sections,
              customCss: version.customCss,
              status: publish ? ("published" as const) : page.status,
            };
            return { ...restored, versions: snapshotVersion(restored, current) };
          }),
        })),
      activeMember: () => {
        const user = activeUser(state);
        const access = readAccess(state);
        const team = access.teams.find((item) => access.memberships.some((membership) => membership.userId === user.id && membership.teamId === item.id));
        const role: StudioMember["role"] = user.isAdmin ? "admin" : can(state, "publish.publish") ? "publisher" : can(state, "pages.edit") ? "editor" : "reviewer";
        return { id: user.id, name: user.name, team: team?.name ?? "", role };
      },
      accessState: () => readAccess(state),
      setActiveUser: (id) => update((current) => ({ ...current, access: { ...readAccess(current), activeUserId: id }, activeMemberId: id })),
      allowed: (key) => can(state, key),
      saveAccess: (recipe, audit) =>
        update((current) => {
          const actor = activeUser(current);
          const before = readAccess(current);
          const canManage = actor.isAdmin || can(current, "access.manage") || activeAdmins(before).length === 0;
          if (!canManage) return current;
          const next = recipe(before);
          if (activeAdmins(before).length > 0 && activeAdmins(next).length === 0) return current;
          const entry = audit
            ? [{ id: uid("audit"), at: new Date().toISOString(), actorName: actor.name, action: audit.action, target: audit.target, detail: audit.detail }, ...next.audit].slice(0, 80)
            : next.audit;
          return { ...current, access: { ...next, audit: entry } };
        }),
      addSection: (slug, type) => {
        const section = createSection(type);
        update((current) => ({
          ...current,
          pages: current.pages.map((page) =>
            page.slug === slug ? { ...page, sections: [...page.sections, section] } : page,
          ),
        }));
        return section.id;
      },
      updateSection: (slug, sectionId, patch) =>
        update((current) => ({
          ...current,
          pages: current.pages.map((page) =>
            page.slug === slug
              ? {
                  ...page,
                  sections: page.sections.map((section) =>
                    section.id === sectionId ? { ...section, ...patch } : section,
                  ),
                }
              : page,
          ),
        })),
      removeSection: (slug, sectionId) =>
        update((current) => ({
          ...current,
          pages: current.pages.map((page) =>
            page.slug === slug
              ? { ...page, sections: page.sections.filter((section) => section.id !== sectionId) }
              : page,
          ),
        })),
      duplicateSection: (slug, sectionId) =>
        update((current) => ({
          ...current,
          pages: current.pages.map((page) => {
            if (page.slug !== slug) return page;
            const index = page.sections.findIndex((section) => section.id === sectionId);
            if (index < 0) return page;
            const source = page.sections[index];
            const copy: Section = {
              ...source,
              id: uid("section"),
              name: source.name ? `${source.name} copy` : source.name,
              title: `${source.title} copy`,
              tabs: [...source.tabs],
              banners: source.banners?.map((banner) => ({ ...banner, id: uid("banner") })),
              cards: source.cards?.map((card) => ({ ...card, id: uid("card") })),
            };
            const sections = [...page.sections];
            sections.splice(index + 1, 0, copy);
            return { ...page, sections };
          }),
        })),
      reorderSections: (slug, activeId, overId) =>
        update((current) => ({
          ...current,
          pages: current.pages.map((page) =>
            page.slug === slug
              ? { ...page, sections: reorderById(page.sections, activeId, overId) }
              : page,
          ),
        })),
      setAnnouncement: (value) => update((current) => ({ ...current, announcement: value })),
      setAnnouncementStyle: (patch) => update((current) => ({ ...current, ...patch })),
      setHeaderStatus: (status) =>
        update((current) => {
          if (status !== "published") return { ...current, headerStatus: status };
          const snapshot = snapshotHeader(current);
          return {
            ...current,
            headerStatus: status,
            publishedHeaderVersionId: snapshot.id,
            editingHeaderVersionId: snapshot.id,
            headerVersions: [snapshot, ...(current.headerVersions ?? [])].slice(0, 30),
          };
        }),
      publishHeaderVersion: (versionId) =>
        update((current) => {
          const version = current.headerVersions?.find((item) => item.id === versionId);
          if (!version) return current;
          return {
            ...current,
            headerStatus: "published" as const,
            publishedHeaderVersionId: version.id,
            editingHeaderVersionId: version.id,
            announcement: version.announcement,
            announcementText: version.announcementText,
            announcementBar: version.announcementBar,
            announcementFont: version.announcementFont,
            header: version.header,
          };
        }),
      editHeaderVersion: (versionId) =>
        update((current) => {
          const version = current.headerVersions?.find((item) => item.id === versionId);
          if (!version) return current;
          return {
            ...current,
            headerStatus: "draft" as const,
            editingHeaderVersionId: version.id,
            announcement: version.announcement,
            announcementText: version.announcementText,
            announcementBar: version.announcementBar,
            announcementFont: version.announcementFont,
            header: version.header,
          };
        }),
      addHeaderItem: () =>
        update((current) => ({
          ...current,
          header: [
            {
              id: uid("nav"),
              label: "New heading",
              href: "/",
              pageSlug: "home",
              children: [],
            },
            ...current.header,
          ],
        })),
      updateHeaderItem: (id, patch) =>
        update((current) => ({
          ...current,
          header: current.header.map((item) => {
            if (item.id !== id) return item;
            const linkPatch = withPageLink(patch);
            return { ...item, ...patch, ...linkPatch, children: item.children };
          }),
        })),
      removeHeaderItem: (id) =>
        update((current) => ({
          ...current,
          header: current.header.filter((item) => item.id !== id),
        })),
      reorderHeader: (activeId, overId) =>
        update((current) => ({
          ...current,
          header: reorderById(current.header, activeId, overId),
        })),
      addHeaderChild: (headerId) =>
        update((current) => ({
          ...current,
          header: current.header.map((item) =>
            item.id === headerId
              ? {
                  ...item,
                  children: [
                    ...item.children,
                    { id: uid("link"), label: "New link", href: "/", pageSlug: "home" },
                  ],
                }
              : item,
          ),
        })),
      updateHeaderChild: (headerId, linkId, patch) =>
        update((current) => ({
          ...current,
          header: current.header.map((item) =>
            item.id === headerId
              ? {
                  ...item,
                  children: item.children.map((link) =>
                    link.id === linkId ? { ...link, ...patch, ...withPageLink(patch) } : link,
                  ),
                }
              : item,
          ),
        })),
      removeHeaderChild: (headerId, linkId) =>
        update((current) => ({
          ...current,
          header: current.header.map((item) =>
            item.id === headerId
              ? { ...item, children: item.children.filter((link) => link.id !== linkId) }
              : item,
          ),
        })),
      addFooterColumn: () =>
        update((current) => ({
          ...current,
          footer: [
            { id: uid("column"), heading: "New heading", links: [] },
            ...current.footer,
          ],
        })),
      updateFooterColumn: (id, patch) =>
        update((current) => ({
          ...current,
          footer: current.footer.map((column) => (column.id === id ? { ...column, ...patch } : column)),
        })),
      removeFooterColumn: (id) =>
        update((current) => ({
          ...current,
          footer: current.footer.filter((column) => column.id !== id),
        })),
      reorderFooter: (activeId, overId) =>
        update((current) => ({
          ...current,
          footer: reorderById(current.footer, activeId, overId),
        })),
      addFooterLink: (columnId) =>
        update((current) => ({
          ...current,
          footer: current.footer.map((column) =>
            column.id === columnId
              ? {
                  ...column,
                  links: [
                    ...column.links,
                    { id: uid("link"), label: "New link", href: "/", pageSlug: "home" },
                  ],
                }
              : column,
          ),
        })),
      updateFooterLink: (columnId, linkId, patch) =>
        update((current) => ({
          ...current,
          footer: current.footer.map((column) =>
            column.id === columnId
              ? {
                  ...column,
                  links: column.links.map((link) =>
                    link.id === linkId ? { ...link, ...patch, ...withPageLink(patch) } : link,
                  ),
                }
              : column,
          ),
        })),
      removeFooterLink: (columnId, linkId) =>
        update((current) => ({
          ...current,
          footer: current.footer.map((column) =>
            column.id === columnId
              ? { ...column, links: column.links.filter((link) => link.id !== linkId) }
              : column,
          ),
        })),
      addMediaFolder: (name, parentId, pageSlug) =>
        update((current) => ({
          ...current,
          mediaFolders: [
            ...current.mediaFolders,
            { id: uid("folder"), name: name.trim() || "Untitled folder", parentId, pageSlug },
          ],
        })),
      addMediaAsset: ({ name, kind, url, folderId }) =>
        update((current) => ({
          ...current,
          mediaAssets: [
            ...current.mediaAssets,
            {
              id: uid("asset"),
              name: name.trim() || "Untitled asset",
              kind,
              url: url.trim(),
              detail: folderId ? "Added in this folder" : "Uploaded directly",
              folderId,
            },
          ],
        })),
      saveOffers: (offers) => update((current) => ({ ...current, offers })),
      saveCatalogue: (catalogue) => update((current) => ({ ...current, catalogue })),
    };
  }, [state]);

  if (!api) {
    return (
      <div className="grid h-screen place-items-center bg-canvas text-sm text-muted">
        Opening the studio…
      </div>
    );
  }

  return <CmsContext.Provider value={api}>{children}</CmsContext.Provider>;
}

export function useCms(): CmsApi {
  const value = useContext(CmsContext);
  if (!value) {
    throw new Error("useCms must be used inside CmsProvider");
  }
  return value;
}
