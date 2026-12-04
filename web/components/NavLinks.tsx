"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { NavItem } from "@/lib/content";

const norm = (p: string) => (p.endsWith("/") ? p : `${p}/`);

function NavLink({ href, external, label, current }: { href: string; external: boolean; label: string; current: boolean }) {
  return external ? (
    <a href={href} rel="noopener">{label}</a>
  ) : (
    <Link href={href} aria-current={current ? "page" : undefined}>{label}</Link>
  );
}

// Header menu from Sanity. Items with dropdown links open on hover or
// keyboard focus, with no script needed.
export default function NavLinks({ items }: { items: NavItem[] }) {
  const path = norm(usePathname() || "/");
  return (
    <ul className="nav">
      {items.map((item) => {
        const active = norm(item.action.href) === path || item.children.some((c) => norm(c.href) === path);
        return (
          <li key={item.key} className={item.children.length ? "has-menu" : undefined}>
            <NavLink {...item.action} current={active} />
            {item.children.length ? (
              <ul className="submenu">
                {item.children.map((c) => (
                  <li key={c.href + c.label}>
                    <NavLink {...c} current={norm(c.href) === path} />
                  </li>
                ))}
              </ul>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}
