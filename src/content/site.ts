const CDN = "https://cdn.prod.website-files.com/699d0d5e19379cf37d6d6f80";
const BLOG_CDN = "https://cdn.prod.website-files.com/6a8455fe05515d512ce9033b";

export type Link = { label: string; href: string };

export type ImageAsset = { src: string; alt: string; width: number; height: number };

export const site = {
  name: "Come See Why",
  title: "Come See Why | Find Hope. Explore Truth. Meet Jesus.",
  description:
    "Whatever brought you here—questions, pain, or a fresh start—you’re welcome here. Explore hope in Jesus, who died for our sins and rose from the dead.",
  tagline: "Come See Why plants seeds. Jesus changes hearts.",
  logo: {
    light: { src: `${CDN}/6a9004dd5b6b9edf9b2d22fb_csw-transparent-256.png`, alt: "Come See Why", width: 256, height: 256 },
    dark: { src: `${CDN}/6a9000f8db28f1e1126c9136_csw-dark-256.png`, alt: "Come See Why", width: 256, height: 256 },
  },
} as const;

export const primaryNav: Link[] = [
  { label: "Find Hope", href: "/hope" },
  { label: "Learn", href: "/learn" },
  { label: "Gospel", href: "/gospel" },
  { label: "Follow Jesus", href: "/follow-jesus" },
  { label: "Lumen", href: "/lumen" },
  { label: "Testimonies", href: "/testimonials" },
  { label: "Blog", href: "/blog" },
];

export const startHere: Link = { label: "Start Here", href: "/start" };

export const hero = {
  eyebrow: "Hope in the risen Jesus",
  headline: ["Find hope.", "Explore truth.", "Meet Jesus."],
  lede: "Whatever brought you here—questions, pain, or a fresh start—you’re welcome here.",
  questions: [
    "Is God real?",
    "Can I trust the Bible?",
    "Why does God allow suffering?",
    "What does Christianity actually teach?",
    "Who is Jesus, really?",
  ],
  body: "Our hope is in Jesus Christ, God the Son, who died for our sins and rose from the dead. Explore His Word, bring your questions, and take one honest step at a time.",
  primary: { label: "Start Here", href: "/start" },
  secondary: { label: "Explore the Gospel", href: "/gospel" },
  note: "You don’t have to have it all figured out. Come See Why plants seeds. Jesus changes hearts.",
  quickPathsLabel: "Where are you today?",
};

export type IconName = "hope" | "questions" | "lumen" | "life" | "gospel" | "unsure";

export type QuickPath = { label: string; cue: string; href: string; tone: "green" | "navy" | "terracotta" | "gold"; icon: IconName };

export const quickPaths: QuickPath[] = [
  { cue: "I’m going through something.", label: "Find Hope", href: "/hope", tone: "green", icon: "hope" },
  { cue: "I have questions about Christianity.", label: "Explore the Evidence", href: "/learn", tone: "navy", icon: "questions" },
  { cue: "I want to understand Christianity.", label: "Understand the Gospel", href: "/gospel", tone: "terracotta", icon: "gospel" },
  { cue: "Honestly, I’m not sure.", label: "Help Me Start", href: "/start", tone: "gold", icon: "unsure" },
];

export type VisitorPath = { title: string; body: string; cta: Link; image: ImageAsset; icon: IconName };

const pathImage = (file: string, w = 1000, h = 750): ImageAsset => ({ src: `${CDN}/${file}`, alt: "", width: w, height: h });

export const paths = {
  eyebrow: "Choose your path",
  headline: "Start with what brought you here.",
  intro:
    "You do not need to know where you fit or what you believe before you begin. Choose the path that sounds closest to where you are right now.",
  items: [
    {
      title: "I’m going through something.",
      body: "Find Scripture, practical next steps, and hope in Jesus for what you are facing.",
      cta: { label: "Find Hope", href: "/hope" },
      icon: "hope",
      image: pathImage("6a870cb1fe26d9a01b15b79d_01.png"),
    },
    {
      title: "I have questions about Christianity.",
      body: "Bring your questions about God, Jesus, the Resurrection, the Bible, and science. Explore the reasons for the faith we share.",
      cta: { label: "Explore the Evidence", href: "/learn" },
      icon: "questions",
      image: pathImage("6a870cb238058ee0f70e4646_02.png"),
    },
    {
      title: "I have a question.",
      body: "Lumen, our Scripture guide, is still in development and can’t answer questions yet. See what it will do and how we’re building it carefully.",
      cta: { label: "About Lumen", href: "/lumen" },
      icon: "lumen",
      image: pathImage("6a870cb27c34f170614633d1_04.png"),
    },
    {
      title: "I’m curious about life with Jesus.",
      body: "See what following Jesus looks like on an ordinary Tuesday: grace, prayer, the Bible, baptism and church, one honest step at a time.",
      cta: { label: "See Life With Jesus", href: "/follow-jesus" },
      icon: "life",
      image: pathImage("6a8ed808ba78a451e114b2e4_bible-3.png", 1000, 1000),
    },
    {
      title: "I want to understand Christianity.",
      body: "Discover the good news: Jesus died for our sins, rose again, and invites us into new life with Him.",
      cta: { label: "Understand the Gospel", href: "/gospel" },
      icon: "gospel",
      image: pathImage("6a870cb29ee27d10a40502f0_05.png"),
    },
    {
      title: "Honestly, I’m not sure.",
      body: "That’s okay. Most of us weren’t either. Tell us roughly where you are, and we’ll help you find a good place to begin.",
      cta: { label: "Help Me Start", href: "/start" },
      icon: "unsure",
      image: pathImage("6a870cb1a6d705da0c02be12_06.png"),
    },
  ] satisfies VisitorPath[],
};

export const hope = {
  eyebrow: "Find Hope",
  headline: "Whatever brought you here, you don't have to pretend you're fine.",
  body: [
    "Some questions come from curiosity. Others come because life hurts. If you are facing anxiety, grief, loneliness, shame, addiction, a painful relationship, or something you can barely put into words, you are welcome here.",
    "Our hope is in Jesus. He meets us with grace and truth. Explore Scripture in context, practical next steps, and ways to find the support you need.",
  ],
  cta: { label: "Find Hope for What You're Facing", href: "/hope" },
  allTopics: { label: "View all hope topics", href: "/hope" },
  image: { src: `${CDN}/6a85ba5e7c26a3b73f0ccc2d_hero-bg.png`, alt: "A person sitting on a hillside, looking out over mountains at sunrise", width: 1536, height: 1024 },
  moreTopicsLabel: "Show all hope topics",
  moreTopics: [
    { label: "Divorce", href: "/hope/divorce" },
    { label: "Purpose", href: "/hope/purpose" },
    { label: "Feeling Unforgivable", href: "/hope/feeling-unforgivable" },
    { label: "Loss", href: "/hope/loss" },
    { label: "Fear of Death", href: "/hope/fear-of-death" },
    { label: "Church Hurt", href: "/hope/church-hurt" },
    { label: "Anger", href: "/hope/anger" },
    { label: "Worry", href: "/hope/worry" },
    { label: "Financial Fear", href: "/hope/financial-fear" },
    { label: "Betrayal", href: "/hope/betrayal" },
    { label: "Temptation", href: "/hope/temptation" },
    { label: "Feeling Abandoned by God", href: "/hope/feeling-abandoned-by-god" },
    { label: "Parenting Stress", href: "/hope/parenting-stress" },
  ] satisfies Link[],
  topics: [
    { label: "Anxiety", href: "/hope/anxiety" },
    { label: "Fear", href: "/hope/fear" },
    { label: "Depression", href: "/hope/depression" },
    { label: "Grief", href: "/hope/grief" },
    { label: "Loneliness", href: "/hope/loneliness" },
    { label: "Shame", href: "/hope/shame" },
    { label: "Guilt", href: "/hope/guilt" },
    { label: "Addiction", href: "/hope/addiction" },
    { label: "Marriage", href: "/hope/marriage" },
    { label: "Forgiveness", href: "/hope/forgiveness" },
    { label: "Doubt", href: "/hope/doubt" },
    { label: "Prayer", href: "/follow-jesus#pray-honestly" },
  ] satisfies Link[],
};

export const subpageHero = { verse: { text: "Come and see", reference: "John 1:39" } };

export type TruthCard = { title: string; body: string; href: string; image: ImageAsset };

const truthImage = (file: string): ImageAsset => ({ src: `${CDN}/${file}`, alt: "", width: 800, height: 600 });

export const truth = {
  eyebrow: "Learn",
  headline: "We trust Jesus. Your questions are welcome.",
  body: [
    "We believe God made us, Scripture is His Word, and Jesus rose from the dead. We also believe your questions deserve thoughtful answers.",
    "Explore the historical testimony about Jesus, how the Bible was preserved, and the relationship between science and faith. We explain our reasons, consider serious objections, and link to sources you can read for yourself. You can investigate honestly and take your time. We are glad you are here.",
  ],
  cta: { label: "Explore the Questions", href: "/learn" },
  featureCta: "Explore topic",
  cards: [
    { title: "Does God Exist?", body: "Explore the major arguments and evidence surrounding God's existence.", href: "/learn/does-god-exist", image: truthImage("6a86f4222a046655d8f94ff5_does-god-exist.png") },
    { title: "Jesus & History", body: "Get to know Jesus through the ancient sources about His life, death, and resurrection.", href: "/learn/jesus-history", image: truthImage("6a86f422610a44a2490717a6_jesus-history.png") },
    { title: "The Resurrection", body: "Jesus rose from the dead. Explore the historical case for the hope we have in Him.", href: "/learn/evidence-for-resurrection", image: truthImage("6a86f422e8dca8aff584932c_resurrection.png") },
    { title: "Can We Trust the Bible?", body: "Explore manuscripts, transmission, canon, archaeology, history, and objections.", href: "/learn/bible-reliability", image: truthImage("6a86f422e81d8877b84c50df_trust-bible.png") },
    { title: "Science & Faith", body: "Explore God’s creation, scientific discovery, and honest questions about how they fit together.", href: "/learn/science-faith", image: truthImage("6a86f4224cb546e60aff67cd_science-faith.png") },
    { title: "Faith Basics", body: "Get clear, welcoming answers about Jesus, grace, forgiveness, prayer, and following Him.", href: "/learn/faith-basics", image: truthImage("6a86f4224e2745aba4ee6c34_faith-basics.png") },
  ] satisfies TruthCard[],
};

export const meetJesus = {
  eyebrow: "Meet Jesus",
  headline: ["Jesus is alive.", "His invitation is for you."],
  body: [
    "We believe in one God—Father, Son, and Holy Spirit. They are three distinct Persons, fully and equally God, sharing one divine being.",
    "Jesus is the eternal Son of God who became truly human. He entered our world, lived without sin, and gave His life on the cross for us. He rose bodily from the dead. He is alive today.",
    "Through Jesus, we receive forgiveness and new life by grace through faith. You can come to Him honestly, with your need and your questions. If you are wondering who He is or what following Him means, start here. We would love to help you take the next step.",
  ],
  actions: [
    { label: "Who Is Jesus?", href: "/learn/who-is-jesus" },
    { label: "Understand the Gospel", href: "/gospel" },
  ] satisfies Link[],
  gospelLabel: "The Gospel in one view",
  gospelSteps: ["God", "Humanity", "Sin", "Jesus", "Cross", "Resurrection", "Grace", "Repentance & Faith", "New Life"],
};

export const lumen = {
  eyebrow: "Meet Lumen",
  status: "In development",
  headline: "You don't need to know where to look. Just ask.",
  body: [
    "Have a question about Jesus, faith, or something you’re facing? Lumen is still in development and is not available to answer questions yet.",
    "For now, explore Learn for questions about faith, Find Hope for difficult seasons, or the Gospel to begin with Jesus.",
  ],
  links: [
    { label: "Learn", href: "/learn" },
    { label: "Find Hope", href: "/hope" },
    { label: "Gospel", href: "/gospel" },
  ] satisfies Link[],
  cta: { label: "About Lumen", href: "/lumen" },
};

export const testimonies = {
  eyebrow: "Testimonies Are Being Prepared",
  headline: "Sometimes a question becomes personal.",
  body: "Following Jesus reaches into ordinary life: our questions, relationships, struggles, and hopes. We’re preparing a collection of personal testimonies. Learn how we’ll share each person’s account with honesty, care, and respect for privacy.",
  cta: { label: "Our Approach to Testimonies", href: "/testimonials" },
  image: { src: `${CDN}/6a887cef9e0455e09d4b9945_community.png`, alt: "", width: 900, height: 600 },
};

export type Article = { title: string; excerpt: string; href: string; image: ImageAsset };

export const articles = {
  headline: "From the blog",
  all: { label: "See all articles", href: "/blog" },
  items: [
    {
      title: "What to Say to a Grieving Friend on an Ordinary Tuesday",
      excerpt: "After the funeral, a familiar name, a specific offer, or a quiet visit can mean more than a carefully polished message.",
      href: "/blogs/what-to-say-to-a-grieving-friend-on-an-ordinary-tuesday",
      image: { src: `${BLOG_CDN}/6b06c7d8533771315249bacb_Grieving%20Friend.webp`, alt: "", width: 1200, height: 800 },
    },
    {
      title: "How to Read a Gospel When You Have Questions",
      excerpt: "Open one encounter with Jesus and follow the conversation. Your hardest question can come with you, and you don’t need answers before you start.",
      href: "/blogs/reading-a-gospel-when-you-have-questions",
      image: { src: `${BLOG_CDN}/6b06c797b8dd96e065bc7b39_Read%20a%20Gospel.webp`, alt: "", width: 1200, height: 800 },
    },
    {
      title: "A First Prayer After a Long Silence",
      excerpt: "When it has been a long time since you prayed, the first honest sentence can be the hardest. Here is a place to begin.",
      href: "/blogs/a-first-prayer-after-a-long-silence",
      image: { src: `${BLOG_CDN}/6b06c767211a1298c236fa1b_a%20first%20prayer.webp`, alt: "", width: 1200, height: 800 },
    },
  ] satisfies Article[],
};

export const closing = {
  eyebrow: "You don't have to have everything figured out.",
  headline: "Your Journey Matters.",
  body: "Maybe you came looking for answers. Maybe life has been heavy. Maybe you have a question you have never felt comfortable asking. You are welcome here. Start where you are, and let us help you take a step toward Jesus.",
  actions: [
    { label: "Start Here", href: "/start" },
    { label: "About Lumen", href: "/lumen" },
  ] satisfies Link[],
};

export const footer = {
  blurb: "Come See Why plants seeds. Jesus changes hearts. We trust the risen Jesus and welcome your questions. Take your next step with Him.",
  columns: [
    {
      heading: "Explore",
      links: [
        { label: "Start", href: "/start" },
        { label: "Find Hope", href: "/hope" },
        { label: "Learn", href: "/learn" },
        { label: "Blog", href: "/blog" },
        { label: "Resources", href: "/resources" },
        { label: "Testimonies", href: "/testimonials" },
        { label: "Gospel", href: "/gospel" },
      ],
    },
    {
      heading: "Grow",
      links: [
        { label: "Follow Jesus", href: "/follow-jesus" },
        { label: "One More Light", href: "/one-more-light" },
        { label: "Lumen", href: "/lumen" },
      ],
    },
  ] satisfies { heading: string; links: Link[] }[],
  legal: [
    { label: "Lumen Privacy", href: "/lumen-privacy" },
    { label: "How Lumen Works", href: "/how-lumen-works" },
  ] satisfies Link[],
  copyright: `© ${new Date().getFullYear()} Come See Why. All rights reserved.`,
};

export type StoryChapter = { id: string; marker: string; title: string; heading: string; body: string; cta: Link };

export const story = {
  label: "Hope in the risen Jesus",
  chapters: [
    {
      id: "story-hope",
      marker: "01",
      title: "Find hope.",
      heading: "Whatever brought you here, you don't have to pretend you're fine.",
      body: "Find Scripture, practical next steps, and hope in Jesus for what you are facing.",
      cta: { label: "Find Hope", href: "/hope" },
    },
    {
      id: "story-truth",
      marker: "02",
      title: "Explore truth.",
      heading: "We trust Jesus. Your questions are welcome.",
      body: "Bring your questions about God, Jesus, the Resurrection, the Bible, and science. Explore the reasons for the faith we share.",
      cta: { label: "Explore the Evidence", href: "/learn" },
    },
    {
      id: "story-jesus",
      marker: "03",
      title: "Meet Jesus.",
      heading: "Jesus is alive. His invitation is for you.",
      body: "Discover the good news: Jesus died for our sins, rose again, and invites us into new life with Him.",
      cta: { label: "Understand the Gospel", href: "/gospel" },
    },
  ] satisfies StoryChapter[],
};

export type BookCallout = { id: string; word: string; body: string; cta: Link };

export const bookHero = {
  noteLabel: "Words marked on the page",
  pageLabel: "On the open book",
  page: {
    label: "Come See Why",
    title: "Hope in the risen Jesus",
    paragraphs: [
      "Whatever brought you here—questions, pain, or a fresh start—you’re welcome here.",
      "Our {A}hope is in Jesus Christ, God the Son, who died for our sins and rose from the dead. Explore His Word, bring your {B}questions, and take one honest step at a time.",
      "You don’t have to have it all figured out. Come See Why plants seeds. {C}Jesus changes hearts.",
    ],
  },
  callouts: [
    { id: "A", word: "Hope", body: "Find Scripture, practical next steps, and hope in Jesus for what you are facing.", cta: { label: "Find Hope", href: "/hope" } },
    { id: "B", word: "Questions", body: "Bring your questions about God, Jesus, the Resurrection, the Bible, and science.", cta: { label: "Explore the Evidence", href: "/learn" } },
    { id: "C", word: "Jesus", body: "Jesus died for our sins, rose again, and invites us into new life with Him.", cta: { label: "Understand the Gospel", href: "/gospel" } },
  ] satisfies BookCallout[],
};
