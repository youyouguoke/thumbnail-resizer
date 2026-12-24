"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { normalizeRoutePath, type SiteConfig } from "@/lib/site-config";

// The brand mark, drawn in code: the ink 16:9 viewfinder with raspberry corner marks
// (public/brand/logo.svg is the same drawing).
function BrandMark() {
  return (
    <svg viewBox="0 0 64 64" width="28" height="28" aria-hidden="true" focusable="false">
      <rect x="8" y="17" width="48" height="30" rx="4" fill="#1c2230" />
      <rect x="14" y="23" width="36" height="18" rx="2" fill="#f1f2f4" />
      <path d="M6 14v-4h4M54 10h4v4M6 50v4h4M54 54h4v-4" stroke="#c8125f" strokeWidth="4" strokeLinecap="round" fill="none" />
    </svg>
  );
}

const MENU_LABEL = "Menu";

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
  const items = config.nav.filter((item) => normalizeRoutePath(item.href) !== "/");
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <header className="site">
        <div className="ss-container ss-bar">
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
            {items.map((item) => {
              const active = normalizeRoutePath(item.href) === current;
              return (
                <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined}>
                  {item.label}
                </Link>
              );
            }).reduce((acc, node, i) => (i === 0 ? [node] : [...acc, " ", node]), [] as React.ReactNode[])}
          </nav>
          {/* Phone: the same links in one short row behind a menu button. */}
          <details className="ss-header-menu">
            <summary aria-label={MENU_LABEL}>{MENU_LABEL}</summary>
            <div className="ss-header-drawer">
              {items.map((item) => {
                const active = normalizeRoutePath(item.href) === current;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    onClick={(e) => (e.currentTarget.closest("details") as HTMLDetailsElement | null)?.removeAttribute("open")}
                  >
                    {item.label}
                  </Link>
                );
              }).reduce((acc, node, i) => (i === 0 ? [node] : [...acc, " ", node]), [] as React.ReactNode[])}
            </div>
          </details>
        </div>
      </header>
    </>
  );
}

export function SiteFooter({ config }: { config: SiteConfig }) {
  return (
    <footer className="site">
      <div className="ss-container">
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
