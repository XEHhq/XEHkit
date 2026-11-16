"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useId, useRef, useState } from "react";

export type MegaNavLink = { label: string; href: string };
export type MegaNavGroup = { heading: string; links: MegaNavLink[] };
export type MegaNavMenu = {
  /** Top-level trigger label, one or two words. */
  label: string;
  /** Featured row above the columns, such as "Discover Products". */
  featured?: { label: string; href: string };
  /** Up to 4 link groups, rendered as columns. */
  columns: MegaNavGroup[];
};

export type MegaNavProps = {
  brand: string;
  brandHref?: string;
  logo?: string;
  menus: MegaNavMenu[];
  loginLabel?: string;
  loginHref?: string;
  signupLabel?: string;
  signupHref?: string;
  /**
   * Text scheme. `dark` is light text for dark, atmospheric
   * backgrounds (the default). `light` is dark text for light
   * backgrounds.
   */
  tone?: "dark" | "light";
  /**
   * Lock page scroll while the mobile sheet is open. Defaults to true.
   * Pass false when the nav is embedded in a frame on someone else's
   * page, so the embed never freezes the host page's scroll.
   */
  lockScroll?: boolean;
};

function ArrowRight({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      aria-hidden
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M2.5 8h11M9.5 4l4 4-4 4" />
    </svg>
  );
}

/**
 * Marketing nav with hover/focus mega menus. Top-level items are
 * buttons with aria-expanded; the panel is a full-width, rounded,
 * blurred sheet with a featured row and grouped columns of links.
 * Opens on hover and focus, closes on Escape, on outside pointer
 * down, and on route change. Below 1024px the whole nav collapses
 * into a full-screen sheet.
 */
export function MegaNav({
  brand,
  brandHref = "/",
  logo,
  menus,
  loginLabel = "Log in",
  loginHref = "/login",
  signupLabel = "Sign up",
  signupHref = "/signup",
  tone = "dark",
  lockScroll = true,
}: MegaNavProps) {
  const dark = tone === "dark";
  const pathname = usePathname();
  const panelId = useId();
  const rootRef = useRef<HTMLElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const triggerRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const closeTimer = useRef<number | null>(null);
  const [open, setOpen] = useState<number | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);

  const openMenu = useCallback((index: number) => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    closeTimer.current = null;
    setOpen(index);
  }, []);

  const scheduleClose = useCallback(() => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setOpen(null), 160);
  }, []);

  // Close menus and the sheet on route change.
  useEffect(() => {
    setOpen(null);
    setSheetOpen(false);
  }, [pathname]);

  useEffect(
    () => () => {
      if (closeTimer.current) window.clearTimeout(closeTimer.current);
    },
    []
  );

  // Escape closes the panel or the sheet and returns focus to its trigger.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (sheetOpen) {
        setSheetOpen(false);
        return;
      }
      if (open !== null) {
        triggerRefs.current[open]?.focus();
        setOpen(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [sheetOpen, open]);

  // Outside pointer down closes the open panel.
  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(null);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, []);

  // Lock body scroll while the mobile sheet is open, when allowed.
  useEffect(() => {
    if (!lockScroll) return;
    document.documentElement.style.overflow = sheetOpen ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [sheetOpen, lockScroll]);

  const text = dark ? "text-white" : "text-ink";
  const triggerBase = dark
    ? "text-white hover:bg-black/15"
    : "text-soft hover:bg-black/5 hover:text-ink";
  const triggerOpen = dark ? "bg-black/15 text-white" : "bg-black/5 text-ink";
  const signupCls = dark
    ? "bg-white text-black hover:bg-white/90"
    : "bg-invert text-on-invert hover:bg-invert-hover";
  const loginCls = dark
    ? "text-white hover:bg-black/15"
    : "text-ink hover:bg-black/5";
  const panelCls = dark
    ? "border-white/10 bg-black/55 text-white shadow-2xl backdrop-blur-2xl"
    : "border-line bg-white/85 text-ink shadow-2xl backdrop-blur-2xl";
  const groupHeadingCls = dark
    ? "text-[12px] font-medium leading-[18px] text-white/55"
    : "text-[12px] font-medium leading-[18px] text-muted";
  const linkCls = dark
    ? "-mx-2 block rounded-lg px-2 py-1.5 text-[15px] leading-6 text-white/85 transition-colors hover:bg-white/10 hover:text-white"
    : "-mx-2 block rounded-lg px-2 py-1.5 text-[15px] leading-6 text-soft transition-colors hover:bg-black/5 hover:text-ink";
  const featuredCls = dark
    ? "inline-flex items-center gap-2 text-base font-medium leading-6 text-white hover:gap-3 transition-all"
    : "inline-flex items-center gap-2 text-base font-medium leading-6 text-ink hover:gap-3 transition-all";
  const activeMenu = open !== null ? menus[open] : null;

  return (
    <header ref={rootRef} className="relative z-40 w-full">
      {/* Left cluster: brand and triggers. Actions stay pinned right. */}
      <div className="mx-auto hidden h-[4.5rem] w-full max-w-[62.5rem] items-center justify-between gap-2 px-4 sm:px-6 lg:flex lg:px-0">
        <div className="flex items-center gap-8">
          <Link
            href={brandHref}
            aria-label={`${brand} home`}
            className={`flex items-center gap-2.5 font-primary text-lg tracking-wide ${text}`}
          >
            {logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={logo} alt="" aria-hidden className="h-6 w-6" />
            ) : null}
            <span>{brand}</span>
          </Link>

          {/* Triggers and their panel, one hover region */}
          <nav aria-label="Primary" className="flex items-center gap-1">
            {menus.map((menu, index) => (
              <div
                key={menu.label}
                onMouseEnter={() => openMenu(index)}
                onMouseLeave={scheduleClose}
              >
                <button
                  type="button"
                  ref={(el) => {
                    triggerRefs.current[index] = el;
                  }}
                  aria-expanded={open === index}
                  aria-controls={panelId}
                  onClick={() => setOpen(open === index ? null : index)}
                  onFocus={() => openMenu(index)}
                  className={`rounded-full px-5 py-2 text-base font-medium leading-[22px] transition-colors ${
                    open === index ? triggerOpen : triggerBase
                  }`}
                >
                  {menu.label}
                </button>
              </div>
            ))}
          </nav>

          {/* Mega panel, tab-reachable after the last trigger */}
          {activeMenu ? (
            <div
              ref={panelRef}
              id={panelId}
              role="region"
              aria-label={`${activeMenu.label} menu`}
              onMouseEnter={() => openMenu(open as number)}
              onMouseLeave={scheduleClose}
              className={`absolute left-1/2 top-full z-40 mt-3 w-[min(62.5rem,calc(100vw-3rem))] -translate-x-1/2 rounded-3xl border p-6 sm:p-7 ${panelCls}`}
            >
              {activeMenu.featured ? (
                <Link href={activeMenu.featured.href} className={featuredCls}>
                  {activeMenu.featured.label}
                  <ArrowRight />
                </Link>
              ) : null}
              <div className="mt-6 grid grid-cols-2 gap-x-6 gap-y-6 md:grid-cols-3 xl:grid-cols-4">
                {activeMenu.columns.map((column) => (
                  <div key={column.heading}>
                    <h3 className={groupHeadingCls}>{column.heading}</h3>
                    <ul className="mt-2 space-y-0.5">
                      {column.links.map((link) => (
                        <li key={link.href}>
                          <Link href={link.href} className={linkCls}>
                            {link.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>

        <div className="flex shrink-0 items-center gap-2">
            <Link
              href={loginHref}
              className={`rounded-full px-6 py-2.5 text-base font-medium leading-[22px] transition-colors ${loginCls}`}
            >
              {loginLabel}
            </Link>
            <Link
              href={signupHref}
              className={`rounded-full px-6 py-2.5 text-base font-medium leading-[22px] transition-colors ${signupCls}`}
            >
              {signupLabel}
            </Link>
          </div>
      </div>

      {/* Mobile bar */}
      <div className="flex h-16 items-center justify-between px-5 lg:hidden">
        <Link
          href={brandHref}
          aria-label={`${brand} home`}
          className={`flex items-center gap-2 font-primary text-lg tracking-wide ${text}`}
        >
          {logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logo} alt="" aria-hidden className="h-6 w-6" />
          ) : null}
          <span>{brand}</span>
        </Link>
        <div className="flex items-center gap-2">
          <Link
            href={signupHref}
            className={`rounded-full px-4 py-2 text-sm font-medium ${signupCls}`}
          >
            {signupLabel}
          </Link>
          <button
            type="button"
            onClick={() => setSheetOpen((value) => !value)}
            className={`flex h-10 w-10 items-center justify-center rounded-full transition-colors ${loginCls}`}
            aria-label={sheetOpen ? "Close menu" : "Open menu"}
            aria-expanded={sheetOpen}
            aria-controls="xehkit-mega-sheet"
          >
            <svg
              viewBox="0 0 16 16"
              aria-hidden
              className="h-4 w-4"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            >
              {sheetOpen ? (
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
      </div>

      {/* Mobile sheet */}
      {sheetOpen ? (
        <div
          id="xehkit-mega-sheet"
          className="fixed inset-x-0 bottom-0 top-16 z-40 overflow-y-auto bg-surface px-6 pb-10 pt-6 lg:hidden"
        >
          <nav aria-label="Mobile" className="flex flex-col gap-8">
            {menus.map((menu) => (
              <div key={menu.label}>
                <p className="font-primary text-[11px] uppercase tracking-[0.2em] text-muted">
                  {menu.label}
                </p>
                {menu.featured ? (
                  <Link
                    href={menu.featured.href}
                    onClick={() => setSheetOpen(false)}
                    className="mt-2 inline-flex items-center gap-2 text-base font-medium text-ink"
                  >
                    {menu.featured.label}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                ) : null}
                {menu.columns.map((column) => (
                  <div key={column.heading} className="mt-3">
                    <p className="text-[12px] font-medium leading-[18px] text-muted">
                      {column.heading}
                    </p>
                    <ul className="mt-1.5 flex flex-col divide-y divide-line">
                      {column.links.map((link) => (
                        <li key={link.href}>
                          <Link
                            href={link.href}
                            onClick={() => setSheetOpen(false)}
                            className="block py-2.5 text-base text-soft"
                          >
                            {link.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            ))}
            <Link
              href={loginHref}
              onClick={() => setSheetOpen(false)}
              className="block rounded-full border border-line px-6 py-3 text-center text-base font-medium text-ink"
            >
              {loginLabel}
            </Link>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
