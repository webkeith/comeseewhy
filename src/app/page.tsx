import { ArticleCards } from "@/components/ArticleCards";
import { ClosingInvitation } from "@/components/ClosingInvitation";
import { ManuscriptHero } from "@/components/manuscript-hero/ManuscriptHero";
import { HopeSection } from "@/components/HopeSection";
import { LumenAndTestimonies } from "@/components/LumenAndTestimonies";
import { MeetJesus } from "@/components/MeetJesus";
import { TruthSection } from "@/components/TruthSection";
import { VisitorPaths } from "@/components/VisitorPaths";
import { site } from "@/content/site";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: site.name,
  url: "https://www.comeseewhy.com",
  description: site.description,
};

export default function HomePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <ManuscriptHero />
      <VisitorPaths />
      <HopeSection />
      <TruthSection />
      <MeetJesus />
      <LumenAndTestimonies />
      <ArticleCards />
      <ClosingInvitation />
    </>
  );
}
