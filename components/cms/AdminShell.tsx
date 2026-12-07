"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

import { roleFor } from "@/lib/access";
import { clearSession, readSession } from "@/lib/session";
import { CmsProvider, useCms } from "@/lib/store";
import { pagePlatform, type PagePlatform } from "@/lib/types";

const pageLinks: { href: string; label: string; platform: PagePlatform }[] = [
  { href: "/admin", label: "Web", platform: "web" },
  { href: "/admin/app", label: "App", platform: "app" },
];

const links = [
  { href: "/admin/header", label: "Header" },
  { href: "/admin/footer", label: "Footer" },
  { href: "/admin/media", label: "Media" },
  { href: "/admin/discounting", label: "Discounting" },
  { href: "/admin/team", label: "People" },
] as const;

function Chevron({ open }: { open: boolean }) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 14 14"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 transition ${open ? "rotate-180" : ""}`}
    >
      <path d="M3.5 5.25 7 8.75l3.5-3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const palmonasLetters = [
  { src: "/brand/palmonas-p.svg", width: 10.655, height: 13.6164 },
  { src: "/brand/palmonas-a.svg", width: 13.8577, height: 13.6045 },
  { src: "/brand/palmonas-l.svg", width: 9.0569, height: 13.6045 },
  { src: "/brand/palmonas-m.svg", width: 14.131, height: 13.6045 },
  { src: "/brand/palmonas-o.svg", width: 14.2858, height: 13.8436 },
  { src: "/brand/palmonas-n.svg", width: 11.3781, height: 13.6045 },
  { src: "/brand/palmonas-a2.svg", width: 13.8596, height: 13.6045 },
  { src: "/brand/palmonas-s.svg", width: 10.1423, height: 13.8342 },
] as const;

function PalmonasLogo() {
  return (
    <span className="flex items-center gap-[5.62px]" role="img" aria-label="Palmonas">
      {palmonasLetters.map((letter) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={letter.src} src={letter.src} alt="" width={letter.width} height={letter.height} />
      ))}
    </span>
  );
}

function MenuIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <path d="M3 4.5h12M3 9h12M3 13.5h12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function Shell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { pages, activeMember, setActiveUser, accessState } = useCms();
  const [ready, setReady] = useState(false);
  const acting = activeMember();
  const [menuOpen, setMenuOpen] = useState(true);
  const editingSlug = pathname.startsWith("/admin/pages/") ? decodeURIComponent(pathname.split("/")[3] ?? "") : "";
  const editingPage = editingSlug ? pages.find((page) => page.slug === editingSlug) : undefined;
  const editingPlatform = editingPage ? pagePlatform(editingPage) : null;
  const pagesActive = pathname === "/admin" || pathname === "/admin/app" || editingPlatform !== null;
  const [pagesOpen, setPagesOpen] = useState(pagesActive);

  useEffect(() => {
    if (pagesActive) setPagesOpen(true);
  }, [pagesActive]);

  useEffect(() => {
    const session = readSession();
    if (!session) {
      router.replace("/login");
      return;
    }
    setActiveUser(session);
    setReady(true);
    // Sign-in is read once. setActiveUser changes identity on every store update.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router]);

  return (
    <div className="flex h-screen min-h-0 overflow-hidden bg-canvas text-ink contain-paint">
      <aside className={`flex shrink-0 flex-col bg-sidebar text-stone-200 ${menuOpen ? "w-60" : "w-14"}`}>
        <div className={`flex items-start gap-2 ${menuOpen ? "px-3 pt-5" : "justify-center px-2 pt-4"}`}>
          {menuOpen ? (
            <div className="min-w-0 flex-1 px-2 pt-2 pb-4">
              <PalmonasLogo />
              <p className="mt-2 text-[11px] tracking-[0.18em] text-stone-400 uppercase">Content studio</p>
            </div>
          ) : null}
          <button
            type="button"
            aria-expanded={menuOpen}
            aria-controls="cms-menu"
            aria-label={menuOpen ? "Hide menu" : "Show menu"}
            onClick={() => setMenuOpen((open) => !open)}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-lg text-stone-200 hover:bg-white/10"
          >
            <MenuIcon />
          </button>
        </div>
        {menuOpen ? (
        <>
        <nav id="cms-menu" className="flex flex-col gap-1 px-3" aria-label="CMS">
          <button
            type="button"
            aria-expanded={pagesOpen}
            aria-controls="pages-menu"
            onClick={() => setPagesOpen((open) => !open)}
            className={`flex items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm transition ${
              pagesActive ? "bg-white/10 text-white" : "text-stone-300 hover:bg-white/5 hover:text-white"
            }`}
          >
            Pages
            <Chevron open={pagesOpen} />
          </button>
          {pagesOpen ? (
            <div id="pages-menu" className="flex flex-col gap-1">
              {pageLinks.map((link) => {
                const active = pathname === link.href || editingPlatform === link.platform;
                return (
                  <Link
                    key={link.platform}
                    href={link.href}
                    className={`rounded-lg py-2.5 pr-3 pl-8 text-sm transition ${
                      active ? "bg-white/10 text-white" : "text-stone-300 hover:bg-white/5 hover:text-white"
                    }`}
                    aria-current={active ? "page" : undefined}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </div>
          ) : null}
          {links.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-lg px-3 py-2.5 text-sm transition ${
                  active ? "bg-white/10 text-white" : "text-stone-300 hover:bg-white/5 hover:text-white"
                }`}
                aria-current={active ? "page" : undefined}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto border-t border-white/10 px-5 pt-4 pb-16">
          {(() => {
            const access = accessState();
            const person = access.users.find((user) => user.id === access.activeUserId);
            const role = person ? roleFor(access, person) : null;
            if (!person) return null;
            return (
              <div className="min-w-0">
                <p className="truncate text-sm text-white">{person.name}</p>
                <p className="mt-0.5 truncate text-xs text-stone-400">{person.email}</p>
                <p className="mt-1 text-xs text-stone-400">{role?.name ?? acting.role}</p>
              </div>
            );
          })()}
          <button
            type="button"
            onClick={() => {
              clearSession();
              window.location.assign("/login");
            }}
            className="mt-3 text-xs font-medium text-stone-300 underline-offset-2 hover:text-white hover:underline"
          >
            Sign out
          </button>
        </div>
        </>
        ) : null}
      </aside>
      <div className="min-h-0 min-w-0 flex-1 overflow-hidden">{ready ? children : null}</div>
    </div>
  );
}

export function AdminShell({ children }: { children: ReactNode }) {
  return (
    <CmsProvider>
      <Shell>{children}</Shell>
    </CmsProvider>
  );
}
