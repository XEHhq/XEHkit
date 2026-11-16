"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export type NavItem = { label: string; href: string };

export type NavbarProps = {
  /** Brand name rendered next to the optional logo. */
  brand: string;
  /** Where the brand mark points. Defaults to "/". */
  brandHref?: string;
  /** Logo image source. Pass an absolute path or a URL. Nothing renders when omitted. */
  logo?: string;
  /** Small pill rendered next to the brand, such as an edition tag like "hq". */
  brandTag?: string;
  /** Navigation items. Keep them to one short word each. */
  items: NavItem[];
  /** Extra tools rendered on the right island. Use this for toggles and icon buttons. */
  tools?: React.ReactNode;
  /**
   * GitLab URL rendered as an outbound link with a corner arrow.
   * Leave it unset to hide the link.
   */
  gitlabUrl?: string;
  /** Label for the GitLab link. Defaults to "GitLab". */
  gitlabLabel?: string;
  /**
   * Lock page scroll while the mobile sheet is open. Defaults to true,
   * which suits a page navbar. Pass false when the navbar is embedded in
   * a frame on someone else's page, so the embed never freezes the
   * host page's scroll.
   */
  lockScroll?: boolean;
};

function CornerArrow({ className = "h-3 w-3" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 12 12"
      fill="none"
      aria-hidden
      className={className}
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M2 10 10 2M4 2h6v6" />
    </svg>
  );
}

const island =
  "r-card flex h-[46px] items-center border border-line bg-surface-glass shadow-sm backdrop-blur";

// Pull the "#id" part out of an href so the active state can follow clicks.
function hashFromHref(href: string) {
  const i = href.indexOf("#");
  return i === -1 ? "" : href.slice(i);
}

/**
 * Floating pill navbar with separated brand, links, and tools islands.
 * The links island hides below 1024px and becomes a full-screen sheet
 * below the header, with body scroll locked while it is open unless
 * lockScroll is false.
 */
export function Navbar({
  brand,
  brandHref = "/",
  logo,
  brandTag,
  items,
  tools,
  gitlabUrl,
  gitlabLabel = "GitLab",
  lockScroll = true,
}: NavbarProps) {
  const pathname = usePathname();
  const [hash, setHash] = useState("");
  const [open, setOpen] = useState(false);

  // Keep the active link in sync with in-page anchor clicks, including
  // next/link client navigations that never fire hashchange.
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const anchor = (event.target as HTMLElement).closest?.(
        `a[href^="${brandHref === "/" ? "/#" : `${brandHref}#`}"], a[href^="#"]`
      );
      if (anchor) setHash(hashFromHref(anchor.getAttribute("href") || ""));
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [brandHref]);

  useEffect(() => {
    const syncHash = () => setHash(window.location.hash);
    syncHash();
    window.addEventListener("hashchange", syncHash);
    window.addEventListener("popstate", syncHash);
    return () => {
      window.removeEventListener("hashchange", syncHash);
      window.removeEventListener("popstate", syncHash);
    };
  }, []);

  // Close the sheet on route change.
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // Lock body scroll while the sheet is open, when the host page allows it.
  useEffect(() => {
    if (!lockScroll) return;
    document.documentElement.style.overflow = open ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [open, lockScroll]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const current = pathname + hash;
  const isActive = (href: string) =>
    href.startsWith("#") ? pathname === "/" && hash === href : current === href;

  return (
    <header className="fixed inset-x-0 top-4 z-50">
      <nav
        className="container-site flex items-center justify-between gap-3"
        aria-label="Primary"
      >
        {/* Brand island */}
        <Link
          href={brandHref}
          aria-label={`${brand} home`}
          className={`${island} shrink-0 gap-2.5 px-4`}
        >
          {logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={logo}
              alt=""
              aria-hidden
              className="r-small h-5 w-5 border border-line"
            />
          ) : null}
          <span className="font-primary text-sm tracking-wide text-ink">
            {brand}
          </span>
          {brandTag ? (
            <span className="r-small inline-flex items-center border border-line bg-chip px-1.5 py-0.5">
              <span className="font-primary text-[0.6rem] uppercase leading-none tracking-[0.2em] text-muted">
                {brandTag}
              </span>
            </span>
          ) : null}
        </Link>

        {/* Links island, hidden below 1024px */}
        <div
          className={`${island} hidden gap-1 px-2 lg:flex`}
          aria-label="Sections"
        >
          {items.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "location" : undefined}
                className={`r-pill px-3.5 py-1.5 text-xs transition-colors ${
                  active ? "bg-invert text-on-invert" : "text-muted hover:text-ink"
                }`}
              >
                <span className="font-primary">{item.label}</span>
              </Link>
            );
          })}
        </div>

        {/* Tools island */}
        <div className={`${island} shrink-0 gap-1 px-2`}>
          {tools}
          {gitlabUrl ? (
            <a
              href={gitlabUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="r-pill inline-flex items-center gap-1.5 px-3 py-1.5 text-xs text-soft transition-colors hover:text-ink"
            >
              <span className="font-primary">{gitlabLabel}</span>
              <CornerArrow />
            </a>
          ) : null}
          <button
            type="button"
            onClick={() => setOpen(open ? false : true)}
            className="r-pill flex h-9 w-9 items-center justify-center text-ink transition-colors hover:bg-raise lg:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="xehkit-mobile-sheet"
          >
            <svg
              viewBox="0 0 16 16"
              aria-hidden
              className="h-4 w-4"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            >
              {open ? (
                <>
                  <path d="M3 3l10 10" />
                  <path d="M13 3L3 13" />
                </>
              ) : (
                <>
                  <path d="M2 5h12" />
                  <path d="M2 8h12" />
                  <path d="M2 11h12" />
                </>
              )}
            </svg>
          </button>
        </div>
      </nav>

      {/* Full-width sheet below 1024px */}
      {open && (
        <div
          id="xehkit-mobile-sheet"
          className="fixed inset-x-0 bottom-0 top-[5.25rem] z-40 flex flex-col bg-surface px-6 pb-10 pt-6 lg:hidden"
        >
          <nav aria-label="Mobile" className="flex flex-col">
            {items.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  aria-current={active ? "location" : undefined}
                  className={`flex items-baseline gap-4 border-b border-line py-4 font-primary text-lg ${
                    active ? "text-ink" : "text-muted"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            {gitlabUrl ? (
              <a
                href={gitlabUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 border-b border-line py-4 font-primary text-lg text-muted"
              >
                {gitlabLabel}
                <CornerArrow className="h-4 w-4" />
              </a>
            ) : null}
          </nav>
        </div>
      )}
    </header>
  );
}
