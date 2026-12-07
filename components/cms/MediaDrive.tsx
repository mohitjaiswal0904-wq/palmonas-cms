"use client";

import { useRef, useState } from "react";

import { Field, inputClass } from "@/components/cms/Field";
import { useCms } from "@/lib/store";
import { pagePlatform, type MediaAsset, type MediaKind } from "@/lib/types";

function assetLink(url: string): string {
  if (!url || url.startsWith("http://") || url.startsWith("https://")) return url;
  if (typeof window === "undefined") return url;
  return new URL(url, window.location.origin).href;
}

function isStillImage(url: string): boolean {
  return /\.(svg|png|jpe?g|webp|gif|avif)(\?|$)/i.test(url);
}

function AssetPreview({ asset }: { asset: MediaAsset }) {
  const [failed, setFailed] = useState(false);
  const frame = "relative h-20 w-32 shrink-0 overflow-hidden rounded-xl bg-[#2a2420]";

  if (!asset.url || failed) {
    return (
      <span className={`${frame} grid place-items-center text-[10px] tracking-[0.14em] text-[#f3ead8] uppercase`}>
        {asset.kind}
      </span>
    );
  }

  const still = asset.kind === "image" || isStillImage(asset.url);

  return (
    <span className={frame}>
      {still ? (
        <img src={asset.url} alt="" className="h-full w-full object-cover" onError={() => setFailed(true)} />
      ) : (
        <video
          src={asset.url}
          muted
          playsInline
          preload="metadata"
          className="h-full w-full object-cover"
          onError={() => setFailed(true)}
        />
      )}
      {asset.kind === "video" ? (
        <span className="absolute inset-0 grid place-items-center">
          <span className="grid h-7 w-7 place-items-center rounded-full bg-white/90">
            <svg viewBox="0 0 12 12" className="ml-0.5 h-3 w-3 fill-ink" aria-hidden="true">
              <path d="M3 1.5v9l7.5-4.5L3 1.5z" />
            </svg>
          </span>
        </span>
      ) : null}
    </span>
  );
}

function pageLabel(pages: { slug: string; title: string; platform?: "app" | "web" }[], slug: string | null): string {
  if (!slug) return "No page";
  const page = pages.find((item) => item.slug === slug);
  if (!page) return "No page";
  return `${page.title} · ${pagePlatform(page) === "app" ? "App" : "Web"}`;
}

export function MediaDrive() {
  const cms = useCms();
  const [folderId, setFolderId] = useState<string | null>(null);
  const [creatingFolder, setCreatingFolder] = useState(false);
  const [addingAsset, setAddingAsset] = useState(false);
  const [folderName, setFolderName] = useState("Untitled folder");
  const folderCommitted = useRef(false);
  const [assetName, setAssetName] = useState("");
  const [assetKind, setAssetKind] = useState<MediaKind>("image");
  const [assetUrl, setAssetUrl] = useState("");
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

  function startFolder() {
    folderCommitted.current = false;
    setAddingAsset(false);
    setFolderName("Untitled folder");
    setCreatingFolder(true);
  }

  function createFolder() {
    if (folderCommitted.current) return;
    folderCommitted.current = true;
    cms.addMediaFolder(folderName, folderId, current?.pageSlug ?? null);
    setFolderName("Untitled folder");
    setCreatingFolder(false);
  }

  function cancelFolder() {
    folderCommitted.current = true;
    setFolderName("Untitled folder");
    setCreatingFolder(false);
  }

  function createAsset() {
    cms.addMediaAsset({ name: assetName, kind: assetKind, url: assetUrl, folderId });
    setAssetName("");
    setAssetKind("image");
    setAssetUrl("");
    setAddingAsset(false);
  }

  function copyWithField(url: string) {
    const field = document.createElement("textarea");
    field.value = url;
    field.setAttribute("readonly", "");
    field.style.position = "fixed";
    field.style.left = "-9999px";
    document.body.appendChild(field);
    field.focus();
    field.select();
    const copied = document.execCommand("copy");
    field.remove();
    return copied;
  }

  async function copyLink(id: string, url: string) {
    if (!url) return;
    let copied = copyWithField(url);
    if (!copied) {
      try {
        await navigator.clipboard.writeText(url);
        copied = true;
      } catch {
        copied = false;
      }
    }
    if (!copied) return;
    setCopiedId(id);
    window.setTimeout(() => {
      setCopiedId((current) => (current === id ? null : current));
    }, 1600);
  }

  return (
    <div className="h-full overflow-auto">
      <div className="mx-auto max-w-4xl px-8 py-10">
        <p className="text-[11px] tracking-[0.18em] text-muted uppercase">Library</p>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-serif text-4xl">Media</h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-muted">
              Folders keep assets with the page they belong to. A folder can hold another folder. Files added here, outside a folder, stay on this first view.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={startFolder}
              className="rounded-full bg-ink px-4 py-2 text-sm text-white"
            >
              New folder
            </button>
            <button
              type="button"
              onClick={() => {
                cancelFolder();
                setAddingAsset((open) => !open);
              }}
              className="rounded-full border border-line px-4 py-2 text-sm"
            >
              Add asset
            </button>
          </div>
        </div>

        <nav className="mt-6 flex flex-wrap items-center gap-2 text-sm" aria-label="Folder path">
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

        {addingAsset ? (
          <form
            className="mt-4 grid gap-3 rounded-2xl border border-line bg-card p-4 sm:grid-cols-2"
            onSubmit={(event) => {
              event.preventDefault();
              createAsset();
            }}
          >
            <Field label="Name">
              <input
                className={inputClass}
                value={assetName}
                onChange={(event) => setAssetName(event.target.value)}
                placeholder="Festive banner"
                autoFocus
              />
            </Field>
            <Field label="Type">
              <select
                className={inputClass}
                value={assetKind}
                onChange={(event) => setAssetKind(event.target.value as MediaKind)}
              >
                <option value="image">Image</option>
                <option value="video">Video</option>
              </select>
            </Field>
            <Field label="File">
              <input
                className={inputClass}
                type="file"
                accept="image/*,video/*"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (!file) return;
                  const body = new FormData();
                  body.set("file", file);
                  void fetch("/api/media", { method: "POST", body })
                    .then((response) => response.json())
                    .then((payload: { url?: string }) => {
                      if (payload.url) {
                        setAssetUrl(payload.url);
                        if (!assetName) setAssetName(file.name.replace(/\.[^.]+$/, ""));
                      }
                    });
                }}
              />
            </Field>
            <Field label="Or paste a link">
              <input
                className={inputClass}
                value={assetUrl}
                onChange={(event) => setAssetUrl(event.target.value)}
                placeholder="https://cdn.example.com/banner.jpg"
              />
            </Field>
            <button type="submit" className="self-end justify-self-start rounded-lg bg-brass px-3 py-2 text-sm text-white">
              Add
            </button>
          </form>
        ) : null}

        <section className="mt-8" aria-labelledby="media-folders">
          <h2 id="media-folders" className="text-[11px] tracking-[0.16em] text-muted uppercase">
            Folders
          </h2>
          {childFolders.length === 0 && !creatingFolder ? (
            <p className="mt-3 text-sm text-muted">No folders here.</p>
          ) : (
            <ul className="mt-3 grid gap-3 sm:grid-cols-2">
              {creatingFolder ? (
                <li>
                  <form
                    className="flex h-full w-full flex-col rounded-2xl border border-brass bg-card px-5 py-4"
                    onSubmit={(event) => {
                      event.preventDefault();
                      createFolder();
                    }}
                  >
                    <span className="text-[11px] tracking-[0.14em] text-brass uppercase">Folder</span>
                    <input
                      aria-label="Folder name"
                      className="mt-2 bg-transparent font-medium outline-none"
                      value={folderName}
                      autoFocus
                      onFocus={(event) => event.currentTarget.select()}
                      onChange={(event) => setFolderName(event.target.value)}
                      onBlur={createFolder}
                      onKeyDown={(event) => {
                        if (event.key === "Escape") {
                          event.preventDefault();
                          cancelFolder();
                        }
                      }}
                    />
                    {current?.pageSlug ? (
                      <span className="mt-1 block text-sm text-muted">{pageLabel(cms.pages, current.pageSlug)}</span>
                    ) : null}
                  </form>
                </li>
              ) : null}
              {childFolders.map((folder) => {
                const inside = folders.filter((item) => item.parentId === folder.id).length;
                const files = assets.filter((asset) => asset.folderId === folder.id).length;
                return (
                  <li key={folder.id}>
                    <button
                      type="button"
                      onClick={() => setFolderId(folder.id)}
                      className="flex h-full w-full flex-col rounded-2xl border border-line bg-card px-5 py-4 text-left transition hover:border-brass"
                    >
                      <span className="text-[11px] tracking-[0.14em] text-brass uppercase">Folder</span>
                      <span className="mt-2 block font-medium">{folder.name}</span>
                      {folder.pageSlug ? (
                        <span className="mt-1 block text-sm text-muted">{pageLabel(cms.pages, folder.pageSlug)}</span>
                      ) : null}
                      <span className="mt-3 block text-xs text-stone-500">
                        {`${inside} folder${inside === 1 ? "" : "s"} · ${files} asset${files === 1 ? "" : "s"}`}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="mt-8 pb-8" aria-labelledby="media-assets">
          <h2 id="media-assets" className="text-[11px] tracking-[0.16em] text-muted uppercase">
            {folderId ? "Assets in this folder" : "Uploaded directly"}
          </h2>
          {childAssets.length === 0 ? (
            <p className="mt-3 text-sm text-muted">
              {folderId ? "No assets in this folder yet." : "Nothing has been uploaded directly."}
            </p>
          ) : (
            <ul className="mt-3 grid gap-3">
              {childAssets.map((asset) => (
                <li
                  key={asset.id}
                  className="flex items-center justify-between gap-4 rounded-2xl border border-line bg-card px-5 py-4"
                >
                  <AssetPreview asset={asset} />
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium">{asset.name}</span>
                    <span className="mt-1 block text-sm text-muted">{asset.detail || "No details"}</span>
                    <span className="mt-1 block truncate text-xs text-stone-500">
                      {asset.url ? assetLink(asset.url) : "No CDN link yet"}
                    </span>
                  </span>
                  <span className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      disabled={!asset.url}
                      onClick={() => void copyLink(asset.id, assetLink(asset.url))}
                      className="rounded-full border border-line px-3 py-1.5 text-xs disabled:cursor-not-allowed disabled:text-stone-400"
                    >
                      {copiedId === asset.id ? "Copied" : "Copy CDN link"}
                    </button>
                    <span className="rounded-full bg-[#f3ead8] px-2.5 py-1 text-[11px] tracking-wide text-[#8d6a3f] uppercase">
                      {asset.kind}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
