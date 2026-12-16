import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticleLayout } from "@/components/page/ArticleLayout";
import { PageBands } from "@/components/page/PageBands";
import { PageHero } from "@/components/page/PageHero";
import { DocumentLayout } from "@/components/family/layouts/DocumentLayout";
import { GospelLayout } from "@/components/family/layouts/GospelLayout";
import { HopeHubLayout } from "@/components/family/layouts/HopeHubLayout";
import { HopeTopicLayout } from "@/components/family/layouts/HopeTopicLayout";
import { LearnArticleLayout } from "@/components/family/layouts/LearnArticleLayout";
import { MissionLayout } from "@/components/family/layouts/MissionLayout";
import { ResourcesLayout } from "@/components/family/layouts/ResourcesLayout";
import { layoutFor } from "@/lib/layouts";
import { allPages, getPage } from "@/lib/pages";

type Params = { slug: string[] };

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return allPages().map((p) => ({ slug: p.path.split("/").filter(Boolean) }));
}

const pathFrom = (slug: string[]) => `/${slug.join("/")}`;

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const page = getPage(pathFrom(slug));
  if (!page) return {};
  return {
    title: page.title,
    description: page.description,
    alternates: { canonical: page.path },
    openGraph: {
      type: page.family === "page" ? "website" : "article",
      url: page.path,
      title: page.title,
      description: page.description,
      ...(page.ogImage ? { images: [{ url: page.ogImage }] } : {}),
    },
  };
}

export default async function CrawledRoute({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const page = getPage(pathFrom(slug));
  if (!page) notFound();

  const isArticle = page.family !== "page";
  const pages = allPages();
  const index = pages.findIndex((p) => p.path === page.path);
  const siblings = isArticle
    ? pages.filter((p) => p.family === page.family && p.path !== page.path && (!page.cluster || p.cluster === page.cluster))
    : [];
  const related = siblings
    .slice()
    .sort((a, b) => Math.abs(pages.indexOf(a) - index) - Math.abs(pages.indexOf(b) - index))
    .slice(0, 6)
    .map((p) => ({ path: p.path, title: p.hero.title || p.title }));

  const existing = page.jsonld.map((ld, i) => (
    <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
  ));

  const layout = layoutFor(page.path);
  if (layout) {
    return (
      <>
        {existing}
        {layout === "hope-topic" && <HopeTopicLayout page={page} related={related} />}
        {layout === "learn-article" && <LearnArticleLayout page={page} />}
        {layout === "gospel" && <GospelLayout page={page} />}
        {layout === "hope-hub" && <HopeHubLayout page={page} />}
        {layout === "resources" && <ResourcesLayout page={page} />}
        {layout === "mission" && <MissionLayout page={page} />}
        {layout === "document" && <DocumentLayout page={page} />}
      </>
    );
  }

  return (
    <>
      {page.jsonld.map((ld, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      ))}
      <PageHero page={page} />
      {isArticle ? <ArticleLayout page={page} related={related} /> : <PageBands page={page} />}
    </>
  );
}
