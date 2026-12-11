"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { normalizeRoutePath, type SiteConfig } from "@/lib/site-config";

// The brand mark, drawn in code (public/brand/logo.svg is the same drawing).
function BrandMark() {
  return (
    <svg viewBox="0 0 64 64" width="28" height="28" aria-hidden="true" focusable="false">
      <rect x="10" y="18" width="44" height="28" rx="4" fill="#ff5346" />
      <rect x="16" y="24" width="32" height="16" rx="2" fill="#0f1613" />
      <path d="M6 12v-2a2 2 0 0 1 2-2h2" stroke="#f5c544" strokeWidth="3" strokeLinecap="round" fill="none" />
      <path d="M58 12v-2a2 2 0 0 0-2-2h-2" stroke="#f5c544" strokeWidth="3" strokeLinecap="round" fill="none" />
      <path d="M6 52v2a2 2 0 0 0 2 2h2" stroke="#f5c544" strokeWidth="3" strokeLinecap="round" fill="none" />
      <path d="M58 52v2a2 2 0 0 1-2 2h-2" stroke="#f5c544" strokeWidth="3" strokeLinecap="round" fill="none" />
    </svg>
  );
}

export function SiteHeader({
  config,
  currentPath,
}: {
  config: SiteConfig;
  /** Optional override; when absent the live route names the current page. */
  currentPath?: string;
}) {
  const pathname = usePathname();
  const current = normalizeRoutePath(currentPath ?? pathname ?? "/");
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
    <header className="site">
      <div className="container ss-bar">
        <Link href="/" className="wordmark" aria-label={config.brandName}>
          {config.brandLogo ? (
            <img src={config.brandLogo} alt="" width={28} height={28} className="brand-logo" />
          ) : (
            <BrandMark />
          )}
          <span>{config.brandName}</span>
        </Link>
        <nav className="main" aria-label="Main">
          {/* The wordmark next to the nav already names the site and links
              home: drop a same-name Home item so it never appears twice. */}
          {config.nav
            .filter((item) => normalizeRoutePath(item.href) !== "/")
            .map((item) => {
            const active = normalizeRoutePath(item.href) === current;
            return (
              <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined}>
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
    </>
  );
}

export function SiteFooter({ config }: { config: SiteConfig }) {
  return (
    <footer className="site">
      <div className="container">
        <div className="ss-footer-cols">
          {(config.footerGroups ?? []).map((group) => (
            <div key={group.title}>
              <h3>{group.title}</h3>
              <ul>
                {group.links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href}>{link.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        {config.footerNote ? <p className="ss-footer-small">{config.footerNote}</p> : null}
      </div>
    </footer>
  );
}
