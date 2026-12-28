import type { ComponentType } from "react";

import type { Route, SiteConfig } from "../../lib/site-config";

import type { PageContent } from "../../lib/content";

import HomePage from "./HomePage";
import AboutPage from "./AboutPage";
import AiBabyGodPage from "./AiBabyGodPage";
import AiBlogPostImagePage from "./AiBlogPostImagePage";
import ColorPickerPage from "./ColorPickerPage";
import ContactPage from "./ContactPage";
import CookiesPage from "./CookiesPage";
import GameAwardsPage from "./GameAwardsPage";
import PrivacyPage from "./PrivacyPage";
import ResizeForThumbnailPage from "./ResizeForThumbnailPage";
import TermsPage from "./TermsPage";
import TikTokThumbnailResizerPage from "./TikTokThumbnailResizerPage";
import AddBorderToImagePage from "./AddBorderToImagePage";
import TikTokThumbnailSizePage from "./TikTokThumbnailSizePage";
import ThumbnailSizePage from "./ThumbnailSizePage";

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
  "/about/": AboutPage,
  "/ai-baby-god-image-generator/": AiBabyGodPage,
  "/ai-blog-post-image-generator/": AiBlogPostImagePage,
  "/color-picker-from-image/": ColorPickerPage,
  "/contact/": ContactPage,
  "/cookies/": CookiesPage,
  "/gta-vi-game-awards/": GameAwardsPage,
  "/privacy/": PrivacyPage,
  "/resize-image-for-youtube-thumbnail/": ResizeForThumbnailPage,
  "/terms/": TermsPage,
  "/tiktok-thumbnail-resizer/": TikTokThumbnailResizerPage,
  "/add-border-to-image/": AddBorderToImagePage,
  "/tiktok-thumbnail-size/": TikTokThumbnailSizePage,
  "/youtube-thumbnail-size/": ThumbnailSizePage,
};

