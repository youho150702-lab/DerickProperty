import type { Metadata } from "next";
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
  const url = `${SITE_URL}/articles/${a.slug}`;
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
function Rich({ text }: { text: string }) {
  const parts = text.split(/\*\*(.+?)\*\*/g);
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <strong key={i} className="font-semibold text-slate-900">
            {part}
          </strong>
        ) : (
          part
        )
      )}
    </>
  );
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
      return <p className="mt-5 leading-relaxed"><Rich text={b.text} /></p>;
          case "ul":
      return (
        <ul className="mt-5 list-disc space-y-2 pl-6">
          {b.items.map((i) => (
            <li key={i}><Rich text={i} /></li>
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
                    <td key={j} className={`px-4 py-3 align-top ${j === 0 ? "font-medium text-slate-900" : ""}`}>
                   <Rich text={cell} />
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
         <p className={b.title ? "mt-1" : ""}><Rich text={b.text} /></p>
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

  const url = `${SITE_URL}/articles/${a.slug}`;
  const author = a.author ?? AGENT.name;
  const image = a.coverImage
    ? a.coverImage.startsWith("http")
      ? a.coverImage
      : `${SITE_URL}${a.coverImage}`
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
            {AGENT.registration ? `, ${AGENT.registration}` : ""} · {formatDate(a.publishedAt)}
            {a.updatedAt ? ` (updated ${formatDate(a.updatedAt)})` : ""} · {readingMinutes(a)} min read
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
                  <a href={`#${slugify(h.text)}`} className="hover:text-amber-700">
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
            <WhatsAppButton message={`Hi, I read your article "${a.title}" on your website and I have a question.`}>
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
              <ListingCard key={`${s.type}-${s.slug}`} s={s} />
            ))}
          </div>
        </section>
      ) : null}
    </main>
  );
}
