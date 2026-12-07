"use client";

import { useState } from "react";

import { inputClass } from "@/components/cms/Field";
import { useCms } from "@/lib/store";
import {
  pageAvailabilityLabel,
  pageControl,
  pageIsAvailable,
  pagePlatform,
  pageTags,
  type CmsPage,
  type PageControl,
} from "@/lib/types";

function localValue(iso: string | undefined): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function isoValue(value: string): string {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toISOString();
}

const controls = [
  ["schedule", "Schedule"],
  ["force_on", "Force on"],
  ["force_off", "Force off"],
] as const satisfies readonly [PageControl, string][];

export function PageLifecycle({ page, panel = false }: { page: CmsPage; panel?: boolean }) {
  const cms = useCms();
  const [open, setOpen] = useState(panel);
  const canPublish = cms.allowed("publish.publish");
  const canForce = cms.allowed("publish.force");
  const canSchedule = cms.allowed("publish.schedule");
  const canSale = cms.allowed("publish.sale");
  const canFallback = cms.allowed("publish.fallback");
  const canRestore = cms.allowed("publish.restore");
  const canEdit = cms.allowed("pages.tags");
  const canCode = cms.allowed("code.edit");
  const control = pageControl(page);
  const available = pageIsAvailable(page);
  const others = cms.pages.filter((item) => item.slug !== page.slug && pagePlatform(item) === pagePlatform(page));
  const versions = [...(page.versions ?? [])].sort((a, b) => b.savedAt.localeCompare(a.savedAt));

  function patch(next: Partial<CmsPage>) {
    cms.updatePage(page.slug, next);
  }

  return (
    <section className="border-b border-line bg-card">
      <div className="flex flex-wrap items-center gap-3 px-6 py-2.5">
        <p className="text-[11px] font-medium tracking-[0.14em] text-muted uppercase">Availability</p>
        <p className={`text-xs tracking-wide uppercase ${available ? "text-[#2f6b4f]" : "text-[#8d6a3f]"}`}>
          {pageAvailabilityLabel(page)}
        </p>
        <div className="flex rounded-full border border-line p-0.5 text-xs">
          {controls.map(([value, label]) => (
            <button
              key={value}
              type="button"
              disabled={!canForce && value !== "schedule" || (value === "schedule" && !canSchedule && !canForce)}
              onClick={() => patch({ control: value })}
              className={`rounded-full px-3 py-1 ${control === value ? "bg-ink text-white" : "text-muted"} disabled:opacity-40`}
              aria-pressed={control === value}
            >
              {label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          className="ml-auto text-xs font-medium text-brass"
          aria-expanded={open}
        >
          {open ? "Hide details" : "Schedule, fallback, tags"}
        </button>
      </div>

      {open ? (
        <div className="grid gap-4 border-t border-line px-6 py-3 lg:grid-cols-[minmax(0,1.4fr)_minmax(220px,0.8fr)]">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-xs text-muted">
              Starts
              <input
                className={`${inputClass} mt-1`}
                type="datetime-local"
                disabled={!canSchedule}
                value={localValue(page.scheduleStart)}
                onChange={(event) => patch({ scheduleStart: isoValue(event.target.value) })}
              />
            </label>
            <label className="block text-xs text-muted">
              Ends
              <input
                className={`${inputClass} mt-1`}
                type="datetime-local"
                disabled={!canSchedule}
                value={localValue(page.scheduleEnd)}
                onChange={(event) => patch({ scheduleEnd: isoValue(event.target.value) })}
              />
            </label>
            <label className="block text-xs text-muted">
              Fallback page
              <select
                className={`${inputClass} mt-1`}
                disabled={!canFallback}
                value={page.fallbackSlug ?? ""}
                onChange={(event) => patch({ fallbackSlug: event.target.value })}
              >
                <option value="">None</option>
                {others.map((item) => (
                  <option key={item.slug} value={item.slug}>
                    {item.title}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-xs text-muted">
              Tags
              <input
                className={`${inputClass} mt-1`}
                disabled={!canEdit}
                value={pageTags(page).join(", ")}
                placeholder="festive, home, sale"
                onChange={(event) =>
                  patch({
                    tags: event.target.value
                      .split(",")
                      .map((tag) => tag.trim())
                      .filter(Boolean),
                  })
                }
              />
            </label>
            <label className="block text-xs text-muted">
              Sale starts
              <input
                className={`${inputClass} mt-1`}
                type="datetime-local"
                disabled={!canSale}
                value={localValue(page.saleStart)}
                onChange={(event) => patch({ saleStart: isoValue(event.target.value) })}
              />
            </label>
            <label className="block text-xs text-muted">
              Sale ends
              <input
                className={`${inputClass} mt-1`}
                type="datetime-local"
                disabled={!canSale}
                value={localValue(page.saleEnd)}
                onChange={(event) => patch({ saleEnd: isoValue(event.target.value) })}
              />
            </label>
          </div>
          <div className="min-w-0">
            <div className="mb-2 flex items-center justify-between gap-3">
              <span className="text-[11px] font-medium tracking-[0.14em] text-muted uppercase">Versions</span>
              <button
                type="button"
                disabled={!canEdit}
                onClick={() => cms.savePageVersion(page.slug)}
                className="text-xs font-medium text-brass disabled:opacity-40"
              >
                Save version
              </button>
            </div>
            {versions.length === 0 ? (
              <p className="text-xs leading-5 text-muted">Publishing or saving a version keeps a copy here.</p>
            ) : (
              <ul className="max-h-40 space-y-2 overflow-auto">
                {versions.map((version) => (
                  <li key={version.id} className="flex items-center justify-between gap-3 text-xs">
                    <span className="min-w-0">
                      <span className="block truncate text-ink">{new Date(version.savedAt).toLocaleString()}</span>
                      <span className="text-muted">{version.author}</span>
                    </span>
                    <span className="flex shrink-0 gap-2">
                      <button type="button" className="text-brass disabled:opacity-40" disabled={!canRestore} onClick={() => cms.restorePageVersion(page.slug, version.id, false)}>
                        Restore as draft
                      </button>
                      <button type="button" className="text-brass disabled:opacity-40" disabled={!canPublish} onClick={() => cms.restorePageVersion(page.slug, version.id, true)}>
                        Publish this version
                      </button>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
          {canCode ? (
            <details className="rounded-xl border border-line px-3 py-2 lg:col-span-2">
              <summary className="cursor-pointer text-xs text-muted">Advanced</summary>
              <label className="mt-2 block text-xs text-muted">
                Custom CSS
                <textarea
                  className={`${inputClass} mt-1 min-h-16 font-mono text-xs`}
                  value={page.customCss ?? ""}
                  placeholder=".page { }"
                  onChange={(event) => patch({ customCss: event.target.value })}
                />
              </label>
            </details>
          ) : null}
          {!canPublish ? (
            <p className="text-xs text-muted lg:col-span-2">You can edit sections your role allows. Publishing and force on or off need the Publisher role.</p>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
