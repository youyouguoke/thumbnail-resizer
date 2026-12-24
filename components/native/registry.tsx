import type { ComponentType } from "react";

import type { Route, SiteConfig } from "../../lib/site-config";

import type { PageContent } from "../../lib/content";

import HomePage from "./HomePage";
import ContactPage from "./ContactPage";
import CookiesPage from "./CookiesPage";
import PrivacyPage from "./PrivacyPage";
import TermsPage from "./TermsPage";
import ThumbnailSizePage from "./ThumbnailSizePage";
import ResizeForThumbnailPage from "./ResizeForThumbnailPage";
import AboutPage from "./AboutPage";
import GameAwardsPage from "./GameAwardsPage";
import TikTokThumbnailResizerPage from "./TikTokThumbnailResizerPage";
import TikTokThumbnailSizePage from "./TikTokThumbnailSizePage";
import AiBabyGodPage from "./AiBabyGodPage";
import AiBlogPostImagePage from "./AiBlogPostImagePage";

// AUTO-COMPOSED by the per-route native authoring pass — entries are
// merged per route from each accepted patch; hand edits are overwritten.
// An unregistered route renders the deterministic composition.

export type NativeRouteProps = {
  route: Route;
  content: PageContent;
  config: SiteConfig;
};

export const nativeRoutes: Record<string, ComponentType<NativeRouteProps>> = {
  "/": HomePage,
  "/contact/": ContactPage,
  "/cookies/": CookiesPage,
  "/privacy/": PrivacyPage,
  "/terms/": TermsPage,
  "/youtube-thumbnail-size/": ThumbnailSizePage,
  "/resize-image-for-youtube-thumbnail/": ResizeForThumbnailPage,
  "/gta-vi-game-awards/": GameAwardsPage,
  "/about/": AboutPage,
  "/tiktok-thumbnail-resizer/": TikTokThumbnailResizerPage,
  "/tiktok-thumbnail-size/": TikTokThumbnailSizePage,
  "/ai-baby-god-image-generator/": AiBabyGodPage,
  "/ai-blog-post-image-generator/": AiBlogPostImagePage,
};

