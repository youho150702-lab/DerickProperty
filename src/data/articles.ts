import { fmtRM } from "@/lib/constants";
import { bedroomRange, sizeRange } from "./index";
import { newProjects } from "./new-projects";
import type { Faq, NewProjectListing } from "./types";

/**
 * ARTICLES
 * To add one: copy a whole object into the `samples` list (or write a new builder), change the values.
 * `slug` must be unique (lowercase, dashes). `published: false` = visible only in `npm run dev` (DRAFT badge).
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

/** Illustration only: monthly instalment for a loan of `margin` x price. */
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
    ["Tenure / title", `${p.tenure ?? ""} | ${p.landTitle}`],
    ["Land size", p.landSize],
    ["Towers and units", p.towers],
    ["Units per floor / lifts", `${p.density} | ${p.lifts}`],
    ["Built-up", `${sizes} (${beds})`],
    ["Starting price", `From ${fmtRM(fromPrice)}`],
    ["Maintenance fee", p.maintenanceFee],
    ["Expected completion", p.completion],
    ...(p.greenCert ? [["Green certification", p.greenCert]] : []),
  ];

  const layoutRows = p.units.map((u) => [
    u.name,
    `${u.sizeSqft} sq.ft.`,
    `${u.bedrooms} bed, ${u.bathrooms} bath`,
    u.carparks,
    `From ${fmtRM(u.priceFrom)}`,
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
      `about ${fmtRM(monthlyInstalment(u.priceFrom))}`,
      `about ${fmtRM(fee)}`,
    ];
  });

  const nearbyRows = (p.connectivity ?? []).map((c) => [c.distance, c.mode, c.place]);
  const cheapest = p.units.find((u) => u.priceFrom === fromPrice) ?? p.units[0];

  const askMsg = `Hi, I read your Trybe Residences review on your website. Could you send me the E-Brochure, floor plans and latest price list?`;

  return {
    slug: "trybe-residences-subang-jaya-review",
    published: true, // <- review the facts below, then change to true
    title: `Trybe Residences @ SJ7 Review: ${p.tenure ?? ""} From ${fmtRM(fromPrice)}`.replace("  ", " "),
    excerpt: `Trybe Residences @ SJ7 review: ${p.tenure?.toLowerCase()} serviced apartment by Sime Darby Property, ${sizes}, from ${fmtRM(fromPrice)}, ${walk} walk to USJ 7 LRT & BRT.`,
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
        text: `**Car-Free Commuters & Professionals**: Trybe Residences suits a buyer who wants **freehold** , a USJ 7 LRT (Kelana Jaya Line) and BRT Sunway Line interchange station within walking distance and a well-known developer behind the building. It provides direct, traffic-free access to Monash University, Sunway University, Taylor's University, SS15, KL Sentral and even the landmark of Malaysia, KLCC. The USJ 7 LRT and BRT interchange is about 400m on foot, and the expected completion is ${p.completion}. The trade-off is time: you wait several years for the keys, and the area around the project is still being built.`,
      },
       {
        type: "p",
        text: `**First-time Home Buyers**: For first-time homebuyers trying to enter the mature Subang Jaya property market, Trybe Residence by Sime Darby Property lowers both upfront financial barrier and the long-term lifestyle cost. Unlike buying a completed Subang Jaya Subsale condo, Trybe Residence, which is an under-construction project, lets you pay progressive interest based on construction stages until its completion date in 2031. This gives young buyers few years buffer time to build their savings and grow their income before full loan repayments begin. Plus, this project is said to be **zero downpayment** needed. Before the project complete, all you need is just booking fee and progressive interest only. This is a good option for first-time homebuyers who are looking for a freehold property in Subang Jaya.`,
      },
      {
        type: "p",
        text: `**Long-Term Capital Growth Investors**: The **Subang Jaya Exchange (SJX)** is so called Tun Razak Exchange (TRX) in Selangor address. With freehold land near LRT & BRT Interchange stations virtually depleted in mature Subang Jaya, Trybe Residences offers a rare early entry into a Sime Darby Property Transit-Oriented Development (TOD). Trybe Residence taps into two **massive tenant pools** upon completion in Q1 2031: University students from Sunway University, Monash University, and Taylor's (via direct BRT), as well as working professionals commuting to Petaling Jaya, Bangsar South, and KL Sentral (via LRT Kelan Jaya line). Most important thing is, can you believe the **entry price is only RM700++ per square foot**? This is a rare opportunity to have such low entry price. When looking to resell in the future, freehold status + walking distance to LRT/BRT + Sime Darby Property branding effect are the exact three criteria secondary market buyers and bank valuers prioritize in Subang Jaya.`,
      },
      {
        type: "callout",
        title: "In one line",
        text: `The Best Time to enter a District is before it Fully Matures`,
      },

      { type: "h2", text: "Our view" },
      { type: "h3", text: "Who it suits" },
      {
        type: "ul",
        items: [
          "First time Home Buyer with below RM520k budget",
          "Buyers who want freehold within a short walk of the LRT and BRT",
          "Couples or small families working in Subang Jaya, Sunway or along the Kelana Jaya line",
          "Buyers who like flexible layouts and can wait until " + p.completion,
          "Investors looking at a rental location near colleges and medical centres",
          "Investors looking for early stage of a Township development with potential capital growth",
        ],
      },
      { type: "h3", text: "Think twice if" },
      {
        type: "ul",
        items: [
          "You need to move in before " + p.completion,
          "You want immediate rental income rather than waiting for few years construction timeline",
          "You prefer moving into a mature neighborhood where surrounded by shops, offices, and amenities that are 100% operational today",
          "You prefer a quiet, low-density residential environment over a bustling USJ 7 commercial and transit hub",
          "You wan't strictly residential-titled strata living rather than a serviced residence under commercial utility rates",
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
        text: `Trybe Residences is developed by ${p.developer} and designed by ${p.architect}. It sits in the SJ7 Township masterplan, and the project carries a ${p.greenCert ?? "green building"} rating. Ask for the full facility list and the facility floor plan at the sales gallery.`,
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
        text: `For most couples we suggest looking at ${p.units[0].name} first (${p.units[0].sizeSqft} sq.ft., ${p.units[0].bedrooms} bedrooms, ${p.units[0].bathrooms} bathrooms). Choose ${p.units[p.units.length - 1].name} only after checking that each bedroom fits your furniture on the floor plan.`,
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
            `About ${walk} walk to the USJ 7 LRT and BRT interchange`,
            `Completion expected only in ${p.completion}`,
          ],
          [
            `${p.tenure} title from a master developer`,
            "Starting price per square foot can be higher than some leasehold launches nearby",
          ],
          [
            "Two bathrooms from the 2-bedroom layout",
            `Maintenance fee of RM${MAINTENANCE_PSF.toFixed(2)} psf is higher than some older projects`,
          ],
          [
            "Flexible layouts with removable walls",
            "The surrounding area is still under development",
          ],
        ],
      },
      {
        type: "p",
        text: `Trybe is worth the premium if the train and freehold are your reasons for buying. If they are not, compare cheaper projects before you decide. The starting ${cheapest.name} at ${fmtRM(cheapest.priceFrom)} is a good place to begin.`,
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
        answer: `${p.address}. The USJ 7 LRT and BRT interchange is about ${walk} on foot.`,
      },
      {
        question: "What is the starting price of Trybe Residences?",
        answer: `The starting price is ${fmtRM(fromPrice)} (${cheapest.name}, ${cheapest.sizeSqft} sq.ft.). Final nett price depends on the unit, floor and the package. WhatsApp for the latest price list.`,
      },
      {
        question: "What layouts are available?",
        answer: p.units
          .map((u) => `${u.name}: ${u.sizeSqft} sq.ft., ${u.bedrooms} bedrooms, ${u.bathrooms} bathrooms, from ${fmtRM(u.priceFrom)}`)
          .join(". ") + ".",
      },
      {
        question: "Is Trybe Residences freehold?",
        answer: `Yes. It is ${p.tenure?.toLowerCase()} on ${p.landTitle.toLowerCase()}.`,
      },
      {
        question: "When will Trybe Residences be completed?",
        answer: `The expected completion is ${p.completion}. Refer to your Sale and Purchase Agreement for the official delivery date.`,
      },
      {
        question: "What is the maintenance fee?",
        answer: `${p.maintenanceFee}. That is roughly ${p.units.map((u) => `${fmtRM(Math.round(u.sizeSqft * MAINTENANCE_PSF))} a month for ${u.name}`).join(" and ")}.`,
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
  const words = a.body.map(blockText).join(" ").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

export const slugify = (text: string) =>
  text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
