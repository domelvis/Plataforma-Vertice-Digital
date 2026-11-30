import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/site/section";
import { ApiError, getCase } from "@/lib/server/api";
import Link from "next/link";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };

async function load(slug: string) {
  try {
    return await getCase(slug);
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const item = await load((await params).slug).catch(() => null);
  if (!item) return { title: "Case não encontrado" };
  return { title: item.title, description: item.summary, alternates: { canonical: `/portfolio/${item.slug}` } };
}

export default async function CasePage({ params }: Props) {
  const item = await load((await params).slug);
  if (!item) notFound();

  return (
    <>
      <PageHeader eyebrow={`${item.client_name} · ${item.industry}`} title={item.title} subtitle={item.summary} />
      <article className="mx-auto max-w-3xl space-y-10 px-6 pb-24">
        <div className="grid gap-4 sm:grid-cols-2">
          {item.results.map((r) => (
            <div key={r.label} className="glass rounded-2xl p-6 text-center">
              <p className="font-display text-4xl font-semibold text-gradient">{r.value}</p>
              <p className="mt-1 text-sm text-white/55">{r.label}</p>
            </div>
          ))}
        </div>
        <section>
          <h2 className="text-2xl font-semibold text-white">O desafio</h2>
          <p className="mt-3 text-white/65">{item.challenge}</p>
        </section>
        <section>
          <h2 className="text-2xl font-semibold text-white">A solução</h2>
          <p className="mt-3 text-white/65">{item.solution}</p>
        </section>
        <div className="flex flex-wrap gap-2">
          {item.technologies.map((t) => (
            <Badge key={t.id} tone="cyan">{t.name}</Badge>
          ))}
        </div>
        <Button asChild>
          <Link href="/contato">Quero um resultado assim</Link>
        </Button>
      </article>
    </>
  );
}
