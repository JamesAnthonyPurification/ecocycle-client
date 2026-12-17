import Link from "next/link";

export function LogoMark({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden>
      <rect width="40" height="40" rx="11" fill="#15803d" />
      <path d="M20 8c6 3 10 8 10 14 0 5-4 9-10 10-6-1-10-5-10-10 0-6 4-11 10-14z" fill="#86efac" />
      <path d="M20 13v17M20 21l-5-4M20 25l5-4" stroke="#14532d" strokeWidth="2.2" strokeLinecap="round" fill="none" />
    </svg>
  );
}

export default function Logo({ light = false, href = "/" }: { light?: boolean; href?: string }) {
  return (
    <Link href={href} className="flex items-center gap-2.5" aria-label="EcoCycle home">
      <LogoMark />
      <span className={`font-display text-xl font-bold tracking-tight ${light ? "text-white" : "text-base-content"}`}>
        Eco<span className="text-primary">Cycle</span>
      </span>
    </Link>
  );
}
