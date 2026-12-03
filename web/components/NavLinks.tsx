"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function NavLinks({ items }: { items: { href: string; label: string }[] }) {
  const path = usePathname() || "/";
  const norm = (p: string) => (p.endsWith("/") ? p : `${p}/`);
  return (
    <ul className="nav">
      {items.map((n) => (
        <li key={n.href}>
          <Link href={n.href} aria-current={norm(path) === norm(n.href) ? "page" : undefined}>
            {n.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}
