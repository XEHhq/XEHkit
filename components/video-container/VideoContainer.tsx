"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type Renditions = {
  small?: string;
  medium?: string;
  large?: string;
};

export type VideoContainerProps = {
  /** Explicit video URL. Overrides the renditions picker entirely. */
  src?: string;
  /** Viewport-aware source picker used when no explicit src is given. */
  renditions?: Renditions;
  /** Poster image URL. */
  poster?: string;
  /** Eyebrow line above the heading. */
  eyebrow?: string;
  /** Section heading. Rendered as an h2. */
  heading?: string;
  /** Supporting paragraph under the heading. */
  body?: string;
  autoPlay?: boolean;
  muted?: boolean;
  loop?: boolean;
  playsInline?: boolean;
  /** Show the zoom toggle button. Defaults to true. */
  zoomable?: boolean;
};

function pickRendition(renditions: Renditions): string | null {
  const width = window.innerWidth;
  const connection = (
    navigator as Navigator & {
      connection?: { saveData?: boolean; effectiveType?: string };
    }
  ).connection;
  if (connection?.saveData || (connection?.effectiveType && connection.effectiveType !== "4g")) {
    return renditions.small ?? renditions.medium ?? renditions.large ?? null;
  }
  if (width < 640) return renditions.small ?? renditions.medium ?? renditions.large ?? null;
  if (width < 1024) return renditions.medium ?? renditions.large ?? renditions.small ?? null;
  return renditions.large ?? renditions.medium ?? renditions.small ?? null;
}

/**
 * Video container with scroll-driven reveal and a zoom toggle.
 *
 * The frame scales from 0.55 to 1 and fades in as it approaches the
 * viewport center, driven by requestAnimationFrame on scroll. The video
 * plays only while on screen. Pressing the zoom button (or clicking the
 * frame) expands the video full screen over a dark backdrop. Press ESC,
 * click the backdrop, or press the same button to unzoom. Reduced motion
 * pins the scale at 1 and skips the animation entirely.
 */
export function VideoContainer({
  src,
  renditions,
  poster,
  eyebrow,
  heading,
  body,
  autoPlay = true,
  muted = true,
  loop = true,
  playsInline = true,
  zoomable = true,
}: VideoContainerProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(src ?? null);
  const [zoomed, setZoomed] = useState(false);

  // Pick the rendition once the viewport is known. Runs on the client only.
  useEffect(() => {
    if (src) {
      setVideoUrl(src);
      return;
    }
    if (!renditions) return;
    setVideoUrl(pickRendition(renditions));
  }, [src, renditions]);

  // Scroll-scale reveal, pinned at full size for reduced motion.
  useEffect(() => {
    const frame = frameRef.current;
    const video = videoRef.current;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reduced) {
      if (frame) {
        frame.style.transform = "scale(1)";
        frame.style.opacity = "1";
      }
      return;
    }

    let raf = 0;
    const update = () => {
      raf = 0;
      if (!frame) return;

      const rect = frame.getBoundingClientRect();
      const vh = window.innerHeight;
      const center = rect.top + rect.height / 2;
      const range = vh / 2 + rect.height / 2;
      const progress = Math.min(
        1,
        Math.max(0, 1 - Math.abs(center - vh / 2) / range)
      );

      frame.style.transform = `scale(${0.55 + 0.45 * progress})`;
      frame.style.opacity = String(0.35 + 0.65 * progress);
    };

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);

    // Play only while the video is on screen.
    let observer: IntersectionObserver | undefined;
    if (video) {
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              video.play().catch(() => {});
            } else {
              video.pause();
            }
          }
        },
        { threshold: 0.1 }
      );
      observer.observe(video);
    }

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      observer?.disconnect();
    };
  }, [videoUrl]);

  // Zoom handling: lock body scroll, close on ESC and on backdrop click.
  const closeZoom = useCallback(() => setZoomed(false), []);
  const openZoom = useCallback(() => {
    if (zoomable) setZoomed(true);
  }, [zoomable]);

  useEffect(() => {
    if (!zoomed) return;
    document.documentElement.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setZoomed(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [zoomed]);

  const video = (
    <video
      ref={videoRef}
      className="aspect-video w-full object-cover"
      src={videoUrl || undefined}
      poster={poster}
      autoPlay={autoPlay}
      muted={muted}
      loop={loop}
      playsInline={playsInline}
    />
  );

  return (
    <section aria-label={heading || "Video"} className="border-t border-line">
      <div className="container-site py-20">
        {eyebrow ? (
          <p className="font-primary text-xs uppercase tracking-[0.3em] text-muted">
            {eyebrow}
          </p>
        ) : null}
        {heading ? (
          <h2 className="display-2 font-primary mt-4 text-ink">{heading}</h2>
        ) : null}
        {body ? (
          <p className="mt-4 max-w-md leading-relaxed text-muted">{body}</p>
        ) : null}

        <div
          ref={frameRef}
          className="r-frame will-change-transform relative mt-12 overflow-hidden border border-line"
        >
          {video}
          {zoomable ? (
            <button
              type="button"
              onClick={openZoom}
              aria-label="Zoom video to fill the screen"
              className="r-button absolute right-4 top-4 inline-flex h-11 w-11 cursor-pointer items-center justify-center border border-on-invert-soft/30 bg-invert/60 text-on-invert backdrop-blur-sm transition-colors hover:bg-invert"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
                <path d="M15 3h6v6" />
                <path d="M9 21H3v-6" />
                <path d="M21 3l-7 7" />
                <path d="M3 21l7-7" />
              </svg>
            </button>
          ) : null}
        </div>
      </div>

      {/* Full-screen zoomed view */}
      {zoomed && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={heading || "Video"}
          className="fixed inset-0 z-50 flex items-center justify-center bg-invert/90 p-4 sm:p-8"
          onClick={closeZoom}
        >
          <div
            className="relative w-full max-w-6xl overflow-hidden r-frame border border-invert-line"
            onClick={(event) => event.stopPropagation()}
          >
            <video
              className="aspect-video w-full object-contain bg-invert"
              src={videoUrl || undefined}
              poster={poster}
              autoPlay
              muted={muted}
              loop={loop}
              playsInline
              controls
            />
            <button
              type="button"
              onClick={closeZoom}
              autoFocus
              aria-label="Unzoom video"
              className="r-button absolute right-4 top-4 inline-flex h-11 w-11 cursor-pointer items-center justify-center border border-on-invert-soft/30 bg-invert/70 text-on-invert backdrop-blur-sm transition-colors hover:bg-invert"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
                <path d="M4 14h6v6" />
                <path d="M20 10h-6V4" />
                <path d="M14 10l7-7" />
                <path d="M3 21l7-7" />
              </svg>
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
