import data from "@/content/pages.json";

export type LinkItem = { label: string; href: string };
export type ImageRef = { src: string; alt: string };
export type Card = { title: string; body: string; href: string; cta: string; image: ImageRef | null; icon?: string };

export type Block =
  | { type: "heading"; level: number; text: string; id?: string; number?: string }
  | { type: "p"; html: string; tone?: "lead" | "note" | "strong" }
  | { type: "eyebrow"; text: string }
  | { type: "quote"; html: string; cite: string }
  | { type: "list"; ordered: boolean; items: string[] }
  | { type: "table"; rows: string[][] }
  | { type: "image"; src: string; alt: string; variant?: "icon" }
  | { type: "cards"; items: Card[] }
  | { type: "buttons"; items: LinkItem[] }
  | { type: "links"; items: LinkItem[] }
  | { type: "breadcrumb"; items: LinkItem[] }
  | { type: "faq"; q: string; blocks: Block[] }
  | { type: "anchor"; id: string }
  | { type: "hr" };

export type Hero = {
  breadcrumb: LinkItem[] | null;
  eyebrow: string;
  title: string;
  lead: Extract<Block, { type: "p" }>[];
  buttons: LinkItem[];
  image: ImageRef | null;
};

export type Family = "learn" | "hope" | "blog" | "page";

export type CrawledPage = {
  path: string;
  family: Family;
  title: string;
  description: string;
  ogImage: string | null;
  jsonld: unknown[];
  hero: Hero;
  toc: { id: string; text: string }[];
  sections: { cls: string; id?: string; blocks: Block[] }[];
  cluster?: string;
};

const pages = (data as unknown as { pages: CrawledPage[] }).pages;
const byPath = new Map(pages.map((p) => [p.path, p]));

export const allPages = (): CrawledPage[] => pages;
export const getPage = (path: string): CrawledPage | undefined => byPath.get(path);

export const familyLabel: Record<Family, LinkItem | null> = {
  learn: { label: "Learn", href: "/learn" },
  hope: { label: "Find Hope", href: "/hope" },
  blog: { label: "Blog", href: "/blog" },
  page: null,
};
