import type { Metadata } from "next";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/site/section";
import { getPosts, safe } from "@/lib/server/api";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Blog",
  description: "Artigos sobre engenharia de software, arquitetura, dados e IA.",
  alternates: { canonical: "/blog" },
};

export default async function BlogPage() {
  const posts = await safe(getPosts(), []);
  return (
    <>
      <PageHeader eyebrow="Blog" title="Conhecimento técnico, sem enrolação" subtitle="Arquitetura, IA, dados e boas práticas." />
      <section className="mx-auto grid max-w-4xl gap-5 px-6 pb-24">
        {posts.map((p) => (
          <Link key={p.id} href={`/blog/${p.slug}`} className="glass group rounded-2xl p-7 transition-all hover:border-cyan/30">
            <div className="flex flex-wrap items-center gap-2 text-xs text-white/50">
              <time dateTime={p.published_at ?? undefined}>{formatDate(p.published_at)}</time>
              <span aria-hidden="true">·</span>
              <span>{p.reading_minutes} min de leitura</span>
              {p.tags.map((t) => (
                <Badge key={t}>{t}</Badge>
              ))}
            </div>
            <h2 className="mt-3 text-2xl font-semibold text-white transition-colors group-hover:text-cyan">{p.title}</h2>
            <p className="mt-2 text-white/60">{p.excerpt}</p>
          </Link>
        ))}
      </section>
    </>
  );
}
