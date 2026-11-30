#!/usr/bin/env node
/**
 * Upgrades the Articles section (tables, FAQ, table of contents, author box, related projects)
 * and adds the Trybe Residences review article (saved as a DRAFT).
 *
 * Run from the project root (the folder that contains package.json and src):
 *   node update-articles.js
 *
 * Files that already exist are backed up as <name>.bak before being replaced.
 * IMPORTANT: if you already wrote your own articles inside src/data/articles.ts,
 * copy them from the .bak file into the new file afterwards.
 */
const fs = require("fs");
const path = require("path");

if (!fs.existsSync("package.json") || !fs.existsSync("src")) {
  console.error("Run this from the project root (the folder with package.json and src).");
  process.exit(1);
}

const files = {
  "src/app/articles/[slug]/page.tsx": `import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FaqAccordion } from "@/components/FaqAccordion";
import { JsonLd } from "@/components/JsonLd";
import { ListingCard } from "@/components/ListingCard";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { allListings, toSummary } from "@/data";
import {
  allArticles,
  formatDate,
  getArticle,
  readingMinutes,
  slugify,
  type ArticleBlock,
} from "@/data/articles";
import { AGENT, SITE_NAME, SITE_URL } from "@/lib/constants";
import { faqSchema } from "@/lib/seo";

export const dynamicParams = false;

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return allArticles().map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const a = getArticle(slug);
  if (!a) return {};
  const url = \`\${SITE_URL}/articles/\${a.slug}\`;
  return {
    title: a.title,
    description: a.excerpt,
    keywords: a.keywords,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      url,
      title: a.title,
      description: a.excerpt,
      locale: "en_MY",
      publishedTime: a.publishedAt,
      images: a.coverImage ? [{ url: a.coverImage }] : undefined,
    },
    twitter: {
      card: a.coverImage ? "summary_large_image" : "summary",
      title: a.title,
      description: a.excerpt,
    },
  };
}

function Block({ b }: { b: ArticleBlock }) {
  switch (b.type) {
    case "h2":
      return (
        <h2 id={slugify(b.text)} className="mt-14 scroll-mt-6 font-display text-2xl font-semibold text-slate-900 md:text-3xl">
          {b.text}
        </h2>
      );
    case "h3":
      return <h3 className="mt-8 font-display text-xl font-semibold text-slate-900">{b.text}</h3>;
    case "p":
      return <p className="mt-5 leading-relaxed">{b.text}</p>;
    case "ul":
      return (
        <ul className="mt-5 list-disc space-y-2 pl-6">
          {b.items.map((i) => (
            <li key={i}>{i}</li>
          ))}
        </ul>
      );
    case "image":
      return (
        <figure className="mt-8">
          <div className="relative aspect-[16/9] overflow-hidden rounded-xl bg-slate-100">
            <Image src={b.src} alt={b.alt} fill sizes="(min-width:768px) 720px, 100vw" className="object-cover" />
          </div>
        </figure>
      );
    case "table":
      return (
        <div className="mt-6 overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full min-w-[520px] text-left text-sm">
            <thead className="bg-slate-50 text-slate-900">
              <tr>
                {b.headers.map((h, i) => (
                  <th key={i} className="px-4 py-3 font-semibold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {b.rows.map((row, i) => (
                <tr key={i}>
                  {row.map((cell, j) => (
                    <td key={j} className={\`px-4 py-3 align-top \${j === 0 ? "font-medium text-slate-900" : ""}\`}>
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case "callout":
      return (
        <aside className="mt-8 rounded-2xl border-l-4 border-amber-600 bg-amber-50 p-5">
          {b.title && <p className="font-semibold text-slate-900">{b.title}</p>}
          <p className={b.title ? "mt-1" : ""}>{b.text}</p>
        </aside>
      );
    case "cta":
      return (
        <div className="mt-8">
          <WhatsAppButton message={b.message} size="lg">
            {b.label}
          </WhatsAppButton>
        </div>
      );
  }
}

export default async function ArticlePage({ params }: Params) {
  const { slug } = await params;
  const a = getArticle(slug);
  if (!a) notFound();

  const url = \`\${SITE_URL}/articles/\${a.slug}\`;
  const author = a.author ?? AGENT.name;
  const image = a.coverImage
    ? a.coverImage.startsWith("http")
      ? a.coverImage
      : \`\${SITE_URL}\${a.coverImage}\`
    : undefined;
  const headings = a.body.filter((b): b is { type: "h2"; text: string } => b.type === "h2");
  const related = allListings()
    .filter((l) => a.relatedListingSlugs?.includes(l.slug))
    .map(toSummary);

  const schema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: a.title,
    description: a.excerpt,
    datePublished: a.publishedAt,
    dateModified: a.updatedAt ?? a.publishedAt,
    image,
    author: { "@type": "Person", name: author },
    publisher: { "@type": "Organization", name: SITE_NAME },
    mainEntityOfPage: url,
  };

  return (
    <main>
      <JsonLd data={schema} />
      {a.faqs?.length ? <JsonLd data={faqSchema(a.faqs)} /> : null}

      <section className="bg-slate-900 text-white">
        <div className="mx-auto max-w-3xl px-5 py-14 md:py-20">
          <nav aria-label="Breadcrumb" className="text-sm text-slate-300">
            <Link href="/" className="hover:text-white">Home</Link>
            {" > "}
            <Link href="/articles" className="hover:text-white">Articles</Link>
          </nav>
          <p className="mt-6 text-sm font-semibold text-amber-300">{a.category}</p>
          <h1 className="mt-3 font-display text-3xl font-semibold leading-tight md:text-5xl">{a.title}</h1>
          <p className="mt-5 text-sm text-slate-300">
            By {author}
            {AGENT.registration ? \`, \${AGENT.registration}\` : ""} · {formatDate(a.publishedAt)}
            {a.updatedAt ? \` (updated \${formatDate(a.updatedAt)})\` : ""} · {readingMinutes(a)} min read
          </p>
        </div>
      </section>

      <article className="mx-auto max-w-3xl px-5 py-12">
        {a.coverImage && (
          <div className="relative mb-8 aspect-[16/9] overflow-hidden rounded-2xl bg-slate-100">
            <Image src={a.coverImage} alt={a.title} fill priority sizes="(min-width:768px) 720px, 100vw" className="object-cover" />
          </div>
        )}

        {headings.length > 2 && (
          <nav aria-label="On this page" className="rounded-2xl border border-slate-200 p-5">
            <p className="font-semibold text-slate-900">On this page</p>
            <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm">
              {headings.map((h) => (
                <li key={h.text}>
                  <a href={\`#\${slugify(h.text)}\`} className="hover:text-amber-700">
                    {h.text}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        )}

        {a.body.map((b, i) => (
          <Block key={i} b={b} />
        ))}

        {a.faqs?.length ? (
          <section className="mt-14">
            <h2 id="faq" className="scroll-mt-6 font-display text-2xl font-semibold text-slate-900 md:text-3xl">
              Frequently asked questions
            </h2>
            <div className="mt-6">
              <FaqAccordion faqs={a.faqs} />
            </div>
          </section>
        ) : null}

        <section className="mt-14 rounded-2xl border border-slate-200 p-6">
          <p className="text-sm text-slate-500">Written by</p>
          <p className="mt-1 font-display text-xl font-semibold text-slate-900">{author}</p>
          <p className="text-sm text-slate-500">{AGENT.registration}</p>
          <p className="mt-3 text-sm">
            Licensed real estate negotiator. Prices, packages and rules change, so confirm the latest details before you
            buy or rent.
          </p>
        </section>

        <div className="mt-10 rounded-2xl bg-slate-900 p-8 text-white">
          <h2 className="font-display text-2xl font-semibold">Have a question about this?</h2>
          <p className="mt-2 text-slate-300">Message us on WhatsApp and we will help you.</p>
          <div className="mt-5">
            <WhatsAppButton message={\`Hi, I read your article "\${a.title}" on your website and I have a question.\`}>
              Ask on WhatsApp
            </WhatsAppButton>
          </div>
        </div>
      </article>

      {related.length ? (
        <section className="mx-auto max-w-6xl px-5 pb-16">
          <h2 className="font-display text-2xl font-semibold text-slate-900 md:text-3xl">Projects in this article</h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((s) => (
              <ListingCard key={\`\${s.type}-\${s.slug}\`} s={s} />
            ))}
          </div>
        </section>
      ) : null}
    </main>
  );
}
`,

  "src/data/articles.ts": `import { fmtRM } from "@/lib/constants";
import { bedroomRange, sizeRange } from "./index";
import { newProjects } from "./new-projects";
import type { Faq, NewProjectListing } from "./types";

/**
 * ARTICLES
 * To add one: copy a whole object into the \`samples\` list (or write a new builder), change the values.
 * \`slug\` must be unique (lowercase, dashes). \`published: false\` = visible only in \`npm run dev\` (DRAFT badge).
 *
 * Body blocks you can use:
 *   { type: "h2", text: "Section heading" }            (h2 headings also build the "On this page" list)
 *   { type: "h3", text: "Smaller heading" }
 *   { type: "p", text: "A paragraph." }
 *   { type: "ul", items: ["Point one", "Point two"] }
 *   { type: "image", src: "/image/my-photo.jpg", alt: "What the photo shows" }
 *   { type: "table", headers: ["A", "B"], rows: [["1", "2"], ["3", "4"]] }
 *   { type: "callout", title: "Optional title", text: "A highlighted note." }
 *   { type: "cta", label: "Ask on WhatsApp", message: "Pre-filled WhatsApp message" }
 */
export type ArticleBlock =
  | { type: "h2"; text: string }
  | { type: "h3"; text: string }
  | { type: "p"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "image"; src: string; alt: string }
  | { type: "table"; headers: string[]; rows: string[][] }
  | { type: "callout"; title?: string; text: string }
  | { type: "cta"; label: string; message: string };

export interface Article {
  slug: string;
  published: boolean;
  title: string;
  excerpt: string; // also the SEO meta description, keep under ~160 characters
  category: string; // e.g. "Project Review", "Buying Guide", "Area Guide"
  publishedAt: string; // YYYY-MM-DD
  updatedAt?: string; // YYYY-MM-DD
  author?: string; // defaults to AGENT.name
  coverImage?: string; // "/image/xxx.jpg" in /public, or an https URL
  keywords: string[];
  body: ArticleBlock[];
  faqs?: Faq[]; // shown as an accordion and sent to Google as FAQ data
  relatedListingSlugs?: string[]; // listings (new project / subsale / rent) shown as cards under the article
}

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

/** Illustration only: monthly instalment for a loan of \`margin\` x price. */
function monthlyInstalment(price: number, margin = 0.9, years = 35, annualRate = 0.04): number {
  const loan = price * margin;
  const r = annualRate / 12;
  const n = years * 12;
  return Math.round((loan * r) / (1 - Math.pow(1 + r, -n)));
}

const MAINTENANCE_PSF = 0.42; // RM per sq.ft. for Trybe, sinking fund included

/* ------------------------------------------------------------------ */
/*  Trybe Residences review, built from the data in new-projects.ts    */
/*  so the prices and sizes always match the project page.             */
/* ------------------------------------------------------------------ */

function buildTrybeReview(p: NewProjectListing): Article {
  const fromPrice = Math.min(...p.units.map((u) => u.priceFrom));
  const lrt = p.connectivity?.find((c) => c.highlight) ?? p.connectivity?.[0];
  const walk = lrt ? lrt.distance : "a short";
  const sizes = sizeRange(p.units);
  const beds = bedroomRange(p.units);

  const facts: string[][] = [
    ["Developer", p.developer],
    ["Architect", p.architect],
    ["Address", p.address],
    ["Type", p.propertyType],
    ["Tenure / title", \`\${p.tenure ?? ""} | \${p.landTitle}\`],
    ["Land size", p.landSize],
    ["Towers and units", p.towers],
    ["Units per floor / lifts", \`\${p.density} | \${p.lifts}\`],
    ["Built-up", \`\${sizes} (\${beds})\`],
    ["Starting price", \`From \${fmtRM(fromPrice)}\`],
    ["Maintenance fee", p.maintenanceFee],
    ["Expected completion", p.completion],
    ...(p.greenCert ? [["Green certification", p.greenCert]] : []),
  ];

  const layoutRows = p.units.map((u) => [
    u.name,
    \`\${u.sizeSqft} sq.ft.\`,
    \`\${u.bedrooms} bed, \${u.bathrooms} bath\`,
    u.carparks,
    \`From \${fmtRM(u.priceFrom)}\`,
    u.bedrooms >= 3
      ? "A small family that wants a third room"
      : "A couple, two friends sharing, or a buyer who wants two bathrooms",
  ]);

  const costRows = p.units.map((u) => {
    const fee = Math.round(u.sizeSqft * MAINTENANCE_PSF);
    return [
      u.name,
      fmtRM(u.priceFrom),
      fmtRM(Math.round(u.priceFrom * 0.9)),
      \`about \${fmtRM(monthlyInstalment(u.priceFrom))}\`,
      \`about \${fmtRM(fee)}\`,
    ];
  });

  const nearbyRows = (p.connectivity ?? []).map((c) => [c.distance, c.mode, c.place]);
  const cheapest = p.units.find((u) => u.priceFrom === fromPrice) ?? p.units[0];

  const askMsg = \`Hi, I read your Trybe Residences review on your website. Could you send me the E-Brochure, floor plans and latest price list?\`;

  return {
    slug: "trybe-residences-subang-jaya-review",
    published: false, // <- review the facts below, then change to true
    title: \`Trybe Residences @ SJ7 Review: \${p.tenure ?? ""} From \${fmtRM(fromPrice)}\`.replace("  ", " "),
    excerpt: \`Trybe Residences @ SJ7 review: \${p.tenure?.toLowerCase()} serviced apartment by Sime Darby Property, \${sizes}, from \${fmtRM(fromPrice)}, \${walk} walk to USJ 7 LRT & BRT.\`,
    category: "Project Review",
    publishedAt: "2026-11-30",
    coverImage: p.images?.[0],
    keywords: [
      "Trybe Residences review",
      "Trybe Residences SJ7",
      "SJ7 Subang Jaya",
      "USJ 7 serviced apartment",
      "freehold apartment Subang Jaya",
      "Sime Darby Property Subang Jaya",
    ],
    relatedListingSlugs: [p.slug],
    body: [
      { type: "h2", text: "Quick answer: who is Trybe Residences for?" },
      {
        type: "p",
        text: \`Trybe suits a buyer who wants freehold, a train within walking distance and a well-known developer behind the building, and who is not in a hurry. The USJ 7 LRT and BRT interchange is about \${walk} on foot, and the expected completion is \${p.completion}. The trade-off is time: you wait several years for the keys, and the area around the project is still being built.\`,
      },
      {
        type: "callout",
        title: "In one line",
        text: \`\${p.tenure} \${p.propertyType.toLowerCase()} by Sime Darby Property in USJ 7, Subang Jaya, from \${fmtRM(fromPrice)}.\`,
      },

      { type: "h2", text: "Our view" },
      { type: "h3", text: "Who it suits" },
      {
        type: "ul",
        items: [
          "Buyers who want freehold within a short walk of the LRT and BRT",
          "Couples or small families working in Subang Jaya, Sunway or along the Kelana Jaya line",
          "Buyers who like flexible layouts and can wait until " + p.completion,
          "Investors looking at a rental location near colleges and medical centres (rental returns are not guaranteed)",
        ],
      },
      { type: "h3", text: "Think twice if" },
      {
        type: "ul",
        items: [
          "You need to move in before " + p.completion,
          "You compare mainly on the lowest price per square foot",
          "You drive everywhere and do not need the train",
        ],
      },

      { type: "h2", text: "Project facts" },
      { type: "table", headers: ["Item", "Detail"], rows: facts },
      {
        type: "p",
        text: "Details come from the developer's materials and can change. Always confirm against the Sale and Purchase Agreement before you sign.",
      },

      { type: "h2", text: "About the developer" },
      {
        type: "p",
        text: \`Trybe is developed by \${p.developer} and designed by \${p.architect}. It sits in the SJ7 Township masterplan, and the project carries a \${p.greenCert ?? "green building"} rating. Ask for the full facility list and the facility floor plan at the sales gallery.\`,
      },

      { type: "h2", text: "What is near Trybe Residences?" },
      {
        type: "table",
        headers: ["Distance", "How", "Place"],
        rows: nearbyRows,
      },
      {
        type: "p",
        text: "A train-first address is the main reason to buy here. If you will drive to work every day anyway, compare other projects before paying for the walk to the interchange. Expect construction and busy traffic around the area while it is being developed.",
      },

      { type: "h2", text: "Which layout suits you?" },
      {
        type: "table",
        headers: ["Type", "Size", "Rooms", "Car parks", "Starting price", "Who it suits"],
        rows: layoutRows,
      },
      {
        type: "p",
        text: \`For most couples we suggest looking at \${p.units[0].name} first (\${p.units[0].sizeSqft} sq.ft., \${p.units[0].bedrooms} bedrooms, \${p.units[0].bathrooms} bathrooms). Choose \${p.units[p.units.length - 1].name} only after checking that each bedroom fits your furniture on the floor plan.\`,
      },
      {
        type: "callout",
        title: "Ask at the viewing",
        text: "Which walls in your layout can be removed, and what do the strata rules say about changing them? Does your unit come with one or two car parks? How far has the walkway to the LRT progressed?",
      },

      { type: "h2", text: "Monthly cost: an illustration" },
      {
        type: "p",
        text: "The figures below are only an illustration. They assume a loan of 90% of the starting price, 35 years and 4% interest a year. Your real instalment depends on your bank's approval, interest rate and margin of finance.",
      },
      {
        type: "table",
        headers: ["Type", "Starting price", "Loan (90%)", "Monthly instalment", "Maintenance fee (RM0.42 psf)"],
        rows: costRows,
      },
      {
        type: "p",
        text: "Utilities, insurance and taxes come on top. Speak to your bank or a financial adviser before you commit; we are not a financial adviser.",
      },

      { type: "h2", text: "Pros and cons" },
      {
        type: "table",
        headers: ["Pros", "Cons"],
        rows: [
          [
            \`About \${walk} walk to the USJ 7 LRT and BRT interchange\`,
            \`Completion expected only in \${p.completion}\`,
          ],
          [
            \`\${p.tenure} title from a master developer\`,
            "Starting price per square foot can be higher than some leasehold launches nearby",
          ],
          [
            "Two bathrooms from the 2-bedroom layout",
            \`Maintenance fee of RM\${MAINTENANCE_PSF.toFixed(2)} psf is higher than some older projects\`,
          ],
          [
            "Flexible layouts with removable walls",
            "The surrounding area is still under development",
          ],
        ],
      },
      {
        type: "p",
        text: \`Trybe is worth the premium if the train and freehold are your reasons for buying. If they are not, compare cheaper projects before you decide. The starting \${cheapest.name} at \${fmtRM(cheapest.priceFrom)} is a good place to begin.\`,
      },

      { type: "h2", text: "How to view Trybe Residences" },
      {
        type: "p",
        text: "WhatsApp us for the E-Brochure, floor plans, the latest price list and to arrange a viewing. Prices and packages change, so ask for the current version.",
      },
      { type: "cta", label: "Get E-Brochure & Price List", message: askMsg },
    ],
    faqs: [
      {
        question: "Where is Trybe Residences?",
        answer: \`\${p.address}. The USJ 7 LRT and BRT interchange is about \${walk} on foot.\`,
      },
      {
        question: "What is the starting price of Trybe Residences?",
        answer: \`The starting price is \${fmtRM(fromPrice)} (\${cheapest.name}, \${cheapest.sizeSqft} sq.ft.). Final nett price depends on the unit, floor and the package. WhatsApp for the latest price list.\`,
      },
      {
        question: "What layouts are available?",
        answer: p.units
          .map((u) => \`\${u.name}: \${u.sizeSqft} sq.ft., \${u.bedrooms} bedrooms, \${u.bathrooms} bathrooms, from \${fmtRM(u.priceFrom)}\`)
          .join(". ") + ".",
      },
      {
        question: "Is Trybe Residences freehold?",
        answer: \`Yes. It is \${p.tenure?.toLowerCase()} on \${p.landTitle.toLowerCase()}.\`,
      },
      {
        question: "When will Trybe Residences be completed?",
        answer: \`The expected completion is \${p.completion}. Refer to your Sale and Purchase Agreement for the official delivery date.\`,
      },
      {
        question: "What is the maintenance fee?",
        answer: \`\${p.maintenanceFee}. That is roughly \${p.units.map((u) => \`\${fmtRM(Math.round(u.sizeSqft * MAINTENANCE_PSF))} a month for \${u.name}\`).join(" and ")}.\`,
      },
      {
        question: "Is Trybe Residences worth buying?",
        answer:
          "It suits buyers who want freehold within walking distance of an LRT and BRT interchange and who can wait for completion. Think twice if you need to move in sooner or compare mainly on price per square foot. Do your own due diligence before buying.",
      },
    ],
  };
}

const trybe = newProjects.find((p) => p.slug === "trybe-residences-sj7-subang-jaya");

/* ------------------------------------------------------------------ */
/*  Sample articles (drafts). Copy one to start a new article.         */
/* ------------------------------------------------------------------ */

const samples: Article[] = [
  {
    slug: "sample-subsale-buying-checklist",
    published: false,
    title: "SAMPLE: Subsale buying checklist (replace me)",
    excerpt:
      "Sample article. Replace this with a short summary of under 160 characters that tells readers what they will learn.",
    category: "Buying Guide",
    publishedAt: "2026-11-29",
    keywords: ["subsale checklist", "buying subsale property Malaysia"],
    body: [
      { type: "p", text: "This is a sample article. Replace every block with your own writing." },
      { type: "h2", text: "Things to check before you view" },
      { type: "ul", items: ["Replace this point", "Replace this point too", "Add as many points as you need"] },
      { type: "h2", text: "Questions to ask the owner" },
      { type: "p", text: "Write a paragraph here. Keep paragraphs short so they are easy to read on a phone." },
    ],
  },
];

export const articles: Article[] = [...(trybe ? [buildTrybeReview(trybe)] : []), ...samples];

/* ------------------------------------------------------------------ */
/*  Lookups and formatting                                             */
/* ------------------------------------------------------------------ */

const isVisible = (a: Article) => a.published || process.env.NODE_ENV !== "production";

/** Visible articles, newest first. */
export function allArticles(): Article[] {
  return articles.filter(isVisible).sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

export function getArticle(slug: string): Article | undefined {
  return allArticles().find((a) => a.slug === slug);
}

function blockText(b: ArticleBlock): string {
  switch (b.type) {
    case "ul":
      return b.items.join(" ");
    case "table":
      return [...b.headers, ...b.rows.flat()].join(" ");
    case "image":
      return "";
    case "cta":
      return b.label;
    default:
      return b.text;
  }
}

export function readingMinutes(a: Article): number {
  const words = a.body.map(blockText).join(" ").split(/\\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

export const slugify = (text: string) =>
  text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
`,

};

for (const [rel, content] of Object.entries(files)) {
  if (fs.existsSync(rel)) {
    fs.copyFileSync(rel, rel + ".bak");
    console.log("backed up  " + rel + ".bak");
  }
  fs.mkdirSync(path.dirname(rel), { recursive: true });
  fs.writeFileSync(rel, content, "utf8");
  console.log("written    " + rel);
}
console.log("\nDone. Delete the .bak files once everything works, then run: npm run build");
