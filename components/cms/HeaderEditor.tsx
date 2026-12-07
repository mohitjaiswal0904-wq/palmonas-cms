"use client";

import Link from "next/link";
import { useState } from "react";

import { Field, inputClass, TextButton } from "@/components/cms/Field";
import { NavLinkFields, PageSelect } from "@/components/cms/NavLinkFields";
import { GripIcon, SortableList, SortableRow } from "@/components/cms/Sortable";
import { useCms } from "@/lib/store";

function HeaderVersions({
  versions,
  publishedId,
  editingId,
  canEdit,
  canPublish,
  onEdit,
  onPublish,
}: {
  versions: { id: string; savedAt: string; author: string; announcement: string }[];
  publishedId?: string;
  editingId?: string;
  canEdit: boolean;
  canPublish: boolean;
  onEdit: (id: string) => void;
  onPublish: (id: string) => void;
}) {
  const liveId = publishedId && versions.some((version) => version.id === publishedId) ? publishedId : versions[0]?.id;
  const selectedId = editingId && versions.some((version) => version.id === editingId) ? editingId : liveId;
  return (
    <aside className="flex h-full min-h-0 flex-col border-t border-line lg:border-t-0 lg:border-l">
      <div className="flex items-center justify-between px-4 py-3">
        <p className="text-[11px] tracking-[0.16em] text-muted uppercase">Versions</p>
        <p className="text-xs text-muted">{versions.length === 0 ? "None yet" : `${versions.length} saved`}</p>
      </div>
      {versions.length === 0 ? <p className="border-t border-line px-4 py-3 text-sm text-muted">Publish the header to keep a version.</p> : null}
      <ul className="min-h-0 flex-1 divide-y divide-line overflow-auto border-t border-line">
        {versions.map((version) => (
          <li key={version.id} className={`flex items-center justify-between gap-4 border-l-2 px-4 py-3 ${version.id === selectedId ? "border-brass bg-brass/10" : "border-transparent"}`}>
            <span className="min-w-0">
              <span className="block text-sm">{new Date(version.savedAt).toLocaleString()}</span>
              <span className="mt-0.5 block truncate text-xs text-muted">
                {version.author}
                {version.announcement ? ` · ${version.announcement}` : ""}
              </span>
            </span>
            <span className="flex shrink-0 items-center gap-2">
              {version.id === selectedId ? <span className="text-[11px] text-brass">Editing</span> : (
                <button type="button" className="rounded-full border border-line px-3 py-1 text-xs disabled:opacity-40" disabled={!canEdit} onClick={() => onEdit(version.id)}>
                  Edit
                </button>
              )}
              {version.id === liveId ? (
                <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] text-emerald-800">Published</span>
              ) : (
                <button type="button" className="rounded-full border border-line px-3 py-1 text-xs disabled:opacity-40" disabled={!canPublish} onClick={() => onPublish(version.id)}>
                  Publish
                </button>
              )}
            </span>
          </li>
        ))}
      </ul>
    </aside>
  );
}

export function HeaderEditor() {
  const cms = useCms();
  const [note, setNote] = useState("");
  const published = (cms.headerStatus ?? "published") === "published";
  const canEdit = cms.allowed("pages.edit");
  const canPublish = cms.allowed("publish.publish");

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line px-6 py-4">
        <div>
          <p className="text-[11px] tracking-[0.18em] text-muted uppercase">Shared on every page</p>
          <h1 className="mt-1 font-serif text-3xl">Header</h1>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={!canEdit}
            onClick={() => {
              cms.setHeaderStatus("draft");
              setNote("Header saved as a draft.");
            }}
            className="rounded-full border border-line px-4 py-2 text-sm disabled:opacity-40"
          >
            Save draft
          </button>
          <button
            type="button"
            disabled={!canPublish}
            onClick={() => {
              cms.setHeaderStatus("published");
              setNote("This version of the header is published.");
            }}
            className="rounded-full bg-ink px-4 py-2 text-sm text-white disabled:opacity-40"
          >
            Publish header
          </button>
        </div>
      </div>
      <div className="grid min-h-0 flex-1 lg:grid-cols-[minmax(0,1fr)_26rem]">
      <div className="min-h-0 overflow-auto px-6 py-5">
      <p className="text-sm text-muted">{published ? "This header is published." : "This header is a draft."}{note ? ` ${note}` : ""}</p>
      {!canPublish ? <p className="mt-1 text-xs text-muted">Publishing the header needs the Publisher role.</p> : null}
      <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
        Add, rename, or remove a heading. Open the links under a heading to build the menu. Headings that point at a page can be clicked in the page preview.
      </p>

      <div className="mt-6">
        <Field label="Announcement">
          <input
            className={inputClass}
            value={cms.announcement}
            onChange={(event) => cms.setAnnouncement(event.target.value)}
            placeholder="A short line above the header"
          />
        </Field>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          <Field label="Text colour">
            <span className="flex h-10 items-center gap-2 rounded-lg border border-line bg-white px-2">
              <input
                type="color"
                className="h-6 w-8 shrink-0 cursor-pointer rounded border border-line bg-transparent p-0"
                value={cms.announcementText || "#ffffff"}
                onChange={(event) => cms.setAnnouncementStyle({ announcementText: event.target.value })}
              />
              <span className="font-mono text-xs uppercase">{cms.announcementText || "#ffffff"}</span>
            </span>
          </Field>
          <Field label="Bar colour">
            <span className="flex h-10 items-center gap-2 rounded-lg border border-line bg-white px-2">
              <input
                type="color"
                className="h-6 w-8 shrink-0 cursor-pointer rounded border border-line bg-transparent p-0"
                value={cms.announcementBar || "#000000"}
                onChange={(event) => cms.setAnnouncementStyle({ announcementBar: event.target.value })}
              />
              <span className="font-mono text-xs uppercase">{cms.announcementBar || "#000000"}</span>
            </span>
          </Field>
          <Field label="Font">
            <select
              className={inputClass}
              value={cms.announcementFont || "sans"}
              onChange={(event) => cms.setAnnouncementStyle({ announcementFont: event.target.value as "sans" | "serif" | "wide" })}
            >
              <option value="sans">Sans</option>
              <option value="serif">Serif</option>
              <option value="wide">Wide</option>
            </select>
          </Field>
        </div>
      </div>

      <div className="mt-8 flex items-center justify-between">
        <h2 className="text-[11px] tracking-[0.16em] text-muted uppercase">Headings</h2>
        <button
          type="button"
          onClick={() => {
            cms.addHeaderItem();
            requestAnimationFrame(() => document.getElementById("header-headings")?.scrollIntoView({ block: "nearest" }));
          }}
          className="text-sm font-medium text-brass"
        >
          Add heading
        </button>
      </div>

      <div id="header-headings" className="mt-3">
        <SortableList ids={cms.header.map((item) => item.id)} onReorder={cms.reorderHeader}>
          {cms.header.map((item) => (
            <SortableRow key={item.id} id={item.id}>
              {(handleProps) => (
                <article className="rounded-2xl border border-line bg-card p-4">
                  <div className="flex items-start gap-2">
                    <button
                      type="button"
                      className="mt-2 grid h-8 w-8 shrink-0 place-items-center rounded-md hover:bg-black/5"
                      aria-label={`Reorder ${item.label}`}
                      {...handleProps}
                    >
                      <GripIcon />
                    </button>
                    <div className="grid flex-1 gap-3 sm:grid-cols-2">
                      <Field label="Heading">
                        <input
                          className={inputClass}
                          value={item.label}
                          onChange={(event) => cms.updateHeaderItem(item.id, { label: event.target.value })}
                        />
                      </Field>
                      <Field label="Opens">
                        <PageSelect
                          value={item.pageSlug}
                          onChange={(pageSlug) => cms.updateHeaderItem(item.id, { pageSlug })}
                        />
                      </Field>
                      {item.pageSlug ? null : (
                        <Field label="URL">
                          <input
                            className={inputClass}
                            value={item.href}
                            onChange={(event) =>
                              cms.updateHeaderItem(item.id, { href: event.target.value, pageSlug: null })
                            }
                          />
                        </Field>
                      )}
                    </div>
                  </div>
                  <div className="mt-4 pl-10">
                    <div className="mb-2 flex items-center justify-between">
                      <p className="text-xs text-muted">Links under this heading</p>
                      <TextButton onClick={() => cms.addHeaderChild(item.id)}>Add link</TextButton>
                    </div>
                    <div className="space-y-2">
                      {item.children.length === 0 ? (
                        <p className="text-xs text-stone-400">No menu links yet.</p>
                      ) : (
                        item.children.map((child) => (
                          <NavLinkFields
                            key={child.id}
                            link={child}
                            onChange={(patch) => cms.updateHeaderChild(item.id, child.id, patch)}
                            onRemove={() => cms.removeHeaderChild(item.id, child.id)}
                          />
                        ))
                      )}
                    </div>
                    <div className="mt-3 flex items-center justify-between">
                      {item.pageSlug ? (
                        <Link href={`/admin/pages/${item.pageSlug}`} className="text-xs text-brass hover:underline">
                          Open this page
                        </Link>
                      ) : (
                        <span />
                      )}
                      <TextButton tone="danger" onClick={() => cms.removeHeaderItem(item.id)}>
                        Remove heading
                      </TextButton>
                    </div>
                  </div>
                </article>
              )}
            </SortableRow>
          ))}
        </SortableList>
      </div>
      </div>
      <HeaderVersions
        versions={cms.headerVersions ?? []}
        publishedId={cms.publishedHeaderVersionId}
        editingId={cms.editingHeaderVersionId}
        canEdit={canEdit}
        canPublish={canPublish}
        onEdit={(id) => {
          cms.editHeaderVersion(id);
          setNote("That version is open for editing. Publish header when it is ready.");
        }}
        onPublish={(id) => {
          cms.publishHeaderVersion(id);
          setNote("That version is now the published header.");
        }}
      />
      </div>
    </div>
  );
}
