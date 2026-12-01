import Link from "next/link";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link href="/" className={`flex items-center gap-2.5 ${className}`} aria-label="Vértice Digital — início">
      <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true">
        <defs>
          <linearGradient id="lg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#4f8bff" />
            <stop offset="1" stopColor="#22d3ee" />
          </linearGradient>
        </defs>
        <path d="M3 5h8l5 14 5-14h8L16 28z" fill="url(#lg)" />
      </svg>
      <span className="font-display text-lg font-semibold tracking-tight text-white">
        Vértice<span className="text-cyan"> Digital</span>
      </span>
    </Link>
  );
}
