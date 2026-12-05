export type ProjectStatus =
  | "live"
  | "in-development"
  | "hackathon-complete"
  | "on-hold";

export interface ProjectImage {
  readonly src: `/projects/${string}`;
  readonly alt: string;
  readonly width: number;
  readonly height: number;
  readonly caption: string;
  readonly title?: string;
}

export interface ProjectPipeline {
  readonly stages: readonly { readonly label: string; readonly detail: string }[];
  readonly results: readonly { readonly value: string; readonly label: string }[];
  readonly note: string;
}

export interface Project {
  readonly id: string;
  readonly order: number;
  readonly title: string;
  readonly subtitle?: string;
  readonly summary: string;
  readonly category: string;
  readonly techStack: readonly string[];
  readonly status: ProjectStatus;
  readonly limitation?: string;
  readonly links: {
    readonly source?: `https://${string}`;
    readonly demo?: `https://${string}`;
  };
  readonly coverImage?: ProjectImage;
  readonly screenshots?: readonly ProjectImage[];
  readonly pipeline?: ProjectPipeline;
  readonly caseStudy: {
    readonly story: readonly string[];
    readonly purpose: string;
    readonly features: readonly string[];
    readonly workflow?: readonly { readonly title: string; readonly detail: string }[];
    readonly implementation: readonly string[];
    readonly decisions: readonly string[];
    readonly results: readonly string[];
    readonly lessons?: readonly string[];
    readonly futureWork?: readonly string[];
  };
}

export const projectStatusLabels: Record<ProjectStatus, string> = {
  live: "Live website",
  "in-development": "In development",
  "hackathon-complete": "Hackathon complete",
  "on-hold": "On hold",
};

// Project content shown on /projects and in the expanded case-study dialog.
// Images live in public/projects/<id>/ as WebP; see docs/ARCHITECTURE.md.
export const projects: readonly Project[] = [
  {
    id: "open-study-deck",
    order: 1,
    title: "Open Study Deck",
    summary: "Turn notes and textbook images into study cards, then keep them in a browser library.",
    caseStudy: {
      story: [
        "Open Study Deck started with a conversation with my sister about using Gemini to make study notes.",
        "I wondered whether I could turn that process into something simpler: a free tool where students could create useful study materials without needing to understand prompts, configure a complicated application, or pay for a subscription.",
        "The project grew into a browser-first study tool with summaries, detailed outlines, simple explanations, and flashcards.",
        "I wanted to keep it ad-free and inexpensive to operate, so the design avoids a traditional account-and-database system. I later added limited guest access alongside the option to bring your own API key.",
        "It's a live product that I'm still learning from and improving.",
      ],
      purpose: "Turn notes and textbook images into study material in one workspace, then return to earlier decks in the same browser.",
      features: [
        "Summarize produces bullet highlights; ELI5 gives a simplified explanation and analogy; Detailed Outline organizes topics hierarchically; Flashcards creates question-and-answer cards.",
        "Card themes change the presentation, and PNG export captures the styled canvas in the browser.",
      ],
      workflow: [
        { title: "Choose access and input", detail: "Open the workstation with limited Guest Access or your own Gemini API key, then paste notes or upload a textbook image." },
        { title: "Generate and review", detail: "Choose one of the four study modes, generate the deck, and review the result before using it to study." },
        { title: "Keep or export", detail: "Return to saved decks in the current browser's library, adjust the card theme, or download a PNG." },
      ],
      implementation: [
        "HTML, CSS, and JavaScript modules form the Vite frontend. Guest generation uses a Cloudflare Pages Function, Turnstile bot checks, and a KV daily quota before calling Gemini.",
        "BYOK generation goes directly from the browser to Google Gemini. Deck history and preferences use localStorage; html2canvas-pro renders PNG exports from the card canvas.",
      ],
      decisions: [
        "Keeping decks in the browser avoids an account and cloud deck database, but limits the library to that browser. Generation still sends content to Gemini, through the guest gateway or directly with the visitor's key.",
        "A visitor's key stays in sessionStorage by default; remembering it on the device requires opting in. Analytics is consent-gated and excludes study content, generated answers, and keys. These describe the documented design, rather than an independent privacy audit.",
      ],
      results: [
        "The live tool brings generation, card presentation, a browser library, and PNG export into one workflow. The supplied workspace and library captures show generated summaries and saved Q&A decks.",
        "PNG export still has a known rendering issue: text overlaps in the supplied exported card. That issue remains unresolved; the workspace and library images show the in-app cards, not a corrected export.",
        "AI-generated material needs review. The library belongs to the current browser; local storage does not provide cross-device sync and clearing it removes saved decks.",
      ],
    },
    category: "Study tool",
    techStack: ["HTML / CSS", "JavaScript", "Vite", "Gemini", "Cloudflare Pages Functions / KV / Turnstile"],
    status: "live",
    links: {
      demo: "https://openstudydeck.com/",
      source: "https://github.com/iamsaifkhan25/Open-Study-Deck",
    },
    coverImage: {
      src: "/projects/open-study-deck/home.webp",
      alt: "Open Study Deck home page with Launch Workstation and Configure API Key controls.",
      width: 1600,
      height: 785,
      caption: "The home page introduces guest access and the browser-first study workspace.",
    },
    screenshots: [
      {
        src: "/projects/open-study-deck/generated-workspace.webp",
        title: "From input to a generated study deck",
        alt: "Open Study Deck workspace in guest mode, with a Rental Magica Wikipedia URL in the text input and a generated summary card beside the study-mode controls.",
        width: 1600,
        height: 770,
        caption: "Generated workspace with a summary card and controls for summaries, explanations, outlines, and flashcards.",
      },
      {
        src: "/projects/open-study-deck/library.webp",
        title: "Returning to saved material",
        alt: "Study Library showing two locally saved Rental Magica decks: summary bullets and question-and-answer flashcards.",
        width: 1600,
        height: 775,
        caption: "The browser library holds generated study decks on the current computer.",
      },
    ],
  },
  {
    id: "echoscape-labs",
    order: 5,
    title: "EchoScape Labs",
    summary: "Local music shapes the motion and atmosphere of experimental 3D worlds in the browser.",
    caseStudy: {
      story: [
        "I didn't want to build another music visualizer. I wanted to build an experience.",
        "EchoScape Labs explored the idea that music could become an environment you step into, rather than something you only hear or watch.",
        "The application lets users select local audio and explore browser-based 3D environments that react to sound. Different environments were designed around different moods, from quiet snowfall to neon energy and flowing gold.",
        "I worked on the experience studio, the visual worlds, the interface, and the way users move between selecting music and entering an experience.",
        "Development is currently on hold. The work that exists remains part of my exploration of interactive 3D experiences.",
      ],
      purpose: "Select a local track, choose a visual world, and enter an environment shaped by the music's changing energy.",
      features: [
        "Existing WebGL worlds include neon structures, snowfall, sakura, a nebula, and liquid-gold visuals, each with its own motion and atmosphere.",
        "The guest studio accepts local audio files in a session playlist to drive those environments.",
      ],
      implementation: [
        "React, TypeScript, and Vite provide the application shell. Three.js and React Three Fiber render the worlds; Web Audio utilities derive bass, mid, treble, and energy values from local audio.",
        "World configurations connect those signals to audio response, motion, and lighting, with renderers updating each frame.",
      ],
      decisions: [
        "Audio analysis and world-specific visual settings are separate, allowing each environment to interpret the same signals differently. The shared audio stream clamps numeric values to a finite 0–1 range.",
        "Each world has its own motion and lighting settings, so a track can shape different visual moods rather than drive the same effect in every scene.",
      ],
      results: [
        "The built foundation includes audio-reactive WebGL worlds and a guest studio with local playback. The supplied screenshots show the studio, world menu, and Liquid Gold environment. Development is on hold, and current demo availability remains unconfirmed.",
        "The existing worlds form an experimental foundation. The wider roadmap is unfinished, and the screenshots do not establish playback performance across devices.",
      ],
      futureWork: [
        "Dream Aria and Pixel Dance are planned experiences in the inspected roadmap. Payments, video export, desktop wallpapers, and other roadmap features are not presented as shipped.",
      ],
    },
    category: "Audio-reactive 3D",
    techStack: ["React", "TypeScript", "Vite", "Three.js / React Three Fiber", "Web Audio"],
    status: "on-hold",
    limitation: "Development is on hold. Existing worlds and prototypes remain part of the work; planned experiences and features are not all shipped. Current demo availability is unconfirmed.",
    links: {},
    coverImage: {
      src: "/projects/echoscape-labs/home.webp",
      alt: "EchoScape Labs home page with the heading Turn sound into immersive worlds, a luminous ring, and Start Studio and Explore Worlds controls.",
      width: 1600,
      height: 781,
      caption: "The home page introduces the music-driven world concept. This supplied capture does not confirm current demo availability.",
    },
    screenshots: [
      {
        src: "/projects/echoscape-labs/experience-studio.webp",
        title: "Experience Studio: start with a song",
        alt: "EchoScape Experience Studio at step one, Add Songs, showing a local audio drop zone and Choose Audio File control.",
        width: 1600,
        height: 778,
        caption: "The studio starts with local audio, followed by choosing a world and entering the experience.",
      },
      {
        src: "/projects/echoscape-labs/worlds.webp",
        title: "The available-world listing",
        alt: "EchoScape world cards for Cyber Neon, Aurora Snowfall, Blue Hour Sakura, Cosmic Nebula, and Liquid Gold, each with an Enter World control.",
        width: 1600,
        height: 781,
        caption: "Worlds listed in the supplied interface capture. The repeated ring illustrations are menu artwork, not screenshots of each environment.",
      },
      {
        src: "/projects/echoscape-labs/choose-world.webp",
        title: "Choosing the setting for the music",
        alt: "Experience Studio at step two, Choose a World, with a local audio filename, four full world cards, and part of the selected Liquid Gold card below.",
        width: 1600,
        height: 815,
        caption: "The next studio step pairs the selected local track with a world. The original capture includes only the top of the Liquid Gold card.",
      },
      {
        src: "/projects/echoscape-labs/liquid-gold.webp",
        title: "Inside Liquid Gold",
        alt: "Liquid Gold experience showing a stream of gold particles in a dark viewport, world selection, camera controls, settings, and an audio transport bar.",
        width: 1600,
        height: 811,
        caption: "A genuine in-world Liquid Gold capture. A still image shows the environment and controls; it does not demonstrate audio response or playback performance.",
      },
    ],
  },
  {
    id: "ghost-data",
    order: 3,
    title: "HackerRank Orchestrate 2026",
    subtitle: "Python-Based Data Deletion Audit Agent",
    summary: "Trace deletion requests through identity history, evidence, policy, and explicit validation limits.",
    caseStudy: {
      story: [
        "I built a Python-based deletion audit agent for the October 2026 HackerRank Orchestrate challenge.",
        "The task was to determine whether personal information had actually been deleted across different systems. A process saying that deletion was successful wasn't necessarily enough.",
        "The project examined identity history, available records, timestamps, and retention policies to produce structured findings and proposed remediation and verification steps.",
        "The final candidate processed 518 evaluation requests, but 44 cases remained unresolved and failed the required output contract.",
        "It was a substantial experiment in evidence handling and automated decision-making, but it was not a fully valid final solution or a production service.",
      ],
      purpose: "A deletion workflow can report completion while records survive in a replica, search index, export, or backup. The hackathon challenge was to reconstruct what identity history and surviving evidence establish at each request's audit timestamp.",
      features: [
        "Distinguishes deletion requests from access requests, corrections, and marketing opt-outs before proposing deletion-related steps.",
        "Traces current and historical identifiers, links surviving records to sources, and proposes ordered findings, remediation, and verification checks.",
        "Exports case_id, deletion_status, and steps_json in CSV, with explicit diagnostics for uncertain or unsupported decisions.",
      ],
      implementation: [
        "The final Python runtime is deterministic. Evidence extraction covers structured data, logs, text, text-layer PDFs via pypdf, and checked screenshot transcriptions. SQL snapshots are read in an isolated in-memory SQLite database.",
        "Time-bounded identity aliases and source observations feed policy decisions. A separate validator checks CSV structure, step ordering, citation availability, and remediation-to-verification coverage.",
      ],
      decisions: [
        "A relationship linking a subject to a resource does not prove that resource's state. Likewise, a clean primary record does not erase evidence of a surviving replica, and a later capture cannot prove an earlier state.",
        "Diagnostic candidate generation is separate from strict final writing. The final writer only replaces output after every row passes validation; failed candidates retain their diagnostics without overwriting existing output.",
      ],
      results: [
        "The source-reported candidate processed 518 requests, with 44 unresolved validation cases. It did not fully satisfy the output contract. The strict final gate failed; a preserved candidate file is not evidence of a successful final export.",
        "INCOMPLETE is a deletion-status classification, separate from unresolved validation cases. The CSV excerpts show candidate rows; they do not independently prove the 44-case count or successful audit decisions.",
        "The hackathon attempt is complete. The tool proposes actions without connecting to live systems or deleting data, and is not a production-ready compliance solution.",
      ],
    },
    category: "Evidence and policy audit",
    techStack: ["Python", "SQLite", "pypdf"],
    status: "hackathon-complete",
    limitation: "The hackathon attempt is complete. This best-effort candidate is not a fully valid final output or a production-ready service. No live deletion actions were executed.",
    links: {
      source: "https://github.com/iamsaifkhan25/October-Hackerrank-Orchestrate-2026",
    },
    pipeline: {
      stages: [
        { label: "Request", detail: "Read the deletion request." },
        { label: "Identity", detail: "Trace identity history." },
        { label: "Evidence", detail: "Link surviving records to sources." },
        { label: "Policy", detail: "Apply the audit-time rules." },
        { label: "Decision", detail: "Propose a status and next steps." },
        { label: "Validation", detail: "Check the CSV output contract." },
      ],
      results: [
        { value: "518", label: "Evaluation requests processed" },
        { value: "44", label: "Unresolved validation cases" },
      ],
      note: "Source-reported results from the documented evaluation run. INCOMPLETE is a deletion-status classification, not a program validation failure. The 44 unresolved validation cases are separate from legitimate deletion-status classifications. These counts do not establish successful audit decisions.",
    },
    screenshots: [
      {
        src: "/projects/ghost-data/output-csv.webp",
        title: "Source-linked candidate output",
        alt: "HackerRank Orchestrate 2026 hackathon entry candidate CSV rows with deletion-status classifications and source-linked finding, remediation, and verification steps.",
        width: 1600,
        height: 618,
        caption: "Candidate output, not a validated final result. INCOMPLETE describes deletion status. Excel chrome, including a profile avatar, was cropped from this public copy.",
      },
      {
        src: "/projects/ghost-data/unresolved-csv.webp",
        title: "Deletion status and validation are separate",
        alt: "A short CSV excerpt showing INCOMPLETE, COMPLETE, and NOT_APPLICABLE deletion-status rows, with evidence-linked steps or empty step lists.",
        width: 1600,
        height: 287,
        caption: "Supplied as UnresolvedCSV.png. This visible excerpt shows deletion-status rows; it does not independently demonstrate the 44 unresolved validation cases.",
      },
      {
        src: "/projects/ghost-data/december-2026-event-context.webp",
        title: "Later event context: December 2026 Holiday Edition",
        alt: "HackerRank Orchestrate Holiday Edition event page with winter scenery and a December 12 start date; this is a later edition than the October 2026 project.",
        width: 1600,
        height: 811,
        caption: "December 2026 Holiday Edition, shown only as illustrative event context because the original October page was unavailable. This project was developed for October 2026. This screenshot does not indicate December participation, official HackerRank affiliation, or an award.",
      },
    ],
  },
  {
    id: "support-reply-checker",
    order: 4,
    title: "Support Reply Checker",
    subtitle: "RAG-Based Saved Reply Accuracy Checker",
    summary: "Find saved support replies that went stale after a product change, with cited evidence and a drafted fix for review.",
    caseStudy: {
      story: [
        "Support Reply Checker comes from my own work in support. Teams answer the same questions every day with saved replies, and a reply that worked last month can quietly become wrong after a release.",
        "Updating a Help Centre article doesn't update every reply an agent has saved. Someone still has to find each affected reply, work out which customers the change applies to, and rewrite the instructions. That gets harder when plans, permissions, and product versions differ.",
        "I want a support lead to be able to ask \"What do we need to fix after this update?\" and get a review list with evidence: what changed, which reply is affected, and what they can tell customers now. The lead still decides what gets sent.",
        "It's also how I'm learning AI engineering on a real problem. The goal is to show that the system can find the right evidence, spot when advice has gone stale, and recognise when the documents leave a question unanswered.",
        "I'm building it in milestones, on a budget of about $5 in API credits.",
      ],
      purpose: "Check a team's saved replies against the approved sources it already uses (Help Centre articles, release notes, PDFs, and CSVs) so outdated instructions are caught before they reach customers, and new questions are only answered when the documents support the answer.",
      features: [
        "Stale reply review: when an article changes, find the saved replies that relied on it, show the old and new instructions side by side, and draft a correction for the support lead to approve, edit, or reject.",
        "Version-aware answers: passages are tagged by product version, plan, and role, so a reply can be shown as correct for customers on an older version and outdated for newer ones.",
        "Needs review instead of guessing: if the documents don't settle a claim, such as whether guests can download reports, the tool says so and shows what it found.",
        "Cited evidence: every verdict points to the passage or table row it relies on, and quoted text is checked in code against the source.",
      ],
      workflow: [
        { title: "Bring in approved sources", detail: "Split articles, release notes, PDFs, and CSV rows into passages tagged with version, plan, and role." },
        { title: "Split replies into claims", detail: "Break each saved reply into separate claims: a menu path, a file format, a permission, a plan limit." },
        { title: "Find the evidence", detail: "Combine keyword and meaning-based search, so exact menu names and version numbers aren't blurred together." },
        { title: "Check each claim", detail: "Rules settle the clear cases; a model judges the rest and must cite the passages it used." },
        { title: "Review", detail: "The support lead sees the affected replies with evidence and a suggested fix, and makes the final call." },
      ],
      implementation: [
        "The first milestone is a rule-based checker with a review page and a repeatable test set, including checks that wording-only edits don't raise false alarms. It stays in place as the baseline that retrieval and model checks are measured against.",
        "Retrieval will use OpenAI embeddings alongside a keyword index. At a few hundred passages a vector database isn't needed; a NumPy similarity search is enough and easier to explain.",
        "Development uses a made-up software product with articles across three versions, release notes, a permissions CSV, an admin guide PDF, and saved replies, so no real company content ends up in a public repository.",
      ],
      decisions: [
        "Keyword search alongside embeddings: meaning-based search treats \"Settings > Download report\" and \"Reports > Download report\" as almost the same, but that difference is exactly the change the tool has to catch.",
        "Claim by claim, not reply by reply: one reply can have an outdated menu path and a still-correct file format, and the result should say exactly that.",
        "Built for a small budget: rules run before the model, model answers are saved and reused, tests replay saved responses instead of calling the API, and a spending cap stops calls at a set limit.",
        "Missing a stale reply is the costly mistake, while a false alarm costs the lead a few seconds. The evaluation measures how many stale replies are caught first.",
      ],
      results: [
        "In progress. The rule-based checker, its review page, and its test set are built. Sample product data, hybrid search, the model checker, the review queue, and the evaluation harness come next.",
        "There are no accuracy results yet. They will be measured against the rule-based baseline once the model checker is in place.",
      ],
      futureWork: [
        "An Ask mode for agents' new questions, using the same checks on a question instead of a saved reply, and a public demo that replays saved results so it can be tried without an API key.",
      ],
    },
    category: "AI support tooling",
    techStack: ["Python", "RAG", "OpenAI API", "OpenAI embeddings", "NumPy", "Hybrid keyword + vector search", "LLM evaluation"],
    status: "in-development",
    limitation: "In development. The rule-based checker and its test set are built; retrieval, the model checker, and the review queue are still being built. The source code will be shared once the repository is public.",
    links: {},
  },
  {
    id: "css-frosting",
    order: 2,
    title: "CSS Frosting",
    summary: "Experiment with glass effects in a live canvas, copy the styling code, and inspect existing CSS.",
    caseStudy: {
      story: [
        "CSS Frosting is a tool for experimenting with glassmorphic interfaces without repeatedly writing and adjusting every CSS property by hand.",
        "What began as a collection of reusable styling presets developed into a visual playground where users can adjust blur, transparency, borders, and other properties, preview the results, and export styling code.",
        "I also added a code analyzer to examine whether submitted styles contain common glassmorphism properties.",
        "It gave me a chance to work on an interactive visual tool rather than another conventional website.",
      ],
      purpose: "Explore glassmorphism visually and inspect the styles behind blur, transparency, borders, and shadows, then copy the code for use in a real interface.",
      features: [
        "A generator combines component presets with live tint, opacity, blur, border, and shadow controls, showing the result on a preview canvas.",
        "Copy the generated styling as CSS, Tailwind, or styled output to use in a project.",
        "The analyzer accepts pasted CSS, Tailwind utilities, or styled input and checks backdrop blur, translucency, frosted edges, and depth shadows.",
      ],
      workflow: [
        { title: "Build a glass style", detail: "Choose a component preset, adjust the live controls, and inspect the preview against a background." },
        { title: "Take the code with you", detail: "Select an output format and copy the styling into your project, where it can be checked in context." },
        { title: "Inspect existing styles", detail: "Paste code into the analyzer to view its preview and glass-effect scores." },
      ],
      implementation: [
        "Next.js, React, TypeScript, and Tailwind CSS form the interface. The generator derives preview styles from the control values and converts the same choices into export formats.",
        "The analyzer parses supported style input and evaluates the properties behind the main glass effects, alongside a rendered preview.",
      ],
      decisions: [
        "Preview, exported code, and analysis need to agree across style representations. The generator and analyzer expose both the visual result and the underlying code so they can be inspected together.",
        "The analyzer's scores describe its own glass-style checks. They are not an independent accessibility assessment or a substitute for checking contrast and behavior in the destination interface.",
      ],
      results: [
        "The site is live at the owner-confirmed URL. Genuine v2.0 captures show the generator, styling controls, code output, and analyzer result.",
        "The analyzer covers supported style inputs and its glass-effect checks. Copied styles still need review in their destination interface, where the surrounding background affects transparency and blur.",
      ],
    },
    category: "Styling and code generation",
    techStack: ["Next.js", "React", "TypeScript", "Tailwind CSS"],
    status: "live",
    links: {
      demo: "https://cssfrosting.com",
      source: "https://github.com/iamsaifkhan25/CSS-frosting",
    },
    coverImage: {
      src: "/projects/css-frosting/home.webp",
      alt: "CSS Frosting home page with a glass-style demo card and links to launch the canvas or explore layouts.",
      width: 1600,
      height: 777,
      caption: "CSS Frosting home page and interactive glass-style demo.",
    },
    screenshots: [
      {
        src: "/projects/css-frosting/generator-preview.webp",
        title: "Controls, preview, and code together",
        alt: "CSS Frosting generator with component presets, tint and opacity controls, a glass card preview, and generated CSS. Preview cardholder details are masked.",
        width: 1600,
        height: 776,
        caption: "Generator preview with styling controls and CSS output. Preview cardholder name, card suffix, and expiry are masked as a precaution.",
      },
      {
        src: "/projects/css-frosting/analyzer-result.webp",
        title: "Inspecting an existing style",
        alt: "CSS Frosting analyzer showing CSS input, a glass preview, and scores for backdrop blur, translucency, frosted edge, and depth shadow.",
        width: 1600,
        height: 777,
        caption: "Analyzer input, preview, and the tool's own style scores; these are not an independent accessibility assessment.",
      },
    ],
  },
];
