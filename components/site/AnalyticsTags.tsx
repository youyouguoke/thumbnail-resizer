"use client";

// The owner's analytics measurement, loaded on the production build only
// (never on a preview). Shipsite keeps lib/site-config.json's analyticsTags
// current from the owner's settings, so this component names no measurement
// id of its own and reads none from the environment: a later id change needs
// no code here. It renders nothing; a production-only effect reads
// siteConfig.analyticsTags and appends each vendor's tag to <head>, with the
// vendor's bootstrap written as ordinary code (never as inline script text),
// each vendor only when its key is present.

import { useEffect } from "react";
import { siteConfig } from "@/lib/site-config";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    clarity?: ((...args: unknown[]) => void) & { q?: unknown[] };
  }
}

export function AnalyticsTags() {
  useEffect(() => {
    if (process.env.NEXT_PUBLIC_BUILD_ENV !== "production") return;
    const tags = siteConfig.analyticsTags;
    if (!tags) return;

    const appendScript = (src: string, options: { defer?: boolean; attributes?: Record<string, string> } = {}) => {
      const element = document.createElement("script");
      element.src = src;
      if (options.defer) element.defer = true;
      else element.async = true;
      for (const [name, value] of Object.entries(options.attributes ?? {})) {
        element.setAttribute(name, value);
      }
      document.head.append(element);
    };

    // GA4: the dataLayer bootstrap and config, then gtag.js.
    if (tags.ga4) {
      window.dataLayer = window.dataLayer || [];
      window.gtag = function gtag(...args: unknown[]) {
        window.dataLayer?.push(args);
      };
      window.gtag("js", new Date());
      window.gtag("config", tags.ga4);
      appendScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(tags.ga4)}`);
    }

    // Microsoft Clarity: the capture stub, then its tag.
    if (tags.clarity) {
      window.clarity =
        window.clarity ||
        ((...args: unknown[]) => {
          (window.clarity!.q = window.clarity!.q || []).push(args);
        });
      appendScript(`https://www.clarity.ms/tag/${encodeURIComponent(tags.clarity)}`);
    }

    // Google Tag Manager: the container's gtm.start event, then its loader.
    if (tags.gtm) {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
      appendScript(`https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(tags.gtm)}`);
    }

    // Cloudflare Web Analytics: the beacon with its token attribute.
    if (tags.cloudflare) {
      appendScript("https://static.cloudflareinsights.com/beacon.min.js", {
        defer: true,
        attributes: { "data-cf-beacon": JSON.stringify({ token: tags.cloudflare }) },
      });
    }

    // Plausible: the script at the address the config names, for the site's domain.
    if (tags.plausible?.src) {
      appendScript(tags.plausible.src, {
        defer: true,
        attributes: tags.plausible.domain ? { "data-domain": tags.plausible.domain } : {},
      });
    }
  }, []);

  return null;
}
