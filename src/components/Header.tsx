"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAppState } from "@/lib/store";

const LINKS = [
  { href: "/plan", label: "My plan" },
  { href: "/posts", label: "Posts" },
  { href: "/checkin", label: "Check-in" },
];

export default function Header() {
  const [state] = useAppState();
  const path = usePathname();
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-bg/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 md:px-8">
        <Link href="/" className="shrink-0 text-lg font-extrabold tracking-tight text-ink md:text-xl">
          Plan<span className="text-accent">To</span>Post
        </Link>
        {state.plan && (
          <nav className="flex gap-0.5 text-sm md:gap-1 md:text-[15px]">
            {LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={`whitespace-nowrap rounded-full px-2.5 py-1.5 font-semibold md:px-3 ${
                  path.startsWith(l.href) ? "bg-accent-soft text-accent-dark" : "text-muted hover:text-ink"
                }`}
              >
                {l.label}
              </Link>
            ))}
          </nav>
        )}
      </div>
    </header>
  );
}
