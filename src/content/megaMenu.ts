import clusters from "./clusters.json";

export type MegaLink = { label: string; href: string };
export type MegaGroup = { title: string; href?: string; links: MegaLink[] };
export type MegaFeature = { eyebrow: string; title: string; body: string; href: string; cta: string };
export type NavItem =
  | { kind: "link"; label: string; href: string }
  | { kind: "mega"; id: string; label: string; href: string; groups: MegaGroup[]; feature: MegaFeature };

const hope = (label: string, slug = label.toLowerCase().replace(/\s+/g, "-")): MegaLink => ({ label, href: `/hope/${slug}` });

const clusterLabels: Record<string, string> = {
  "/learn/does-god-exist": "Does God exist?",
  "/learn/jesus-history": "Jesus & history",
  "/learn/bible-reliability": "Can we trust the Bible?",
  "/learn/science-faith": "Science & faith",
  "/learn/faith-basics": "Christianity, explained",
};

export const navItems: NavItem[] = [
  {
    kind: "mega",
    id: "mega-hope",
    label: "Find Hope",
    href: "/hope",
    groups: [
      { title: "Heavy feelings", links: [hope("Anxiety"), hope("Worry"), hope("Fear"), hope("Depression"), hope("Anger"), hope("Loneliness")] },
      { title: "Loss and pain", links: [hope("Grief"), hope("Loss"), hope("Fear of Death"), hope("Feeling Abandoned by God"), hope("Church Hurt"), hope("Betrayal")] },
      { title: "Relationships and life", links: [hope("Marriage"), hope("Divorce"), hope("Parenting Stress"), hope("Financial Fear"), hope("Purpose"), hope("Forgiveness")] },
      { title: "Faith and conscience", links: [hope("Doubt"), hope("Guilt"), hope("Shame"), hope("Feeling Unforgivable"), hope("Temptation"), hope("Addiction")] },
    ],
    feature: {
      eyebrow: "Find Hope",
      title: "Whatever brought you here, you don't have to pretend you're fine.",
      body: "Find Scripture, practical next steps, and hope in Jesus for what you are facing.",
      href: "/hope",
      cta: "See all hope topics",
    },
  },
  {
    kind: "mega",
    id: "mega-learn",
    label: "Learn",
    href: "/learn",
    groups: clusters.map((c) => ({
      title: clusterLabels[c.hub] ?? c.title,
      href: c.hub,
      links: c.members.slice(0, 3).map((m) => ({ label: m.title, href: m.path })),
    })),
    feature: {
      eyebrow: "Learn",
      title: "We trust Jesus. Your questions are welcome.",
      body: "Explore the historical testimony about Jesus, how the Bible was preserved, and the relationship between science and faith.",
      href: "/learn",
      cta: "Explore all questions",
    },
  },
  {
    kind: "mega",
    id: "mega-gospel",
    label: "Gospel",
    href: "/gospel",
    groups: [
      {
        title: "The good news",
        href: "/gospel",
        links: [
          { label: "What Is the Gospel?", href: "/gospel" },
          { label: "Who is Jesus?", href: "/learn/who-is-jesus" },
          { label: "Why did Jesus die?", href: "/learn/why-did-jesus-die" },
          { label: "What is salvation?", href: "/learn/what-is-salvation" },
          { label: "What is grace?", href: "/learn/what-is-grace" },
        ],
      },
      {
        title: "Follow Jesus",
        href: "/follow-jesus",
        links: [
          { label: "Begin with Jesus", href: "/follow-jesus#begin-with-jesus" },
          { label: "Read the Bible", href: "/follow-jesus#read-the-bible" },
          { label: "First-week readings", href: "/follow-jesus#first-week" },
          { label: "Prayer", href: "/follow-jesus#pray-honestly" },
          { label: "Church", href: "/follow-jesus#find-a-church" },
          { label: "Baptism", href: "/follow-jesus#baptism" },
        ],
      },
      {
        title: "Keep going",
        links: [
          { label: "Resources", href: "/resources" },
          { label: "Testimonies", href: "/testimonials" },
          { label: "One More Light", href: "/one-more-light" },
          { label: "Start Here", href: "/start" },
        ],
      },
    ],
    feature: {
      eyebrow: "Meet Jesus",
      title: "Jesus is alive. His invitation is for you.",
      body: "Discover the good news: Jesus died for our sins, rose again, and invites us into new life with Him.",
      href: "/gospel",
      cta: "Understand the Gospel",
    },
  },
  { kind: "link", label: "Resources", href: "/resources" },
  { kind: "link", label: "Blog", href: "/blog" },
  { kind: "link", label: "Lumen", href: "/lumen" },
];
