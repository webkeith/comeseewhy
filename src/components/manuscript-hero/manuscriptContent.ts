export type CrossRef = { ref: string; note: string };

export type Spread = {
  id: string;
  kind: "book" | "theme";
  label: string;
  reference: string;
  passage: string[];
  meaning: { term: string; translit: string; gloss: string; body: string };
  context: { body: string; link?: { label: string; href: string } };
  crossRefs: CrossRef[];
  audio?: string;
};

export const manuscript = {
  headline: ["Find Hope.", "Explore Truth.", "Meet Jesus."],
  lede: "An interactive journey through the ancient scriptures. Turn pages, uncover historical context, and discover timeless truth.",
  primary: "Start Exploring",
  secondary: "Watch Intro",
  introVideo: { src: "", title: "Come See Why introduction" },
  translation: "King James Version",
  hint: "Click to Explore & Turn Pages",
  hotspots: {
    meaning: "Uncover Meaning",
    context: "Historical Context",
    audio: "Listen to Audio",
    crossRefs: "Cross-References",
  },
};

export const passageUrl = (ref: string) =>
  `https://www.biblegateway.com/passage/?search=${encodeURIComponent(ref.replace(/–/g, "-"))}&version=KJV`;

export const spreads: Spread[] = [
  {
    id: "matthew",
    kind: "book",
    label: "Matthew",
    reference: "Matthew 11:28–30",
    passage: [
      "Come unto me, all ye that labour and are heavy laden, and I will give you rest.",
      "Take my yoke upon you, and learn of me; for I am meek and lowly in heart: and ye shall find rest unto your souls.",
      "For my yoke is easy, and my burden is light.",
    ],
    meaning: {
      term: "ζυγός",
      translit: "zygos",
      gloss: "yoke",
      body: "A yoke is the wooden beam that joins two working animals so they pull together. Jesus uses the picture for learning from him: to take his yoke is to walk and work alongside him.",
    },
    context: {
      body: "Jewish teachers of the period spoke of taking on the “yoke” of God’s law and of a teacher’s instruction. Jesus’ first hearers would have recognised the image, and noticed that he invites people to himself.",
      link: { label: "Find Hope", href: "/hope" },
    },
    crossRefs: [
      { ref: "Jeremiah 6:16", note: "Rest for your souls" },
      { ref: "Isaiah 55:1–3", note: "An invitation to come" },
      { ref: "1 John 5:3", note: "His commandments are not grievous" },
    ],
  },
  {
    id: "mark",
    kind: "book",
    label: "Mark",
    reference: "Mark 1:14–15",
    passage: [
      "Now after that John was put in prison, Jesus came into Galilee, preaching the gospel of the kingdom of God,",
      "And saying, The time is fulfilled, and the kingdom of God is at hand: repent ye, and believe the gospel.",
    ],
    meaning: {
      term: "εὐαγγέλιον",
      translit: "euangelion",
      gloss: "gospel, good news",
      body: "The word means a good announcement. Mark opens his book with it (Mark 1:1) and here places it on Jesus’ own lips.",
    },
    context: {
      body: "Mark sets this just after John the Baptist is arrested. Jesus begins preaching in Galilee, the northern region where he grew up.",
      link: { label: "Understand the Gospel", href: "/gospel" },
    },
    crossRefs: [
      { ref: "Mark 1:1", note: "The beginning of the gospel" },
      { ref: "Isaiah 52:7", note: "The one who brings good tidings" },
      { ref: "Matthew 4:17", note: "The same message in Matthew" },
    ],
  },
  {
    id: "luke",
    kind: "book",
    label: "Luke",
    reference: "Luke 15:20",
    passage: [
      "And he arose, and came to his father. But when he was yet a great way off, his father saw him, and had compassion, and ran, and fell on his neck, and kissed him.",
    ],
    meaning: {
      term: "σπλαγχνίζομαι",
      translit: "splanchnizomai",
      gloss: "to be moved with compassion",
      body: "The verb comes from a word for the inner organs, so it describes being moved deep within. The Gospels use it for Jesus’ own response to people in need, for example in Matthew 9:36.",
    },
    context: {
      body: "Jesus tells this parable after Pharisees and scribes complain that he welcomes sinners and eats with them (Luke 15:1–2). The father who runs to meet his son is his answer.",
      link: { label: "Can God forgive me?", href: "/learn/can-god-forgive-me" },
    },
    crossRefs: [
      { ref: "Luke 15:1–2", note: "Why Jesus told the parable" },
      { ref: "Psalm 103:13", note: "As a father pitieth his children" },
      { ref: "Isaiah 55:7", note: "He will abundantly pardon" },
    ],
  },
  {
    id: "john",
    kind: "book",
    label: "John",
    reference: "John 1:1–5",
    passage: [
      "In the beginning was the Word, and the Word was with God, and the Word was God.",
      "The same was in the beginning with God.",
      "All things were made by him; and without him was not any thing made that was made.",
      "In him was life; and the life was the light of men.",
      "And the light shineth in darkness; and the darkness comprehended it not.",
    ],
    meaning: {
      term: "λόγος",
      translit: "logos",
      gloss: "word",
      body: "Logos means word, message or reason. John uses it as a title for Jesus: the one through whom God speaks and through whom all things were made.",
    },
    context: {
      body: "John’s opening words echo the first line of Genesis, “In the beginning.” Readers who knew the Hebrew Scriptures would hear the creation account behind this passage.",
      link: { label: "Who is Jesus?", href: "/learn/who-is-jesus" },
    },
    crossRefs: [
      { ref: "Genesis 1:1–3", note: "In the beginning" },
      { ref: "Colossians 1:16–17", note: "All things created by him" },
      { ref: "Hebrews 1:1–3", note: "God has spoken by his Son" },
    ],
  },
  {
    id: "romans",
    kind: "book",
    label: "Romans",
    reference: "Romans 8:38–39",
    passage: [
      "For I am persuaded, that neither death, nor life, nor angels, nor principalities, nor powers, nor things present, nor things to come,",
      "Nor height, nor depth, nor any other creature, shall be able to separate us from the love of God, which is in Christ Jesus our Lord.",
    ],
    meaning: {
      term: "πέπεισμαι",
      translit: "pepeismai",
      gloss: "I am persuaded",
      body: "Paul writes this in the Greek perfect tense, which describes a settled state: he has been convinced and remains so.",
    },
    context: {
      body: "Paul wrote this letter to Christians in Rome, a church he had not yet visited (Romans 1:10–13). Chapter 8 closes with this list of things that cannot separate believers from God’s love.",
      link: { label: "Find Hope", href: "/hope" },
    },
    crossRefs: [
      { ref: "John 10:28–29", note: "No one shall pluck them out of my hand" },
      { ref: "Psalm 139:7–10", note: "Whither shall I go from thy spirit?" },
      { ref: "Romans 5:8", note: "God commendeth his love toward us" },
    ],
  },
  {
    id: "hope",
    kind: "theme",
    label: "Hope",
    reference: "Romans 15:13",
    passage: [
      "Now the God of hope fill you with all joy and peace in believing, that ye may abound in hope, through the power of the Holy Ghost.",
    ],
    meaning: {
      term: "ἐλπίς",
      translit: "elpis",
      gloss: "hope",
      body: "In the New Testament, hope is confident expectation resting on what God has promised, rather than wishful thinking.",
    },
    context: {
      body: "Just before this verse Paul quotes Isaiah’s promise about the root of Jesse, in whom the nations will trust (Romans 15:12). His prayer for hope follows from it.",
      link: { label: "Find Hope", href: "/hope" },
    },
    crossRefs: [
      { ref: "Isaiah 11:10", note: "The root of Jesse" },
      { ref: "Hebrews 6:19", note: "An anchor of the soul" },
      { ref: "1 Peter 1:3", note: "A lively hope by the resurrection" },
    ],
  },
  {
    id: "truth",
    kind: "theme",
    label: "Truth",
    reference: "John 14:6",
    passage: ["Jesus saith unto him, I am the way, the truth, and the life: no man cometh unto the Father, but by me."],
    meaning: {
      term: "ἀλήθεια",
      translit: "alētheia",
      gloss: "truth",
      body: "John’s Gospel uses this word often. Here Jesus does not only say that he teaches the truth; he says “I am” the truth.",
    },
    context: {
      body: "Jesus says this at his last meal with the disciples, in reply to Thomas, who has just said they do not know the way (John 14:5).",
      link: { label: "Explore the Evidence", href: "/learn" },
    },
    crossRefs: [
      { ref: "John 8:31–32", note: "The truth shall make you free" },
      { ref: "John 18:37", note: "To bear witness unto the truth" },
      { ref: "1 Timothy 2:5", note: "One mediator between God and men" },
    ],
  },
  {
    id: "jesus",
    kind: "theme",
    label: "Jesus",
    reference: "John 1:14",
    passage: [
      "And the Word was made flesh, and dwelt among us, (and we beheld his glory, the glory as of the only begotten of the Father,) full of grace and truth.",
    ],
    meaning: {
      term: "σκηνόω",
      translit: "skēnoō",
      gloss: "to dwell, to pitch a tent",
      body: "The verb is related to the word for a tent. It recalls the tabernacle, the tent where God’s presence dwelt among Israel.",
    },
    context: {
      body: "In Exodus, the glory of the Lord filled the tabernacle (Exodus 40:34). John says that the disciples saw that glory in Jesus.",
      link: { label: "Understand the Gospel", href: "/gospel" },
    },
    crossRefs: [
      { ref: "Exodus 40:34", note: "The glory filled the tabernacle" },
      { ref: "Philippians 2:6–8", note: "Made in the likeness of men" },
      { ref: "Colossians 1:19", note: "In him should all fulness dwell" },
    ],
  },
  {
    id: "timeline",
    kind: "theme",
    label: "Timeline",
    reference: "1 Corinthians 15:3–5",
    passage: [
      "For I delivered unto you first of all that which I also received, how that Christ died for our sins according to the scriptures;",
      "And that he was buried, and that he rose again the third day according to the scriptures:",
      "And that he was seen of Cephas, then of the twelve:",
    ],
    meaning: {
      term: "παραδίδωμι",
      translit: "paradidōmi",
      gloss: "to hand on, to deliver",
      body: "“Delivered” and “received” are the ordinary terms for passing on a tradition. Paul says he is handing on what was handed to him.",
    },
    context: {
      body: "Paul sets out the events in order: Christ died, was buried, rose on the third day, and was seen.",
      link: { label: "How early did Christians proclaim Jesus’ death and resurrection?", href: "/learn/early-christian-creeds" },
    },
    crossRefs: [
      { ref: "Isaiah 53:5–6", note: "Wounded for our transgressions" },
      { ref: "Luke 24:44–46", note: "It behoved Christ to suffer and to rise" },
      { ref: "Acts 2:23–24", note: "Whom God hath raised up" },
    ],
  },
];
