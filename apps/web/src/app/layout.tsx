import "@fontsource-variable/inter";
import "@fontsource-variable/space-grotesk";
import type { Metadata, Viewport } from "next";
import { Providers } from "@/components/providers";
import "./globals.css";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Vértice Digital — Tecnologia, IA e Engenharia de Software", template: "%s · Vértice Digital" },
  description:
    "Startup de tecnologia que projeta plataformas web, integrações e soluções de inteligência artificial sob medida, do MVP à produção.",
  icons: {
    icon: "/icon.png",
    shortcut: "/icon.png",
    apple: "/icon.png",
  },
  openGraph: { type: "website", locale: "pt_BR", siteName: "Vértice Digital", url: SITE_URL },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = { themeColor: "#02040c", colorScheme: "dark" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Vértice Digital",
    url: SITE_URL,
    description: "Plataformas web, integrações e inteligência artificial sob medida.",
  };
  return (
    <html lang="pt-BR">
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }} />
        <a href="#conteudo" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-cyan focus:px-4 focus:py-2 focus:text-ink">
          Pular para o conteúdo
        </a>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
