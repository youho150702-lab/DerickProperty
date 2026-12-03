#!/usr/bin/env node
/**
 * Replaces the photo gallery with a slider: big photos you can swipe or step through with arrows,
 * a "4 / 11" counter, an "Images are for reference only." caption and a "See all photos" grid.
 * It is used automatically by new project, subsale and rental pages that have an `images` list.
 *
 * Run from the project root (folder with package.json and src):
 *   node update-gallery.js
 * The old file is saved as Gallery.tsx.bak first.
 */
const fs = require("fs");
const path = require("path");

if (!fs.existsSync("package.json") || !fs.existsSync("src")) {
  console.error("Run this from the project root (the folder with package.json and src).");
  process.exit(1);
}

const rel = "src/components/Gallery.tsx";
const content = `"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";

interface Props {
  images: string[];
  alt: string;
  caption?: string;
}

const GAP = 16; // px, matches gap-4

function Chevron({ dir }: { dir: "left" | "right" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
      <path d={dir === "left" ? "M15 18l-6-6 6-6" : "M9 18l6-6-6-6"} />
    </svg>
  );
}

export function Gallery({ images, alt, caption = "Images are for reference only." }: Props) {
  const scroller = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [grid, setGrid] = useState(false);
  const [open, setOpen] = useState<number | null>(null);
  const total = images.length;

  const stepSize = () => {
    const first = scroller.current?.firstElementChild as HTMLElement | null | undefined;
    return first ? first.offsetWidth + GAP : 0;
  };

  const onScroll = useCallback(() => {
    const el = scroller.current;
    if (!el) return;
    const step = stepSize();
    if (!step) return;
    const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4;
    setIndex(atEnd ? total - 1 : Math.min(total - 1, Math.round(el.scrollLeft / step)));
  }, [total]);

  const slide = (dir: 1 | -1) => {
    scroller.current?.scrollBy({ left: dir * stepSize(), behavior: "smooth" });
  };

  const stepLightbox = useCallback(
    (d: number) => setOpen((i) => (i === null ? i : (i + d + total) % total)),
    [total]
  );

  // Keyboard support and page-scroll lock while a viewer is open
  useEffect(() => {
    if (open === null && !grid) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (open !== null) setOpen(null);
        else setGrid(false);
      }
      if (open !== null && e.key === "ArrowRight") stepLightbox(1);
      if (open !== null && e.key === "ArrowLeft") stepLightbox(-1);
    };
    window.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, grid, stepLightbox]);

  const circle =
    "flex h-10 w-10 items-center justify-center rounded-full border border-white/30 text-white transition-colors hover:bg-white/10 disabled:opacity-30 disabled:hover:bg-transparent";

  return (
    <>
      <div className="rounded-2xl bg-slate-900 p-4 sm:p-6">
        {total > 1 && (
          <div className="flex items-center justify-end gap-3">
            <button type="button" onClick={() => slide(-1)} disabled={index === 0} className={circle} aria-label="Previous photo">
              <Chevron dir="left" />
            </button>
            <span className="min-w-[3.5rem] text-center text-sm tracking-widest text-slate-300">
              {index + 1} / {total}
            </span>
            <button type="button" onClick={() => slide(1)} disabled={index === total - 1} className={circle} aria-label="Next photo">
              <Chevron dir="right" />
            </button>
          </div>
        )}

        <div
          ref={scroller}
          onScroll={onScroll}
          className="mt-4 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {images.map((src, i) => (
            <button
              key={\`\${src}-\${i}\`}
              type="button"
              onClick={() => setOpen(i)}
              className={\`relative aspect-[4/3] shrink-0 snap-start overflow-hidden rounded-lg bg-slate-800 \${
                total > 1 ? "w-[85%] sm:w-[72%]" : "w-full"
              }\`}
              aria-label={\`Enlarge photo \${i + 1} of \${total}\`}
            >
              <Image src={src} alt={\`\${alt} photo \${i + 1}\`} fill sizes="(min-width:1024px) 560px, 85vw" className="object-cover" />
            </button>
          ))}
        </div>

        <div className="mt-4 flex items-center justify-between gap-4 text-sm text-slate-400">
          <p>{caption}</p>
          {total > 1 && (
            <button type="button" onClick={() => setGrid(true)} className="shrink-0 font-semibold text-white hover:text-amber-300">
              See all {total} photos &rarr;
            </button>
          )}
        </div>
      </div>

      {grid && (
        <div role="dialog" aria-modal="true" aria-label="All photos" className="fixed inset-0 z-[60] overflow-y-auto bg-slate-900/95 p-5">
          <div className="mx-auto max-w-6xl">
            <div className="flex items-center justify-between">
              <p className="font-display text-2xl font-semibold text-white">All {total} photos</p>
              <button type="button" onClick={() => setGrid(false)} className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-slate-900">
                Close
              </button>
            </div>
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {images.map((src, i) => (
                <button
                  key={\`\${src}-\${i}\`}
                  type="button"
                  onClick={() => setOpen(i)}
                  className="relative aspect-[4/3] overflow-hidden rounded-lg bg-slate-800"
                  aria-label={\`Enlarge photo \${i + 1} of \${total}\`}
                >
                  <Image src={src} alt={\`\${alt} photo \${i + 1}\`} fill sizes="(min-width:1024px) 280px, 50vw" className="object-cover transition-transform hover:scale-105" />
                </button>
              ))}
            </div>
            <p className="mt-6 text-sm text-slate-400">{caption}</p>
          </div>
        </div>
      )}

      {open !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={\`Photo \${open + 1} of \${total}\`}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/90 p-4"
          onClick={() => setOpen(null)}
        >
          <div className="relative h-[80vh] w-full max-w-5xl" onClick={(e) => e.stopPropagation()}>
            <Image src={images[open]} alt={\`\${alt} photo \${open + 1}\`} fill sizes="100vw" className="object-contain" />
          </div>
          <p className="absolute left-4 top-5 text-sm text-slate-300">
            {open + 1} / {total}
          </p>
          <button type="button" onClick={() => setOpen(null)} className="absolute right-4 top-4 rounded-full bg-white px-4 py-2 text-sm font-semibold text-slate-900">
            Close
          </button>
          {total > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  stepLightbox(-1);
                }}
                className="absolute left-4 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white text-slate-900"
                aria-label="Previous photo"
              >
                <Chevron dir="left" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  stepLightbox(1);
                }}
                className="absolute right-4 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white text-slate-900"
                aria-label="Next photo"
              >
                <Chevron dir="right" />
              </button>
            </>
          )}
        </div>
      )}
    </>
  );
}
`;

if (fs.existsSync(rel)) {
  fs.copyFileSync(rel, rel + ".bak");
  console.log("backed up  " + rel + ".bak");
}
fs.mkdirSync(path.dirname(rel), { recursive: true });
fs.writeFileSync(rel, content, "utf8");
console.log("written    " + rel);
console.log("\nDone. Run npm run dev to check, then npm run build.");
