import Link from "next/link";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link href="/" className={`flex items-center gap-2.5 ${className}`} aria-label="Vértice Digital — início">
      <img
        src="/icon.png"
        alt="Logo da Vértice Digital"
        width={32}
        height={32}
        className="h-8 w-8 rounded-full object-cover ring-1 ring-white/20"
      />
      <span className="font-display text-lg font-semibold tracking-tight text-white">
        Vértice<span className="text-cyan"> Digital</span>
      </span>
    </Link>
  );
}
