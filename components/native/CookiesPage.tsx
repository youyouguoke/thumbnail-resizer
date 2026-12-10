import type { PageContent } from "@/lib/content";
import LegalDoc from "./LegalDoc";

export default function CookiesPage({ content }: { content: PageContent }) {
  return <LegalDoc route="/cookies/" content={content} />;
}
