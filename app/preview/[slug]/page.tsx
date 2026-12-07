"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

import { StorefrontPreview } from "@/components/cms/Preview";
import { CmsProvider, useCms } from "@/lib/store";
import { pageIsAvailable, pagePlatform } from "@/lib/types";

function SharedPreview({ slug, surface }: { slug: string; surface: string }) {
  const cms = useCms();
  const page = cms.pages.find((item) => item.slug === slug);
  const [device, setDevice] = useState<"desktop" | "mobile">(surface === "app" ? "mobile" : "desktop");
  const fallback = page?.fallbackSlug ? cms.pages.find((item) => item.slug === page.fallbackSlug) : undefined;

  if (!page) {
    return (
      <div className="grid min-h-screen place-items-center bg-canvas px-6 text-center">
        <div>
          <p className="text-sm text-muted">This preview is not available.</p>
          <Link href="/admin" className="mt-3 inline-block text-sm text-brass">
            Back to the studio
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen min-h-0 flex-col overflow-hidden bg-canvas contain-paint">
      <header className="flex items-center gap-3 border-b border-line bg-card px-6 py-3">
        <p className="font-serif text-xl">{page.title}</p>
        <p className="text-xs tracking-wide text-muted uppercase">
          {`Shared ${surface === "app" || pagePlatform(page) === "app" ? "app" : "website"} preview`}
        </p>
        <div className="ml-auto flex rounded-full border border-line p-0.5 text-xs">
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
      </header>
      <div className="min-h-0 flex-1 p-4">
        {!pageIsAvailable(page) ? (
          <div className="grid h-full place-items-center text-center">
            <div>
              <p className="text-sm text-muted">This page is off. Visitors are sent to the fallback page.</p>
              {fallback ? (
                <Link href={`/preview/${fallback.slug}${pagePlatform(fallback) === "app" ? "?surface=app" : ""}`} className="mt-3 inline-block text-sm text-brass">
                  {fallback.title}
                </Link>
              ) : (
                <p className="mt-3 text-sm text-muted">No fallback page is selected.</p>
              )}
            </div>
          </div>
        ) : (
        <StorefrontPreview
          page={page}
          header={cms.header}
          footer={cms.footer}
          announcement={cms.announcement}
          announcementText={cms.announcementText}
          announcementBar={cms.announcementBar}
          announcementFont={cms.announcementFont}
          device={device}
          selectedId={null}
          onSelect={() => undefined}
          selectable={false}
          catalogue={cms.catalogue}
        />
        )}
      </div>
    </div>
  );
}

export default function PreviewPage() {
  const params = useParams<{ slug: string }>();
  const slug = Array.isArray(params.slug) ? params.slug[0] : params.slug;
  const [surface, setSurface] = useState("");

  useEffect(() => {
    setSurface(new URLSearchParams(window.location.search).get("surface") ?? "");
  }, []);

  return (
    <CmsProvider>
      <SharedPreview slug={slug} surface={surface} />
    </CmsProvider>
  );
}
