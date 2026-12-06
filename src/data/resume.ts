// Content for /resume. Keep in sync with public/Saif-Khan-Resume.pdf and .docx.
export const resumeFiles = {
  pdf: { href: "/Saif-Khan-Resume.pdf", download: "Saif Khan Resume.pdf" },
  docx: { href: "/Saif-Khan-Resume.docx", download: "Saif Khan Resume.docx" },
} as const;

export const headline = "Junior AI Engineer | Python | AI Agents and LLM Applications | Web Development";

export const summary =
  "Self-taught developer moving into AI engineering after 4+ years in Customer Support and B2B partner operations roles. Builds and ships projects in Python, JavaScript and TypeScript, including a RAG-based support reply checker, a Python policy-audit agent that processed 518 case records and a live study web app. Currently deepening Python, prompt engineering, LLM application development (RAG) and software engineering fundamentals. Brings a strong debugging habit from investigating partner issues through APIs, and uses AI coding tools to prototype, test and fix what breaks.";

export const skillGroups = [
  { label: "Languages", items: "Python, JavaScript, TypeScript, C++ (basic)" },
  {
    label: "AI and LLM",
    items: "Retrieval-Augmented Generation (RAG), BM25, semantic and hybrid search, sentence-transformers embeddings, Claude API (Anthropic SDK), prompt engineering, AI agents",
  },
  { label: "Web", items: "Next.js, Tailwind CSS, HTML, CSS" },
  { label: "Tools", items: "Git, GitHub, Jira, Salesforce, Python unittest, API troubleshooting" },
  { label: "AI Coding Tools", items: "Claude Code, Codex, Google Antigravity" },
];

export const experiences = [
  {
    role: "Vendor Support Agent",
    company: "IGT Solutions Pvt. Ltd., Gurugram",
    period: "May 2025 – Present",
    bullets: [
      "Investigate supplier partner issues using APIs and internal systems, tracing exceptions to their cause and documenting findings.",
      "Own B2B partner cases in Salesforce from intake to resolution for car rental and activity suppliers, including onboarding and product setup questions.",
      "Coordinate with internal teams on complex requests and escalations, keeping partners updated across support channels.",
    ],
  },
  {
    role: "Customer Service Executive",
    company: "Convergys India Pvt. Ltd., Gurugram",
    period: "Sep 2023 – Apr 2025",
    bullets: [
      "Resolved customer service and billing queries by reviewing pricing options, explaining solutions and supporting customer retention.",
    ],
  },
  {
    role: "Admin Representative",
    company: "Viva Holiday Planners Pvt. Ltd., Noida",
    period: "Feb 2022 – May 2023",
    bullets: [
      "Tracked operational metrics in EMS and compiled productivity reports to give the team visibility into performance.",
    ],
  },
];

export const education = [
  { degree: "Bachelor of Travel and Tour Management (Distance Learning)", institution: "IGNOU", period: "2025 – Present" },
  { degree: "Higher Secondary (Science)", institution: "Govt. Boys Senior Secondary School", period: "2020" },
];

export const languages = "English, Hindi";
