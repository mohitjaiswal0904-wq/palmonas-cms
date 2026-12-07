"use client";

import { useEffect, useState } from "react";

import { useCms } from "@/lib/store";
import { pagePlatform, type MediaAsset } from "@/lib/types";

function assetHref(url: string): string {
  if (!url || url.startsWith("http://") || url.startsWith("https://")) return url;
  if (typeof window === "undefined") return url;
  return new URL(url, window.location.origin).href;
}

function pageLabel(pages: { slug: string; title: string; platform?: "app" | "web" }[], slug: string | null): string {
  if (!slug) return "";
  const page = pages.find((item) => item.slug === slug);
  if (!page) return "";
  return `${page.title} · ${pagePlatform(page) === "app" ? "App" : "Web"}`;
}

export function AssetPicker({
  targetLabel,
  onClose,
  onUse,
}: {
  targetLabel: string | null;
  onClose: () => void;
  onUse: (asset: MediaAsset) => void;
}) {
  const cms = useCms();
  const [folderId, setFolderId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const folders = cms.mediaFolders ?? [];
  const assets = cms.mediaAssets ?? [];
  const current = folders.find((folder) => folder.id === folderId) ?? null;
  const trail: { id: string | null; name: string }[] = [{ id: null, name: "Drive" }];

  if (current) {
    const chain: typeof folders = [];
    let cursor: typeof current | undefined = current;
    const seen = new Set<string>();
    while (cursor && !seen.has(cursor.id)) {
      seen.add(cursor.id);
      chain.unshift(cursor);
      cursor = folders.find((folder) => folder.id === cursor?.parentId);
    }
    trail.push(...chain.map((folder) => ({ id: folder.id, name: folder.name })));
  }

  const childFolders = folders.filter((folder) => folder.parentId === folderId);
  const childAssets = assets.filter((asset) => asset.folderId === folderId);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  async function copyLink(asset: MediaAsset) {
    const url = assetHref(asset.url);
    if (!url) return;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const field = document.createElement("textarea");
      field.value = url;
      field.style.position = "fixed";
      field.style.left = "-9999px";
      document.body.appendChild(field);
      field.select();
      document.execCommand("copy");
      field.remove();
    }
    setCopiedId(asset.id);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-6" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="asset-picker-title"
        className="flex max-h-[80vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-line bg-canvas shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-line bg-card px-6 py-4">
          <div>
            <h2 id="asset-picker-title" className="font-serif text-2xl">
              Assets
            </h2>
            <p className="mt-1 text-sm text-muted">
              {targetLabel
                ? `Open a folder, then choose a file for the ${targetLabel}.`
                : "Open a folder, then choose a file. Click a desktop or phone field first to fill it from here."}
            </p>
          </div>
          <button type="button" onClick={onClose} className="rounded-full border border-line px-3 py-1.5 text-sm">
            Close
          </button>
        </div>
        <nav className="flex flex-wrap items-center gap-2 border-b border-line bg-card px-6 py-3 text-sm" aria-label="Folder path">
          {trail.map((item, index) => (
            <span key={item.id ?? "root"} className="flex items-center gap-2">
              {index > 0 ? <span className="text-stone-300">/</span> : null}
              <button
                type="button"
                onClick={() => setFolderId(item.id)}
                className={item.id === folderId ? "font-medium text-ink" : "text-brass"}
              >
                {item.name}
              </button>
            </span>
          ))}
        </nav>
        <div className="min-h-0 flex-1 overflow-auto px-6 py-5">
          <h3 className="text-[11px] tracking-[0.16em] text-muted uppercase">Folders</h3>
          {childFolders.length === 0 ? (
            <p className="mt-3 text-sm text-muted">No folders here.</p>
          ) : (
            <ul className="mt-3 grid gap-3 sm:grid-cols-2">
              {childFolders.map((folder) => (
                <li key={folder.id}>
                  <button
                    type="button"
                    onClick={() => setFolderId(folder.id)}
                    className="flex w-full flex-col rounded-2xl border border-line bg-card px-4 py-3 text-left hover:border-brass"
                  >
                    <span className="text-[11px] tracking-[0.14em] text-brass uppercase">Folder</span>
                    <span className="mt-1 font-medium">{folder.name}</span>
                    {folder.pageSlug ? (
                      <span className="mt-1 text-sm text-muted">{pageLabel(cms.pages, folder.pageSlug)}</span>
                    ) : null}
                  </button>
                </li>
              ))}
            </ul>
          )}

          <h3 className="mt-6 text-[11px] tracking-[0.16em] text-muted uppercase">
            {folderId ? "Assets in this folder" : "Uploaded directly"}
          </h3>
          {childAssets.length === 0 ? (
            <p className="mt-3 text-sm text-muted">No assets here.</p>
          ) : (
            <ul className="mt-3 grid gap-3">
              {childAssets.map((asset) => (
                <li key={asset.id} className="flex items-center gap-3 rounded-2xl border border-line bg-card px-4 py-3">
                  <span className="relative h-14 w-20 shrink-0 overflow-hidden rounded-lg bg-[#2a2420]">
                    {asset.url && (asset.kind === "image" || /\.(svg|png|jpe?g|webp|gif|avif)(\?|$)/i.test(asset.url)) ? (
                      <img src={asset.url} alt="" className="h-full w-full object-cover" />
                    ) : null}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium">{asset.name}</span>
                    <span className="mt-1 block truncate text-xs text-stone-500">{assetHref(asset.url) || "No CDN link yet"}</span>
                  </span>
                  <span className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void copyLink(asset)}
                      className="rounded-full border border-line px-3 py-1.5 text-xs"
                    >
                      {copiedId === asset.id ? "Copied" : "Copy CDN link"}
                    </button>
                    <button
                      type="button"
                      onClick={() => (targetLabel ? onUse(asset) : void copyLink(asset))}
                      disabled={!asset.url}
                      className="rounded-full bg-ink px-3 py-1.5 text-xs text-white disabled:cursor-not-allowed disabled:bg-stone-300"
                    >
                      {targetLabel ? "Use" : copiedId === asset.id ? "Copied" : "Select"}
                    </button>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
