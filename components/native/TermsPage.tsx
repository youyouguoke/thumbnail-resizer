import type { PageContent } from "@/lib/content";
import LegalDoc from "./LegalDoc";

export default function TermsPage({ content }: { content: PageContent }) {
  return <LegalDoc route="/terms/" content={content} />;
}
