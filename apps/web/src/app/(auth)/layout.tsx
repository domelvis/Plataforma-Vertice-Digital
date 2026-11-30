import { redirect } from "next/navigation";
import { Logo } from "@/components/site/logo";
import { getSession } from "@/lib/server/session";

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  const user = await getSession();
  if (user) redirect(user.role === "client" ? "/portal" : "/admin");
  return (
    <main id="conteudo" className="relative isolate grid min-h-screen place-items-center overflow-hidden px-4 py-16">
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-b from-navy-900 to-ink" />
      <div aria-hidden="true" className="grid-blocks absolute inset-0 -z-10" />
      <div className="flex w-full flex-col items-center gap-8">
        <Logo />
        {children}
      </div>
    </main>
  );
}
