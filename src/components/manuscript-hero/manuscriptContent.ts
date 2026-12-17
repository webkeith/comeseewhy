export type Spread = {
  id: string;
  label: string;
  reference: string;
  passage: string[];
  source: { topic: string; title: string; href: string; lead: string };
  also: string[];
  audio?: string;
};

export const manuscript = {
  translation: "NKJV",
  hint: "Click to Explore & Turn Pages",
  opening: "psalm34",
  cards: {
    source: "Where this appears",
    audio: "Listen to Audio",
    also: "Also on this page",
  },
};

export const passageUrl = (ref: string) =>
  `https://www.biblegateway.com/passage/?search=${encodeURIComponent(ref.replace(/–/g, "-"))}&version=NKJV`;

export const spreads: Spread[] = [
  {
    id: "genesis",
    label: "Genesis",
    reference: "Genesis 1:1",
    passage: [
      "In the beginning God created the heavens and the earth."
    ],
    source: {
      topic: "Does the universe’s beginning point beyond the universe?",
      title: "Does the universe’s beginning point beyond the universe?",
      href: "/learn/beginning-of-universe",
      lead: "Cosmology gives us a remarkable history of the early universe. Whether that history points to a Creator requires another careful step."
    },
    also: []
  },
  {
    id: "psalm19",
    label: "Psalms",
    reference: "Psalm 19:1",
    passage: [
      "The heavens declare the glory of God; And the firmament shows His handiwork."
    ],
    source: {
      topic: "Does the fine-tuning of the universe provide evidence for design?",
      title: "Does the fine-tuning of the universe provide evidence for design?",
      href: "/learn/fine-tuning-universe",
      lead: "The universe allows stars, chemistry, and living observers to exist. Does that fact support design, and how strong are the alternatives?"
    },
    also: []
  },
  {
    id: "psalm34",
    label: "Psalms",
    reference: "Psalm 34:18",
    passage: [
      "The LORD is near to those who have a broken heart, And saves such as have a contrite spirit."
    ],
    source: {
      topic: "Find Hope for What You're Facing",
      title: "Find Hope for What You're Facing",
      href: "/hope",
      lead: "If you’re anxious, grieving, lonely, ashamed, or carrying something hard to explain, you are welcome here. Start with what you’re facing. You’ll find Scripture in context, practical next steps, and ways to get support."
    },
    also: []
  },
  {
    id: "matthew",
    label: "Matthew",
    reference: "Matthew 6:34",
    passage: [
      "Therefore do not worry about tomorrow, for tomorrow will worry about its own things.",
      "Sufficient for the day is its own trouble."
    ],
    source: {
      topic: "Anxiety",
      title: "What Does the Bible Say About Anxiety?",
      href: "/hope/anxiety",
      lead: "The Bible invites us to bring our worries to God because He cares for us. Jesus directs us to the Father's care, and Philippians 4:6–7 teaches us to pray about the things weighing on our hearts. You can come to Him with your anxiety still present."
    },
    also: [
      "Philippians 4:6–7",
      "1 Peter 5:7",
      "Psalm 56:3"
    ]
  },
  {
    id: "john10",
    label: "John",
    reference: "John 10:11",
    passage: [
      "I am the good shepherd. The good shepherd gives His life for the sheep."
    ],
    source: {
      topic: "Church Hurt",
      title: "What Does the Bible Say About Church Hurt?",
      href: "/hope/church-hurt",
      lead: "Jesus sees people who have been wounded by those entrusted with their care. He is the Good Shepherd who gives His life for His sheep. You can bring Him your hurt and seek trustworthy support."
    },
    also: [
      "Mark 10:43",
      "1 Timothy 5:21"
    ]
  },
  {
    id: "romans3",
    label: "Romans",
    reference: "Romans 3:23",
    passage: [
      "For all have sinned and fall short of the glory of God."
    ],
    source: {
      topic: "What Is the Gospel?",
      title: "What Is the Gospel?",
      href: "/gospel",
      lead: "The gospel is the good news of Jesus Christ. He is God the Son, who became human, died for our sins, and rose bodily from the dead. By grace, God forgives and gives new life to those who turn from sin and trust in Jesus."
    },
    also: [
      "1 Corinthians 15:17",
      "Ephesians 2:8–9"
    ]
  },
  {
    id: "john6",
    label: "John",
    reference: "John 6:37",
    passage: [
      "All that the Father gives Me will come to Me, and the one who comes to Me I will by no means cast out."
    ],
    source: {
      topic: "Feeling Unforgivable",
      title: "Feeling Unforgivable: Biblical Hope & Help",
      href: "/hope/feeling-unforgivable",
      lead: "Jesus came to save sinners, and His invitation to come to Him is real. Feeling unforgivable is a painful place to be, but fear alone is not the measure of His mercy."
    },
    also: [
      "Mark 3:28",
      "Mark 3:29",
      "Mark 3:30",
      "1 Timothy 1:13"
    ]
  },
  {
    id: "ephesians",
    label: "Ephesians",
    reference: "Ephesians 2:8–9",
    passage: [
      "For by grace you have been saved through faith, and that not of yourselves; it is the gift of God, not of works, lest anyone should boast."
    ],
    source: {
      topic: "What Is the Gospel?",
      title: "What Is the Gospel?",
      href: "/gospel",
      lead: "The gospel is the good news of Jesus Christ. He is God the Son, who became human, died for our sins, and rose bodily from the dead. By grace, God forgives and gives new life to those who turn from sin and trust in Jesus."
    },
    also: [
      "Romans 3:23",
      "1 Corinthians 15:17"
    ]
  },
  {
    id: "romans8",
    label: "Romans",
    reference: "Romans 8:38–39",
    passage: [
      "For I am persuaded that neither death nor life, nor angels nor principalities nor powers, nor things present nor things to come, nor height nor depth, nor any other created thing, shall be able to separate us from the love of God which is in Christ Jesus our Lord."
    ],
    source: {
      topic: "Feeling Abandoned by God",
      title: "Feeling Abandoned by God: Biblical Hope & Help",
      href: "/hope/feeling-abandoned-by-god",
      lead: "Maybe you are still praying, and the hardest part is the silence afterward. Psalm 13 gives you words for that very place. Its writer asks how long he will feel forgotten and keeps speaking directly to God."
    },
    also: [
      "Psalm 13:2",
      "Psalm 88:14",
      "Mark 15:34"
    ]
  }
];
