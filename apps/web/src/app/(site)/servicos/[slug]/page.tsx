import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/site/section";
import { ApiError, getService } from "@/lib/server/api";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };

async function load(slug: string) {
  try {
    return await getService(slug);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const service = await load((await params).slug).catch(() => null);
  if (!service) return { title: "Serviço não encontrado" };
  return {
    title: service.name,
    description: service.summary,
    alternates: { canonical: `/servicos/${service.slug}` },
  };
}

export default async function ServicePage({ params }: Props) {
  const service = await load((await params).slug);
  if (!service) notFound();

  return (
    <>
      <PageHeader
        eyebrow={service.category_name}
        title={service.name}
        subtitle={service.summary}
      />
      <article className="mx-auto max-w-4xl px-6 pb-24">
        <div className="glass rounded-3xl p-7 sm:p-10">
          <Badge tone="cyan">{service.category_name}</Badge>
          <h2 className="mt-6 text-2xl font-semibold text-white">Como podemos ajudar</h2>
          <p className="mt-3 leading-relaxed text-white/65">{service.description || service.summary}</p>

          {service.features.length > 0 && (
            <div className="mt-8">
              <h3 className="text-lg font-semibold text-white">Entregáveis típicos</h3>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {service.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-3 rounded-xl border border-line bg-white/[0.02] p-4 text-sm text-white/75">
                    <Check className="mt-0.5 size-4 shrink-0 text-cyan" aria-hidden="true" />
                    {feature}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-10 flex flex-col gap-3 border-t border-line pt-8 sm:flex-row">
            <Button asChild>
              <Link href="/contato">
                Solicitar diagnóstico <ArrowRight />
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/servicos">Ver todos os serviços</Link>
            </Button>
          </div>
        </div>
      </article>
    </>
  );
}
