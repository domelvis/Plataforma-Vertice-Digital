import { Footer } from "@/components/site/footer";
import { Navbar } from "@/components/site/navbar";
import { getSession } from "@/lib/server/session";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const user = await getSession();
  return (
    <>
      <Navbar signedIn={!!user} />
      <main id="conteudo">{children}</main>
      <Footer />
    </>
  );
}
