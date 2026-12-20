import type { PageContent } from "@/lib/content";
import HomePage from "./HomePage";

export default function TikTokThumbnailResizerPage({ route, content }: { route: unknown; content: PageContent }) {
  return <HomePage route={route} content={content} preset="tiktok" />;
}
