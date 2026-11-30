import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import { PageHeader } from "@/components/site/section";
import { ApiError, getPost } from "@/lib/server/api";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };

async function load(slug: string) {
  try {
    return await getPost(slug);
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await load((await params).slug).catch(() => null);
  if (!post) return { title: "Artigo não encontrado" };
  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: { type: "article", publishedTime: post.published_at ?? undefined },
  };
}

export default async function PostPage({ params }: Props) {
  const post = await load((await params).slug);
  if (!post) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    datePublished: post.published_at,
    author: { "@type": "Person", name: post.author_name },
    description: post.excerpt,
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <PageHeader
        eyebrow={`${formatDate(post.published_at)} · ${post.reading_minutes} min · ${post.author_name}`}
        title={post.title}
        subtitle={post.excerpt}
      />
      {/* react-markdown NÃO renderiza HTML bruto por padrão — seguro contra XSS vindo do conteúdo. */}
      <article className="mx-auto max-w-3xl px-6 pb-24 text-white/75 [&_code]:rounded [&_code]:bg-white/10 [&_code]:px-1.5 [&_h2]:mb-3 [&_h2]:mt-10 [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:text-white [&_li]:ml-5 [&_li]:list-disc [&_ol>li]:list-decimal [&_p]:my-4 [&_p]:leading-relaxed [&_strong]:text-white">
        <ReactMarkdown>{post.body}</ReactMarkdown>
      </article>
    </>
  );
}
