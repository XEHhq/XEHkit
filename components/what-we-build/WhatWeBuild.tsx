export type BuildItem = {
  /** Short name of the area, such as "Linux systems". */
  title: string;
  /** One or two sentences describing the work. */
  body: string;
};

export type WhatWeBuildProps = {
  /** Eyebrow line above the heading. Defaults to "What we build". */
  eyebrow?: string;
  /** Section heading. */
  heading: string;
  /** Lead paragraph under the heading. Accepts plain text or rich content. */
  lead: React.ReactNode;
  items: BuildItem[];
};

/**
 * What-we-build section: one lead paragraph plus a grid of numbered items.
 * Pure layout component, no state, no effects.
 */
export function WhatWeBuild({
  eyebrow = "What we build",
  heading,
  lead,
  items,
}: WhatWeBuildProps) {
  return (
    <section aria-labelledby="what-we-build-heading" className="border-t border-line">
      <div className="container-site py-20">
        <p className="font-primary text-xs uppercase tracking-[0.3em] text-muted">
          {eyebrow}
        </p>
        <h2 id="what-we-build-heading" className="display-2 font-primary mt-4 text-ink">
          {heading}
        </h2>
        <p className="mt-4 max-w-2xl leading-relaxed text-muted">{lead}</p>

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {items.map((item, i) => (
            <div
              key={item.title}
              className="r-card border border-line p-6 transition-colors hover:bg-chip"
            >
              <p className="font-primary text-xs text-faint">
                {String(i + 1).padStart(2, "0")}
              </p>
              <h3 className="font-primary mt-6 text-sm text-ink">
                {item.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                {item.body}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
