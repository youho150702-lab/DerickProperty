#!/usr/bin/env node
/**
 * Adds gentle animations:
 *  - sections fade and lift in as you scroll (Reveal component)
 *  - listing and article cards lift and their photo zooms slightly on hover
 *  - CSS classes for a slow hero-photo zoom and a hero text fade-in (you add 2 class names by hand, see below)
 * Run from the project root:   node add-animations.js
 * Every file it edits is saved as <name>.bak first. A step is skipped (and explained) if the file
 * does not look like the original, so it never guesses.
 */
const fs = require("fs");
const path = require("path");

if (!fs.existsSync("package.json") || !fs.existsSync("src")) {
  console.error("Run this from the project root (the folder with package.json and src).");
  process.exit(1);
}

const REVEAL = `"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Fades and lifts its content into place the first time it scrolls into view.
 * Respects "reduce motion" settings. The lift is removed once shown, so the content
 * never keeps a CSS transform (this keeps full-screen popups such as the gallery working).
 */
export function Reveal({
  children,
  delay = 0,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number; // milliseconds
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -6% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: shown ? \`\${delay}ms\` : "0ms" }}
      className={\`transition-all duration-700 ease-out motion-reduce:transition-none \${
        shown ? "opacity-100" : "translate-y-6 opacity-0"
      } \${className}\`}
    >
      {children}
    </div>
  );
}
`;
const CSS = `
/* --- animations (added by add-animations.js) --- */
@keyframes heroZoom {
  from { transform: scale(1.08); }
  to { transform: scale(1); }
}
@keyframes fadeUp {
  from { opacity: 0; transform: translateY(18px); }
  to { opacity: 1; transform: none; }
}
.hero-zoom { animation: heroZoom 14s ease-out both; }
.fade-up { animation: fadeUp 0.9s ease-out both; }
@media (prefers-reduced-motion: reduce) {
  .hero-zoom, .fade-up { animation: none; }
}
`;

function backup(file) {
  fs.copyFileSync(file, file + ".bak");
}

// 1. Reveal component (new file)
const revealPath = "src/components/Reveal.tsx";
if (fs.existsSync(revealPath)) {
  console.log("skipped (exists)   " + revealPath);
} else {
  fs.writeFileSync(revealPath, REVEAL, "utf8");
  console.log("created            " + revealPath);
}

// 2. CSS keyframes (append once)
const cssPath = "src/app/globals.css";
if (!fs.existsSync(cssPath)) {
  console.log("SKIPPED " + cssPath + " (not found)");
} else {
  const css = fs.readFileSync(cssPath, "utf8");
  if (css.includes("add-animations.js")) {
    console.log("skipped (already)  " + cssPath);
  } else {
    backup(cssPath);
    fs.writeFileSync(cssPath, css.replace(/\s*$/, "\n") + CSS, "utf8");
    console.log("appended           " + cssPath);
  }
}

// 3. Section reveal in src/components/detail/shared.tsx
const sharedPath = "src/components/detail/shared.tsx";
if (!fs.existsSync(sharedPath)) {
  console.log("SKIPPED " + sharedPath + " (not found)");
} else {
  let src = fs.readFileSync(sharedPath, "utf8");
  if (src.includes("<Reveal>")) {
    console.log("skipped (already)  " + sharedPath);
  } else {
    const start = src.indexOf("export function Section(");
    const end = start === -1 ? -1 : src.indexOf("\n}\n", start);
    let ok = false;
    if (start !== -1 && end !== -1) {
      const fn = src.slice(start, end + 3);
      const open = '<section id={id} className="scroll-mt-6">';
      const close = "    </section>";
      if (fn.split(open).length === 2 && fn.split(close).length === 2) {
        const patched = fn.replace(open, open + "\n      <Reveal>").replace(close, "      </Reveal>\n" + close);
        backup(sharedPath);
        src = 'import { Reveal } from "../Reveal";\n' + src.slice(0, start) + patched + src.slice(end + 3);
        fs.writeFileSync(sharedPath, src, "utf8");
        ok = true;
        console.log("patched            " + sharedPath);
      }
    }
    if (!ok) {
      console.log("SKIPPED " + sharedPath + " (Section looks different). Manual: wrap what is inside <section> in <Reveal> ... </Reveal> and add: import { Reveal } from \"../Reveal\";");
    }
  }
}

// 4. Card hover in ListingCard and ArticleCard
for (const file of ["src/components/ListingCard.tsx", "src/components/ArticleCard.tsx"]) {
  if (!fs.existsSync(file)) {
    console.log("SKIPPED " + file + " (not found)");
    continue;
  }
  let src = fs.readFileSync(file, "utf8");
  if (src.includes("group-hover:scale-105") && src.includes("hover:-translate-y-1")) {
    console.log("skipped (already)  " + file);
    continue;
  }
  const a = "transition-shadow hover:shadow-xl";
  const b = 'className="object-cover" />';
  if (src.split(a).length === 2 && src.split(b).length === 2) {
    backup(file);
    src = src
      .replace(a, "transition-all duration-300 hover:-translate-y-1 hover:shadow-xl")
      .replace(b, 'className="object-cover transition-transform duration-500 group-hover:scale-105" />');
    fs.writeFileSync(file, src, "utf8");
    console.log("patched            " + file);
  } else {
    console.log("SKIPPED " + file + " (looks different). Manual: add  hover:-translate-y-1 transition-all duration-300  to the card link and  transition-transform duration-500 group-hover:scale-105  to the photo.");
  }
}

console.log(`
Last step, by hand (2 tiny edits in src/components/detail/shared.tsx, inside DetailShell):
  1) On the hero photo:   className="object-cover"      ->  className="object-cover hero-zoom"
  2) On the hero text box: <div className="relative mx-auto max-w-6xl px-5 py-16 md:py-24">
                           add  fade-up  at the end of its className.
Then run npm run build.`);
