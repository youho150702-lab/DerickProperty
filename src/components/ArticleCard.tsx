import Image from "next/image";
import Link from "next/link";
import { formatDate, readingMinutes, type Article } from "@/data/articles";

export function ArticleCard({ a }: { a: Article }) {
  return (
    <Link
      href={`/articles/${a.slug}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
    >
      <div className="relative h-44 bg-slate-900">
        {a.coverImage ? (
          <Image src={a.coverImage} alt={a.title} fill sizes="(min-width:1024px) 380px, 100vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />
        ) : (
          <div
            aria-hidden
            className="absolute inset-0 opacity-30"
            style={{ backgroundImage: "repeating-linear-gradient(90deg, rgba(217,119,6,.5) 0 1px, transparent 1px 28px)" }}
          />
        )}
        <div className="absolute inset-x-0 bottom-0 flex flex-wrap gap-2 p-4">
          <span className="rounded-full bg-amber-600 px-3 py-1 text-xs font-semibold text-white">{a.category}</span>
          {!a.published && <span className="rounded-full bg-red-600 px-3 py-1 text-xs font-semibold text-white">DRAFT</span>}
        </div>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-xl font-semibold text-slate-900 group-hover:text-amber-700">{a.title}</h3>
        <p className="mt-3 line-clamp-3 text-sm leading-relaxed">{a.excerpt}</p>
        <p className="mt-auto pt-4 text-xs text-slate-500">
          {formatDate(a.publishedAt)} · {readingMinutes(a)} min read
        </p>
      </div>
    </Link>
  );
}
