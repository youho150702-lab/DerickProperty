import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { allArticles, formatDate, getArticle, readingMinutes, type ArticleBlock } from "@/data/articles";
import { AGENT, SITE_NAME, SITE_URL } from "@/lib/constants";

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

function Block({ b }: { b: ArticleBlock }) {
  switch (b.type) {
    case "h2":
      return <h2 className="mt-12 font-display text-2xl font-semibold text-slate-900 md:text-3xl">{b.text}</h2>;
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
  }
}

export default async function ArticlePage({ params }: Params) {
  const { slug } = await params;
  const a = getArticle(slug);
  if (!a) notFound();

  const url = `${SITE_URL}/articles/${a.slug}`;
  const image = a.coverImage ? (a.coverImage.startsWith("http") ? a.coverImage : `${SITE_URL}${a.coverImage}`) : undefined;

  const schema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: a.title,
    description: a.excerpt,
    datePublished: a.publishedAt,
    dateModified: a.updatedAt ?? a.publishedAt,
    image,
    author: { "@type": "Person", name: a.author ?? AGENT.name },
    publisher: { "@type": "Organization", name: SITE_NAME },
    mainEntityOfPage: url,
  };

  return (
    <main>
      <JsonLd data={schema} />

      <section className="bg-slate-900 text-white">
        <div className="mx-auto max-w-3xl px-5 py-14 md:py-20">
          <Link href="/articles" className="text-sm text-slate-300 hover:text-white">
            All articles
          </Link>
          <p className="mt-6 text-sm font-semibold text-amber-300">{a.category}</p>
          <h1 className="mt-3 font-display text-3xl font-semibold leading-tight md:text-5xl">{a.title}</h1>
          <p className="mt-5 text-sm text-slate-300">
            {a.author ?? AGENT.name} · {formatDate(a.publishedAt)} · {readingMinutes(a)} min read
          </p>
        </div>
      </section>

      <article className="mx-auto max-w-3xl px-5 py-12">
        {a.coverImage && (
          <div className="relative mb-8 aspect-[16/9] overflow-hidden rounded-2xl bg-slate-100">
            <Image src={a.coverImage} alt={a.title} fill priority sizes="(min-width:768px) 720px, 100vw" className="object-cover" />
          </div>
        )}
        {a.body.map((b, i) => (
          <Block key={i} b={b} />
        ))}

        <div className="mt-16 rounded-2xl bg-slate-900 p-8 text-white">
          <h2 className="font-display text-2xl font-semibold">Have a question about this?</h2>
          <p className="mt-2 text-slate-300">Message us on WhatsApp and we will help you.</p>
          <div className="mt-5">
            <WhatsAppButton message={`Hi, I read your article "${a.title}" on your website and I have a question.`}>
              Ask on WhatsApp
            </WhatsAppButton>
          </div>
        </div>
      </article>
    </main>
  );
}
