import type { MetadataRoute } from "next";
import { getCases, getPosts, getServices, safe } from "@/lib/server/api";

export const dynamic = "force-dynamic";
const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [cases, posts, services] = await Promise.all([
    safe(getCases(), []),
    safe(getPosts(), []),
    safe(getServices(), []),
  ]);
  const statics = ["", "/sobre", "/servicos", "/portfolio", "/blog", "/contato", "/privacidade", "/termos"].map((p) => ({
    url: `${SITE}${p}`,
  }));
  return [
    ...statics,
    ...cases.map((c) => ({ url: `${SITE}/portfolio/${c.slug}` })),
    ...posts.map((p) => ({ url: `${SITE}/blog/${p.slug}`, lastModified: p.published_at ?? undefined })),
    ...services.map((s) => ({ url: `${SITE}/servicos/${s.slug}` })),
  ];
}
