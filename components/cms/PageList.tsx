"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { Field, inputClass } from "@/components/cms/Field";
import { useCms } from "@/lib/store";
import { pagePath, pagePlatform, pageStudioStatus, pageTags, type PagePlatform } from "@/lib/types";

function statusClass(label: string): string {
  if (label === "Published" || label === "Scheduled") return "bg-[#e5f0e8] text-[#2f6b4f]";
  if (label === "Force off" || label === "Outside schedule") return "bg-stone-100 text-stone-500";
  return "bg-[#f3ead8] text-[#8d6a3f]";
}

export function PageList({ platform }: { platform: PagePlatform }) {
  const { pages, addPage } = useCms();
  const router = useRouter();
  const [creating, setCreating] = useState(false);
  const [title, setTitle] = useState("");
  const [query, setQuery] = useState("");
  const listed = pages.filter((page) => pagePlatform(page) === platform);
  const needle = query.trim().toLowerCase();
  const visible = needle
    ? listed.filter((page) =>
        [page.title, page.description, page.slug, pagePath(page.slug), pageTags(page).join(" ")].join(" ").toLowerCase().includes(needle),
      )
    : listed;
  const platformLabel = platform === "app" ? "App" : "Web";

  function createPage() {
    const slug = addPage(title, platform);
    setTitle("");
    setCreating(false);
    router.push(`/admin/pages/${slug}`);
  }

  return (
    <div className="h-full overflow-auto">
      <div className="mx-auto max-w-5xl space-y-14 px-8 py-10">
        <header>
          <p className="text-[11px] tracking-[0.18em] text-muted uppercase">{platformLabel}</p>
          <h1 id="website-pages" className="mt-2 font-serif text-4xl">Pages</h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-muted">
            {platform === "app" ? "Pages for the Palmonas app." : "Pages for the website."} A card is Draft, Scheduled, Published, Force off, or Outside schedule.
          </p>
        </header>

        <section aria-labelledby="website-pages">
          <div className="flex items-end justify-between gap-4">
            <p className="text-sm text-muted">
              {needle
                ? `${visible.length} page${visible.length === 1 ? "" : "s"} match.`
                : listed.length === 0
                  ? `Create the first ${platformLabel.toLowerCase()} page.`
                  : `${listed.length} page${listed.length === 1 ? "" : "s"}.`}
            </p>
              <button
                type="button"
                onClick={() => setCreating((open) => !open)}
                className="rounded-full bg-ink px-4 py-2 text-sm text-white"
              >
                New page
              </button>
          </div>

          <div className="mt-4 max-w-md">
            <Field label="Search">
              <input
                className={inputClass}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search pages"
                type="search"
              />
            </Field>
          </div>

          {creating ? (
            <form
              className="mt-4 flex max-w-md items-end gap-3 rounded-2xl border border-line bg-card p-4"
              onSubmit={(event) => {
                event.preventDefault();
                createPage();
              }}
            >
              <div className="flex-1">
                <Field label="Title">
                  <input
                    className={inputClass}
                    value={title}
                    onChange={(event) => setTitle(event.target.value)}
                    placeholder="Festive sale"
                    autoFocus
                  />
                </Field>
              </div>
              <button type="submit" className="rounded-lg bg-brass px-3 py-2 text-sm text-white">
                Create page
              </button>
            </form>
          ) : null}

          {listed.length > 0 && visible.length === 0 ? (
            <p className="mt-4 text-sm text-muted">No pages match that search.</p>
          ) : null}

          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {visible.map((page) => (
              <li key={page.slug}>
                <Link
                  href={`/admin/pages/${page.slug}`}
                  className="flex h-full items-start justify-between gap-4 rounded-2xl border border-line bg-card px-5 py-4 transition hover:border-brass"
                >
                  <span>
                    <span className="block font-medium">{page.title}</span>
                    <span className="mt-1 block text-sm text-muted">{page.description}</span>
                    <span className="mt-3 block text-xs text-stone-500">
                      {`${pagePath(page.slug)} · ${page.sections.length} section${page.sections.length === 1 ? "" : "s"} · ${pageStudioStatus(page).detail}`}
                    </span>
                    {pageTags(page).length > 0 ? (
                      <span className="mt-2 block text-xs text-stone-500">{pageTags(page).join(" · ")}</span>
                    ) : null}
                  </span>
                  <span className={`rounded-full px-2.5 py-1 text-[11px] tracking-wide uppercase ${statusClass(pageStudioStatus(page).label)}`}>
                    {pageStudioStatus(page).label}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
