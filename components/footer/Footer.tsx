import Link from "next/link";

export type FooterLink = { label: string; href: string };
export type FooterColumn = { title: string; links: FooterLink[] };

export type FooterProps = {
  /** Brand name in the top-left block and in the giant wordmark. */
  brand: string;
  /** Brand symbol shown next to the name. Pass an absolute path or URL. */
  logo?: string;
  /** Short brand description. */
  description: string;
  /** Link columns. Two to four read best. */
  columns: FooterColumn[];
  /** Legal links row, such as Terms, Privacy, and Security. */
  legalLinks: FooterLink[];
  /** Outbound org link rendered in the legal row. */
  gitlabUrl?: string;
  /** Label for the outbound link. Defaults to "GitLab". */
  gitlabLabel?: string;
  /** Tagline above the giant wordmark. */
  tagline?: string;
  /** Copyright owner. Defaults to {brand}. */
  copyrightName?: string;
};

/**
 * Footer with brand block, nav columns, tagline, giant wordmark, and a
 * legal row with the current year. Pure layout component, no client state.
 */
export function Footer({
  brand,
  logo,
  description,
  columns,
  legalLinks,
  gitlabUrl,
  gitlabLabel = "GitLab",
  tagline,
  copyrightName,
}: FooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-line">
      <div className="container-site pt-16">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-4">
          <div className="max-w-sm">
            <div className="flex items-center gap-2.5">
              {logo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={logo}
                  alt=""
                  aria-hidden
                  className="r-small h-5 w-5 border border-line"
                />
              ) : null}
              <span className="font-primary text-sm text-ink">{brand}</span>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-muted">
              {description}
            </p>
          </div>

          {columns.map((column) => (
            <nav
              key={column.title}
              className="flex flex-col gap-3"
              aria-label={`Footer ${column.title}`}
            >
              <p className="font-primary text-xs uppercase tracking-[0.25em] text-faint">
                {column.title}
              </p>
              {column.links.map((link) => (
                <Link
                  key={`${column.title}-${link.href}-${link.label}`}
                  href={link.href}
                  className="text-sm text-muted transition-colors hover:text-ink"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          ))}
        </div>

        {tagline ? (
          <p className="mt-14 text-sm text-muted">{tagline}</p>
        ) : null}

        <div className="overflow-hidden" aria-hidden>
          <p className="display-1 font-primary mt-6 whitespace-nowrap text-ink">
            {brand}
          </p>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-line py-8">
          <p className="text-sm text-muted">
            &copy; {year} {copyrightName ?? brand}. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-5">
            {legalLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-sm text-muted transition-colors hover:text-ink"
              >
                {link.label}
              </Link>
            ))}
            {gitlabUrl ? (
              <a
                href={gitlabUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-muted transition-colors hover:text-ink"
              >
                {gitlabLabel}
              </a>
            ) : null}
          </div>
        </div>
      </div>
    </footer>
  );
}
