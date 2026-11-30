/**
 * ARTICLES
 * To add one: copy a whole object below, paste it after the last one, change the values.
 * `slug` must be unique (lowercase, dashes). Set `published: false` to keep it hidden on the live site
 * (it still shows in `npm run dev` with a DRAFT badge).
 *
 * Body blocks you can use:
 *   { type: "h2", text: "Section heading" }
 *   { type: "h3", text: "Smaller heading" }
 *   { type: "p", text: "A paragraph." }
 *   { type: "ul", items: ["Point one", "Point two"] }
 *   { type: "image", src: "/image/my-photo.jpg", alt: "What the photo shows" }
 */
export type ArticleBlock =
  | { type: "h2"; text: string }
  | { type: "h3"; text: string }
  | { type: "p"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "image"; src: string; alt: string };

export interface Article {
  slug: string;
  published: boolean;
  title: string;
  excerpt: string; // also the SEO meta description, keep under ~160 characters
  category: string; // e.g. "Buying Guide", "Area Guide", "Market News"
  publishedAt: string; // YYYY-MM-DD
  updatedAt?: string; // YYYY-MM-DD
  author?: string; // defaults to AGENT.name
  coverImage?: string; // "/image/xxx.jpg" in /public, or an https URL
  keywords: string[];
  body: ArticleBlock[];
}

export const articles: Article[] = [
  {
    slug: "sample-subsale-buying-checklist",
    published: false, // <- change to true when it is a real article
    title: "SAMPLE: Subsale buying checklist (replace me)",
    excerpt:
      "Sample article. Replace this with a short summary of under 160 characters that tells readers what they will learn.",
    category: "Buying Guide",
    publishedAt: "2026-11-30",
    keywords: ["subsale checklist", "buying subsale property Malaysia"],
    body: [
      { type: "p", text: "This is a sample article. Replace every block with your own writing." },
      { type: "h2", text: "Things to check before you view" },
      {
        type: "ul",
        items: ["Replace this point", "Replace this point too", "Add as many points as you need"],
      },
      { type: "h2", text: "Questions to ask the owner" },
      { type: "p", text: "Write a paragraph here. Keep paragraphs short so they are easy to read on a phone." },
    ],
  },
  {
    slug: "sample-area-guide-subang-jaya",
    published: false,
    title: "SAMPLE: Area guide to Subang Jaya (replace me)",
    excerpt:
      "Sample article. Replace this with a short summary of under 160 characters about the area.",
    category: "Area Guide",
    publishedAt: "2026-11-29",
    keywords: ["Subang Jaya area guide", "living in Subang Jaya"],
    body: [
      { type: "p", text: "This is a sample article. Replace every block with your own writing." },
      { type: "h2", text: "Getting around" },
      { type: "p", text: "Write about transport, roads and nearby stations here." },
    ],
  },
];

const isVisible = (a: Article) => a.published || process.env.NODE_ENV !== "production";

/** Visible articles, newest first. */
export function allArticles(): Article[] {
  return articles.filter(isVisible).sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

export function getArticle(slug: string): Article | undefined {
  return allArticles().find((a) => a.slug === slug);
}

export function readingMinutes(a: Article): number {
  const words = a.body
    .map((b) => (b.type === "ul" ? b.items.join(" ") : b.type === "image" ? "" : b.text))
    .join(" ")
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
