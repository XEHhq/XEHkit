import type { ReactNode } from "react";
import Link from "next/link";

export type HeroCta = { label: string; href: string };

export type HeroProps = {
  /** Display headline. One or two short sentences. */
  headline: string;
  /** Supporting line under the headline. Keep it under 90 characters. */
  subheadline?: string;
  /** Filled pill. The primary action. */
  primaryCta?: HeroCta;
  /** Outlined pill. The quieter action next to the primary. */
  secondaryCta?: HeroCta;
  /**
   * Visual slot rendered on the right side, below the fold on small
   * screens. Pass a product mock, an illustration, or a figure. The
   * component frames nothing by itself, so your visual owns its own
   * styling.
   */
  visual?: ReactNode;
  /**
   * Background layer rendered behind everything, for artwork and
   * gradients. When omitted, a built-in atmospheric gradient is used
   * on the dark tone and the page background on the light tone.
   */
  background?: ReactNode;
  /**
   * Text scheme. `dark` is light text for dark, atmospheric
   * backgrounds (the default). `light` is dark text for light
   * backgrounds.
   */
  tone?: "dark" | "light";
};

const sky =
  "radial-gradient(120% 90% at 85% -10%, #8fd0ff 0%, rgba(143,208,255,0) 55%)," +
  "radial-gradient(90% 70% at 8% 110%, #0d3b66 0%, rgba(13,59,102,0) 60%)," +
  "linear-gradient(180deg, #1f6fb8 0%, #2f8fd4 38%, #57a9e0 72%, #7cc0ee 100%)";

/**
 * Full-height marketing hero with a display headline, a supporting
 * line, pill calls to action, and a visual slot. Structure and scale
 * follow the modern fintech hero pattern: a wide display headline on a
 * single line where it fits, and a split row underneath with the copy
 * on the left and the visual on the right.
 */
export function Hero({
  headline,
  subheadline,
  primaryCta,
  secondaryCta,
  visual,
  background,
  tone = "dark",
}: HeroProps) {
  const dark = tone === "dark";

  const headlineColor = dark ? "text-white" : "text-ink";
  const subColor = dark ? "text-white/85" : "text-soft";
  const primaryCtaCls = dark
    ? "bg-[#111111] text-white hover:bg-black"
    : "bg-invert text-on-invert hover:bg-invert-hover";
  const secondaryCtaCls = dark
    ? "border border-white/40 text-white hover:bg-white/10"
    : "border border-line text-ink hover:bg-raise";

  return (
    <section
      className={`relative overflow-hidden ${dark ? "" : "bg-page"}`}
      style={dark && !background ? { background: sky } : undefined}
    >
      {background ? (
        <div aria-hidden className="absolute inset-0">
          {background}
        </div>
      ) : null}
      <div className="relative mx-auto flex min-h-[34rem] w-full max-w-[62.5rem] flex-col justify-center px-6 py-20 sm:min-h-[40rem] lg:min-h-[42rem] lg:px-0">
        <h1
          className={`font-body text-[clamp(2.75rem,6vw,5.25rem)] font-normal leading-[1.02] tracking-[-0.02em] ${headlineColor}`}
        >
          {headline}
        </h1>
        <div className="mt-8 flex flex-col gap-10 lg:mt-10 lg:flex-row lg:items-start lg:justify-between lg:gap-16">
          <div className="max-w-xs">
            {subheadline ? (
              <p className={`text-lg leading-6 ${subColor}`}>{subheadline}</p>
            ) : null}
            {(primaryCta || secondaryCta) && (
              <div className="mt-7 flex flex-wrap items-center gap-3">
                {primaryCta ? (
                  <Link
                    href={primaryCta.href}
                    className={`inline-flex h-[42px] items-center rounded-full px-6 text-base font-medium leading-[22px] transition-colors ${primaryCtaCls}`}
                  >
                    {primaryCta.label}
                  </Link>
                ) : null}
                {secondaryCta ? (
                  <Link
                    href={secondaryCta.href}
                    className={`inline-flex h-[42px] items-center rounded-full px-6 text-base font-medium leading-[22px] transition-colors ${secondaryCtaCls}`}
                  >
                    {secondaryCta.label}
                  </Link>
                ) : null}
              </div>
            )}
          </div>
          {visual ? (
            <div className="flex shrink-0 justify-start lg:justify-end lg:pb-2">
              {visual}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
