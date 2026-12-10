import type { PageContent } from "@/lib/content";
import LegalDoc from "./LegalDoc";

export default function PrivacyPage({ content }: { content: PageContent }) {
  return <LegalDoc route="/privacy/" content={content} />;
}
