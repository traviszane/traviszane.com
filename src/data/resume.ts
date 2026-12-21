// The résumé page at /resume, plus the summary line on the homepage.
// Merges the owner's two résumé PDFs (Content/Brand Lead and Product Marketing Lead); `quest` links a line to the quest that shows the work.

export const HEADLINE =
  "Brand and product marketing leader with 10+ years helping AI and developer infra companies tell stories that inspire people to become users, buyers, and community champions. Expert at reaching developers and researchers, translating complex technology into GTM campaigns, and building AI-powered marketing systems that enable small teams to ship at enterprise scale.";

/** The homepage dialogue box, one entry per paragraph. */
export const INTRO = [
  "Welcome! My name is Travis Zane. I'm a brand and product expert with 10+ years taking frontier tech to market at startups backed by Founders Fund, a16z crypto, and Accel. I run marketing for AI, developer, and research products: the story, the GTM plan, and the content and community machines that connect both to business outcomes. As a writer and creator at heart, I publish books and build small tools on the weekends.",
  "Choose a character below to see where our paths might cross. I'd be happy to join your party.",
];

export const ROLE_LINE = "Brand & Product Marketing Lead · AI, Developer, & Research Products";

export interface Role {
  org: string;
  url?: string;
  title: string;
  years: string;
  /** What the company is and who backs it, in one line. */
  about?: string;
  points: { text: string; quest?: string }[];
}

export const ROLES: Role[] = [
  {
    org: "Lagrange Labs",
    url: "https://lagrange.dev",
    title: "Marketing Lead → Head of Marketing",
    years: "Jul 2024 – Present",
    about: "Verifiable AI company backed by Founders Fund; partners include NVIDIA, Intel, and AWS",
    points: [
      { text: "Led end-to-end GTM and brand narrative for the Lagrange Foundation's flagship launch (brand, social, growth, events, and PR): 71K+ registrations, 1.7M+ launch-day views and $500M+ in network value. Advised the exec team on real-time comms through market-moving cycles.", quest: "marketer/la-token-launch" },
      { text: "Directed the Turing Roulette AI tournament and the DeepProve launch: 144,309 unique users who generated 3.75M+ AI proofs, one of the largest ML activations to date.", quest: "marketer/deepprove-gtm" },
      { text: "Led the rebrand and open-source DeepProve GTM (ONNX, safetensors, GGUF) across web, video, and podcast, converting partners with decks and positioning across 30+ APAC and North American partners (NVIDIA, Intel, AWS, IBM, Anduril, Qualcomm, Lockheed Martin, Oracle).", quest: "marketer/deepprove-open-source" },
      { text: "Sole writer and creative director for all messaging and hero content. Built the AI content system behind it (voice guides, system prompts, evaluation sets, and five custom agents) and grew @lagrangedev 340% year over year to 635K+ monthly impressions on X.", quest: "marketer/lagrange-social" },
      { text: "Ran integrated campaigns and immersive events for developers and mainstream audiences (Azuki Galaxy, Lagrange Universe).", quest: "marketer/azuki-odyssey" },
    ],
  },
  {
    org: "Oasis",
    url: "https://oasis.net/",
    title: "Social Media Manager → Brand Lead",
    years: "Sep 2022 – Jul 2024",
    about: "Privacy-first blockchain for AI apps, founded by UC Berkeley professor Dawn Song; backed by a16z crypto, Accel, and Binance",
    points: [
      { text: "Owned global brand, product, and growth marketing for a developer and AI ecosystem, including repositioning Oasis around privacy-preserving AI and the full rebrand.", quest: "marketer/oasis-rebrand" },
      { text: "Directed product launches and rebrands, turning technical capabilities into consumer-facing messaging backed by integrated demand programs (social, email, events, partner campaigns, paid media). Grew channels 767% year over year to 5M+ monthly impressions." },
      { text: "Designed repeatable GTM playbooks, built a 100+ partner co-marketing network and produced ETHDam, Oasis's flagship event." },
      { text: "Engineered an automated content and campaign ops workflow combining product, community, BD, and growth data." },
    ],
  },
  {
    org: "Rally → Superlayer",
    url: "https://superlayer.io/",
    title: "Head of Social Media",
    years: "Sep 2020 – Sep 2022",
    about: "Creator token platform and Web3 consumer app studio backed by Marc Andreessen and Chris Dixon",
    points: [
      { text: "Promoted to lead product marketing across the Superlayer studio after growing Rally's channels 103% in six months; Rally was named a Fast Company Top 5 Most Innovative Company in Social Media (2022).", quest: "marketer/rally" },
      { text: "Ran GTM, content, and launches for Superlayer's apps (Unite, Joyride, Hotline) and its own brand, growing portfolio channels 481% in six months.", quest: "marketer/superlayer" },
      { text: "Built launch playbooks, messaging frameworks, and reporting cadences across 6+ portfolio teams, partnering directly with founders, product, and BD." },
      { text: "Led thought leadership and KOL campaigns for a platform with a 2M+ user base and 200K+ daily active users." },
    ],
  },
];

export const EARLIER: { title: string; org: string; note: string; quest?: string }[] = [
  { title: "Founder & Editor-in-Chief", org: "Revolukin Magazine", note: "3,000-copy print run sold out", quest: "writer/revolukin-magazine" },
  { title: "Multimedia Fellow", org: "Quanta Magazine", note: "videos and social content that turned new science into multimedia stories for broad audiences", quest: "writer/science-editorial-scriptwriting" },
  { title: "Marketing Manager", org: "UNLEASHED", note: "Refinery29 documentary launch: 654K+ organic reach, 8.9% engagement", quest: "marketer/refinery29-unleashed" },
  { title: "Marketing Manager", org: "Colangelo & Partners", note: "PR and influencer campaigns for food, wine, and spirits", quest: "marketer/colangelo-influencer" },
  { title: "Copywriter", org: "Pulse Creative", note: "brand, campaign, and social copy" },
];

export const PUBLISHED: { title: string; note: string; quest: string }[] = [
  { title: "Half Thoughts", note: "Poetry and essays. #1 New Release in LGBTQ+ Poetry on Amazon (2025).", quest: "writer/half-thoughts" },
  { title: "Sleepover", note: "An essay every other week since 2023.", quest: "writer/sleepover" },
  { title: "Revolukin Magazine", note: "184-page print magazine, funded with $20K on Kickstarter (2019).", quest: "writer/revolukin-magazine" },
  { title: "Autofiction trilogy", note: "Three novels, drafted and in revision.", quest: "writer/trilogy-in-progress" },
  { title: "Japanese American National Museum", note: "Photography and writing selected for exhibition.", quest: "creator/photography" },
];

export const BUILDS: { title: string; note: string; url: string }[] = [
  { title: "Peluche Park", note: "Interactive plushie playground", url: "https://peluche.traviszane.com" },
  { title: "Margins", note: "Writing process pages from Google Docs", url: "https://margins.traviszane.com" },
  { title: "Dump Editor", note: "Photo looks and carousels, in the browser", url: "https://dump.traviszane.com" },
  { title: "Kit", note: "Open-source marketing OS for startups", url: "https://kit.traviszane.com" },
  { title: "Eyes on AI", note: "Daily AI sentiment tracker", url: "https://eyesonai.traviszane.com" },
  { title: "Zine Room", note: "Multilingual zine library", url: "https://zineroom.traviszane.com" },
];

export const EDUCATION = {
  degree: "B.A. in Psychology (Emphasis in Neuropsychology), 3.93 GPA",
  school: "UC Santa Barbara",
  honors: [
    "Dean of Undergraduate Education Award",
    "Undergraduate Research & Creative Grant (EEG & Consumer Behavior)",
    "UCEAP Paul Duttenhaver Scholarship, for writing and research abroad",
  ],
};

export const EXPERTISE = [
  "GTM Strategy",
  "Product Positioning & Messaging",
  "Brand Narrative",
  "Category Creation",
  "Product Launches & Enablement",
  "Editorial Strategy",
  "Creative Direction",
  "Developer Ecosystems & API Adoption",
  "Technical & Developer Content",
  "Partner Co-Marketing",
  "Thought Leadership & PR",
  "Video, Podcast, & Events",
  "AI Workflows & Content Systems",
  "Pipeline & Attribution",
  "AI/ML Infrastructure",
];
