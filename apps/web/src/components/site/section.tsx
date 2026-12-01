import { Reveal } from "./reveal";

export function SectionHeading({ eyebrow, title, subtitle }: { eyebrow: string; title: string; subtitle?: string }) {
  return (
    <Reveal className="mx-auto mb-12 max-w-2xl text-center">
      <p className="text-xs uppercase tracking-[0.25em] text-cyan">{eyebrow}</p>
      <h2 className="mt-3 text-balance text-3xl font-semibold text-white sm:text-4xl">{title}</h2>
      {subtitle && <p className="mt-4 text-white/60">{subtitle}</p>}
    </Reveal>
  );
}

export function PageHeader({ eyebrow, title, subtitle }: { eyebrow: string; title: string; subtitle?: string }) {
  return (
    <header className="relative isolate overflow-hidden px-6 pb-14 pt-36 text-center sm:pt-44">
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-b from-navy-900 to-ink" />
      <div aria-hidden="true" className="grid-blocks absolute inset-0 -z-10" />
      <p className="text-xs uppercase tracking-[0.25em] text-cyan">{eyebrow}</p>
      <h1 className="mx-auto mt-3 max-w-3xl text-balance text-4xl font-semibold text-white sm:text-5xl">{title}</h1>
      {subtitle && <p className="mx-auto mt-4 max-w-2xl text-lg text-white/60">{subtitle}</p>}
    </header>
  );
}
