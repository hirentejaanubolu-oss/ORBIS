"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

const NAV_ITEMS = [
  { href: "/", label: "Dashboard" },
  { href: "/countries", label: "Countries" },
  { href: "/news", label: "News" },
  { href: "/compare", label: "Compare" },
  { href: "/assistant", label: "AI Analyst" },
];

export function Navbar() {
  const pathname = usePathname();

  // Ensure mobile sheet closes cleanly after Next.js client navigation
  useEffect(() => {
    const nav = document.querySelector(".nav");
    if (nav?.classList.contains("is-open")) {
      nav.classList.remove("is-open");
      document.body.classList.remove("nav-locked");
      const toggle = nav.querySelector(".nav__toggle");
      if (toggle) toggle.setAttribute("aria-expanded", "false");
    }
  }, [pathname]);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header className="nav">
      <div className="wrap nav__bar">
        <a className="skip-link" href="#top">
          Skip to content
        </a>
        <Link className="nav__logo" href="/">
          <span className="mark" data-mark="arc" aria-hidden="true" />
          Orbis
        </Link>

        <nav className="nav__links" aria-label="Main">
          {NAV_ITEMS.map((item) => (
            <div className="nav__item" key={item.href}>
              <Link
                className="nav__link"
                href={item.href}
                aria-current={isActive(item.href) ? "page" : undefined}
              >
                {item.label}
              </Link>
            </div>
          ))}
        </nav>

        <div className="nav__actions">
          <Link className="btn btn--primary" href="/assistant">
            Open AI Analyst
            <svg className="m-arrow" viewBox="0 0 12 12" aria-hidden="true">
              <path className="m-arrow__stem" d="M1 6h8" />
              <path className="m-arrow__head" d="M4.5 2.5 8 6l-3.5 3.5" />
            </svg>
          </Link>
        </div>

        <button
          className="nav__toggle"
          type="button"
          aria-expanded="false"
          aria-label="Menu"
        >
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
            <path
              d="M2 5h14M2 13h14"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </svg>
        </button>
      </div>
    </header>
  );
}
