import type { Metadata } from "next";
import { ArticleCard } from "@/components/ArticleCard";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { allArticles } from "@/data/articles";
import { SITE_URL } from "@/lib/constants";

const title = "Property Articles & Guides for Subang Jaya and the Klang Valley";
const description =
  "Buying guides, area guides and market notes for new projects, subsale and rental property in Subang Jaya and the Klang Valley.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${SITE_URL}/articles` },
  openGraph: { type: "website", url: `${SITE_URL}/articles`, title, description, locale: "en_MY" },
};

export default function ArticlesPage() {
  const list = allArticles();

  return (
    <main>
      <section className="bg-slate-900 text-white">
        <div className="mx-auto max-w-6xl px-5 py-14 md:py-20">
          <h1 className="max-w-3xl font-display text-4xl font-semibold leading-tight md:text-5xl">Articles &amp; guides</h1>
          <p className="mt-4 max-w-2xl text-lg text-slate-300">
            Practical notes on buying, renting and investing in Subang Jaya and the Klang Valley.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-14">
        {list.length ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((a) => (
              <ArticleCard key={a.slug} a={a} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl bg-slate-50 p-8">
            <p className="text-slate-700">No articles yet. Check back soon.</p>
            <div className="mt-5">
              <WhatsAppButton message="Hi, I saw your website. I have a question about buying or renting property.">
                Ask us a question
              </WhatsAppButton>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
