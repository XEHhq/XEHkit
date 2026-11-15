"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type Person = {
  name: string;
  role: string;
  /** Portrait image source. Prefer a square crop, same size for everyone. */
  image: string;
  /** Outbound profile link. Rendered under the bio. */
  href: string;
  /** Small label above the name, such as a discipline. */
  label: string;
  /** One or two sentences about the person. */
  body: string;
  /** Intrinsic size of the portrait for layout stability. Optional. */
  width?: number;
  height?: number;
};

export type PeopleCardProps = {
  heading: string;
  /** Eyebrow line above the heading. */
  eyebrow?: string;
  members: Person[];
  /** Milliseconds per portrait before the card rolls on. Defaults to 4000. */
  rollMs?: number;
};

/**
 * The people behind the work card. One half of the frame holds the
 * portraits, the other holds the info. Portraits auto-advance on a timer;
 * hovering or focusing the portrait half pauses it. A vertical handle on
 * the portrait edge scrolls manually, and swiping the portrait upward
 * rolls to the next person. The info follows along.
 */
export function PeopleCard({
  heading,
  eyebrow,
  members,
  rollMs = 4000,
}: PeopleCardProps) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const startY = useRef<number | null>(null);
  const member = members[index];

  const next = useCallback(() => {
    setIndex((current) => (current + 1) % members.length);
  }, [members.length]);

  const previous = useCallback(() => {
    setIndex((current) => (current - 1 + members.length) % members.length);
  }, [members.length]);

  // Auto-advance. Re-arms on every index change (manual or automatic) so
  // the timer never fires right after a manual scroll. Hover or focus
  // pauses it; leaving re-arms a full interval.
  useEffect(() => {
    if (paused) return;
    const id = window.setTimeout(() => {
      setIndex((current) => (current + 1) % members.length);
    }, rollMs);
    return () => window.clearTimeout(id);
  }, [index, paused, members.length, rollMs]);

  const onPointerDown = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      // Buttons and links inside the frame need their own pointer events,
      // or the capture below would steal clicks from the scroll handle.
      const target = event.target instanceof Element ? event.target : null;
      if (target && target.closest("button, a")) return;
      startY.current = event.clientY;
      event.currentTarget.setPointerCapture(event.pointerId);
    },
    []
  );

  const onPointerUp = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      if (startY.current === null) return;
      const delta = event.clientY - startY.current;
      startY.current = null;
      if (delta < -24) next();
      else if (delta > 24) previous();
    },
    [next, previous]
  );

  return (
    <section aria-labelledby="people-card-heading" className="border-t border-line">
      <div className="container-site py-24">
        {eyebrow ? (
          <p className="font-primary text-xs uppercase tracking-[0.3em] text-muted">
            {eyebrow}
          </p>
        ) : null}
        <h2 id="people-card-heading" className="display-2 font-primary mt-4 text-ink">
          {heading}
        </h2>

        <div className="r-frame mt-12 grid overflow-hidden border border-line md:grid-cols-2">
          <div
            className="relative aspect-square select-none touch-pan-y cursor-grab active:cursor-grabbing border-b border-line md:border-b-0 md:border-r"
            role="group"
            aria-label="Team portraits, auto-scrolling, swipe up to see the next portrait"
            tabIndex={0}
            onPointerDown={onPointerDown}
            onPointerUp={onPointerUp}
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onFocus={() => setPaused(true)}
            onBlur={() => setPaused(false)}
            onKeyDown={(event) => {
              if (event.key === "ArrowUp" || event.key === "ArrowRight") next();
              if (event.key === "ArrowDown" || event.key === "ArrowLeft") previous();
            }}
          >
            {members.map((person, i) => (
              <div
                key={person.name}
                className={`absolute inset-0 transition-opacity duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  i === index ? "opacity-100" : "pointer-events-none opacity-0"
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={person.image}
                  alt={i === index ? `${person.name}, ${person.role}` : ""}
                  aria-hidden={i !== index}
                  width={person.width}
                  height={person.height}
                  loading="lazy"
                  className={`absolute inset-0 h-full w-full object-cover object-top grayscale transition-[filter,transform] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    i === index ? "grayscale-0" : "grayscale"
                  }`}
                />
              </div>
            ))}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-invert/70 via-transparent to-transparent"
            />

            {/* Vertical scroll handle: previous, position ticks, next */}
            <div
              className="absolute right-5 top-1/2 flex -translate-y-1/2 flex-col items-center gap-3"
              role="group"
              aria-label="Scroll team portraits"
            >
              <button
                type="button"
                onClick={previous}
                aria-label="Previous person"
                className="r-button inline-flex h-11 w-11 cursor-pointer items-center justify-center border border-on-invert-soft/30 bg-invert/60 text-on-invert backdrop-blur-sm transition-colors hover:bg-invert"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
                  <path d="M6 15l6-6 6 6" />
                </svg>
              </button>
              <div className="flex flex-col items-center gap-1.5" aria-hidden="true">
                {members.map((person, i) => (
                  <span
                    key={person.name}
                    className={`w-1 rounded-full transition-all duration-500 ${
                      i === index ? "h-7 bg-on-invert" : "h-2.5 bg-on-invert/30"
                    }`}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={next}
                aria-label="Next person"
                className="r-button inline-flex h-11 w-11 cursor-pointer items-center justify-center border border-on-invert-soft/30 bg-invert/60 text-on-invert backdrop-blur-sm transition-colors hover:bg-invert"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
                  <path d="M6 9l6 6 6-6" />
                </svg>
              </button>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-10 p-8 md:p-12">
            <div className="fade-in">
              <p
                className="font-primary text-xs uppercase tracking-[0.25em] text-faint"
                key={`label-${member.name}`}
              >
                {member.label}
              </p>
              <p
                className="display-3 font-primary mt-3 text-ink"
                key={`name-${member.name}`}
              >
                {member.name}
              </p>
              <p className="mt-2 text-lg text-muted" key={`role-${member.name}`}>
                {member.role}
              </p>
              <p className="mt-6 max-w-md leading-relaxed text-muted" key={`body-${member.name}`}>
                {member.body}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
              <a
                href={member.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-1.5 text-sm font-primary text-ink transition-colors hover:text-muted"
              >
                {member.name.split(" ")[0]}
                <span aria-hidden className="inline-block transition-transform duration-200 group-hover:translate-x-0.5">
                  &rarr;
                </span>
              </a>
              <div className="flex items-center gap-2" role="group" aria-label="Team member selector">
                {members.map((person, i) => (
                  <button
                    key={person.name}
                    type="button"
                    onClick={() => setIndex(i)}
                    aria-label={`Show ${person.name}`}
                    aria-pressed={i === index}
                    className={`h-2 cursor-pointer rounded-full transition-all ${
                      i === index ? "w-6 bg-invert" : "w-2 bg-line"
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
