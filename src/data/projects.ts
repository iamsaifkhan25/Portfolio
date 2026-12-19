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

/** A short clip shown with the screenshots once a project is opened. */
export interface ProjectVideo {
  readonly src: `/projects/${string}`;
  /** Optional still frame shown before the clip plays. */
  readonly poster?: `/projects/${string}`;
  readonly alt: string;
  readonly width: number;
  readonly height: number;
  readonly caption: string;
  readonly title?: string;
}

/** Screenshots of an earlier version, shown in a collapsed section of the project dialog. */
export interface ProjectPreviousVersion {
  /** Text of the toggle that opens the section. */
  readonly label: string;
  /** One line of context shown above the screenshots. */
  readonly note: string;
  readonly screenshots: readonly ProjectImage[];
}

export interface ProjectPipeline {
  readonly title: string;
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
  readonly videos?: readonly ProjectVideo[];
  readonly previousVersion?: ProjectPreviousVersion;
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
    id: "jarvis",
    order: 1,
    title: "JARVIS",
    subtitle: "Local-First Personal AI Assistant for Windows",
    summary: "A personal assistant for Windows that will talk, remember and act on the PC, built around a private local memory that works offline.",
    caseStudy: {
      story: [
        "JARVIS is the assistant I want on my own PC: one that remembers what I tell it, answers in the languages I actually use, and asks before it does anything that matters.",
        "Most assistants keep your memory in someone else's cloud and act with very little friction. I wanted the opposite. Memory stays on the machine, I can see, correct and delete what it has learned, and every risky action waits for my approval.",
        "I'm building it in reviewed milestones, from the foundation through memory, reasoning, Windows control, a desktop app, voice and beyond. Each milestone has to pass its own evidence checks before the next one starts.",
        "The agent core and the local memory layer are built. The Claude reasoning loop, Windows control and the desktop app come next.",
      ],
      purpose: "Give one person a private assistant that remembers useful facts locally, finds them by keyword, meaning or related topic in English, Hindi, Hinglish and Japanese, and only acts on the PC through approved, checked steps.",
      features: [
        "Hybrid memory search: exact match, SQLite FTS5 keyword search, local vector search and a typed knowledge graph, combined with reciprocal rank fusion.",
        "Multilingual and offline: a multilingual embedding model runs on the CPU through ONNX Runtime, so retrieval works with no internet and no API cost.",
        "Memory the owner controls: facts the owner states outrank facts JARVIS infers, and each memory can be edited, pinned, kept out of the cloud or deleted, with deletion reaching every index, cache and export.",
        "Safety built into the core: an authenticated local request boundary, approval-gated actions that can't be replayed, secret filtering and a stop command that still gets through when the event queue is full.",
        "Encrypted backups (AES-256-GCM) that, on restore, still honour deletions and privacy settings made after the backup, plus a one-way Markdown export.",
        "A React command-center prototype with a typed tool registry, risk levels, confirmation prompts, push-to-talk voice capture that stays in the browser, and memory, reminder, privacy and activity screens.",
      ],
      workflow: [
        { title: "Learn", detail: "Rule-based extraction picks out useful facts in four languages, records where each came from, and refuses anything that looks like a secret." },
        { title: "Store", detail: "Facts go into their own local SQLite database with a sensitivity level, a source and a confidence, kept apart from the agent's task data." },
        { title: "Retrieve", detail: "Keyword, vector and graph channels each filter by access policy first, then their results are fused and trimmed to a size limit." },
        { title: "Act (next)", detail: "Claude will plan with the retrieved context, but every PC action goes through typed tools, approvals and a check that it actually happened." },
      ],
      implementation: [
        "The agent is Python 3.13, managed with uv and checked with Ruff and strict mypy. The web prototype is React and TypeScript on TanStack Start with Tailwind.",
        "Memory lives in its own SQLite file with versioned migrations, WAL, secure delete and a backup copy taken before any migration, so a failed upgrade can be recovered.",
        "Vector search uses sqlite-vec with paraphrase-multilingual-MiniLM-L12-v2 on ONNX Runtime. The model file is pinned and checked against its SHA-256 hash before every load.",
        "The agent core has validated configuration, typed events with correlation IDs, bounded queues, task lifecycle and crash recovery, and a deterministic permission and approval policy. It was built and tested with fake tools before any real capability.",
        "Claude is planned as the main reasoning engine behind a provider-independent interface, with every paid AI service sharing a ₹1,000 monthly ceiling. No paid API has been called during development.",
      ],
      decisions: [
        "Local first: memory, search and embeddings run on the PC, and only filtered context will ever go to the cloud.",
        "Pass bar before testing: the embedding test set and its pass mark were fixed before any model ran. multilingual-e5-small failed on Hinglish, so a different model was chosen rather than the bar lowered.",
        "Fix the cause, not the query: the first hybrid run failed the bar because common Hindi words and Japanese endings matched almost everything. Stopword lists and a minimum-match rule fixed it, without tuning for particular queries.",
        "Explicit over inferred: a fact the owner states always wins over one JARVIS guessed, and an inferred fact never silently replaces a confirmed one.",
        "One milestone at a time, each closed with a written acceptance report and owner review, instead of building every feature at once.",
      ],
      results: [
        "On a 40-query test set of invented facts in English, Hindi, Hinglish and Japanese, the chosen embedding model reached 0.975 hit@3 and 0.977 MRR. Hybrid search with every channel also reached 0.975 hit@3.",
        "Hybrid retrieval runs in about 10.6 ms at the median (12.7 ms p95), fully offline on a laptop CPU.",
        "161 automated tests pass on Windows across the agent core and the memory layer.",
        "The test set is small and synthetic, so these numbers show the pipeline works across the four languages. They don't measure quality on real personal data yet.",
      ],
      futureWork: [
        "The Claude reasoning loop with local routing, context limits and the monthly cost cap.",
        "A narrow first set of Windows tools with approvals and checks that each action really happened, then the desktop app, local voice and wake word.",
      ],
    },
    category: "AI assistant",
    techStack: ["Python", "SQLite FTS5", "sqlite-vec", "ONNX Runtime", "Hybrid search (RRF)", "Knowledge graph", "React", "TypeScript", "TanStack Start", "Tailwind CSS", "pytest", "mypy"],
    status: "in-development",
    limitation: "In development, in a private repository (demo on request). The agent core and local memory are built and tested. The Claude loop, Windows control and the desktop app are still to come.",
    links: {},
  },
  {
    id: "open-study-deck",
    order: 2,
    title: "Open Study Deck",
    summary: "Turn notes and textbook images into study decks, review flashcards one at a time, and keep everything in a browser library.",
    caseStudy: {
      story: [
        "Open Study Deck started with a conversation with my sister about using Gemini to make study notes.",
        "I wondered whether I could turn that process into something simpler: a free tool where students could create useful study materials without needing to understand prompts, configure a complicated application, or pay for a subscription.",
        "The project grew into a browser-first study tool with summaries, simple explanations, detailed outlines, and flashcards. I wanted to keep it ad-free and inexpensive to operate, so it avoids a traditional account-and-database system, with limited guest access alongside the option to bring your own API key.",
        "It was my first project, and over time the problems added up. Three visual styles were mixed together, some buttons and links were hard or impossible to see, the About page no longer described how the site worked, and most of the logic sat in one 2,017-line file with no browser tests behind it.",
        "In December 2026 I revamped it with Claude Code as a pair. It reviewed the old site first without changing anything. I decided what to change and checked the result before it went live.",
        "It's a live product that I'm still learning from and improving.",
      ],
      purpose: "Turn notes and textbook images into study material in one workspace, study it card by card, and return to earlier decks in the same browser.",
      features: [
        "Summarize produces bullet highlights; ELI5 gives a simplified explanation and analogy; Detailed Outline organizes topics hierarchically; Flashcards creates question-and-answer cards.",
        "Cards fill in live as the AI writes them, in guest mode and with your own key.",
        "Review mode shows one flashcard at a time. You flip it with a tap or Space, mark it with a swipe, the arrow keys, or the buttons, and a light spaced-repetition schedule is saved in the browser.",
        "The library can be searched, filtered by study mode, renamed, duplicated, and backed up or restored as a file.",
        "Decks export as a PNG, a copied image, Markdown, or an Anki CSV, or through the device's share menu where supported. A Ctrl/⌘K command palette reaches every action, and a service worker keeps the app shell working offline.",
      ],
      workflow: [
        { title: "Choose access and add material", detail: "Use limited Guest Access or your own Gemini API key, then paste notes or upload a textbook image. The studio numbers each step: source, mode, generate." },
        { title: "Generate and check", detail: "Choose one of the four study modes and watch the deck fill in, then review the result before studying from it." },
        { title: "Study, keep, or export", detail: "Study flashcards in review mode, return to saved decks in the browser library, or export the deck in the format you need." },
      ],
      implementation: [
        "HTML, CSS, and JavaScript modules form the Vite frontend. Guest generation uses a Cloudflare Pages Function, Turnstile bot checks, and a KV daily quota before calling Gemini, and streams the response back to the page. BYOK generation goes directly from the browser to Gemini.",
        "The revamp split the 2,017-line app.js into an 886-line core and 15 small UI modules, and the 3,897-line stylesheet into eight files organized in CSS cascade layers. Shared color tokens switch between light and dark with light-dark(), replacing a separate set of dark-mode overrides.",
        "Three libraries used to load from CDNs at runtime: Tailwind's development-only CDN, an unpinned Gemini SDK, and the PNG export library. Everything is now installed from npm and bundled, and the Gemini SDK only loads when someone uses their own key. PNG exports are rendered with modern-screenshot.",
        "Testing went from 203 unit tests to 249, plus 34 Playwright runs on desktop and mobile (including guest-mode quota and outage cases), screenshot comparisons in light and dark, and Lighthouse checks. GitHub Actions runs all of them on every change.",
      ],
      decisions: [
        "Keeping decks in the browser avoids an account and cloud deck database, but limits the library to that browser. Generation still sends content to Gemini, through the guest gateway or directly with the visitor's key.",
        "A visitor's key stays in sessionStorage by default; remembering it on the device requires opting in. Analytics is consent-gated and excludes study content, generated answers, and keys. The new review events send only rough ranges, such as a deck size of 1 to 5. These describe the documented design, rather than an independent privacy audit.",
        "The revamp started with a read-only review of the old site. It listed mixed visual styles, visible bugs, wording that no longer matched the site, fragile code, and missing tests, and that list set the order of the work.",
        "Custom overlays became native dialog elements and popover menus, which handle focus and the Escape key on their own. The blur effect is now limited to floating parts such as the top bar and dialogs, instead of every button and card.",
        "Lighthouse scores are checked in CI on every change rather than once, so a change that lowers a score fails the build.",
      ],
      results: [
        "The revamp went live on openstudydeck.com in December 2026, across nine commits and 105 changed files.",
        "Fixed along the way: help links that were white on white in light mode, primary buttons that looked disabled, a mobile message that covered the study-mode buttons, a card area that stayed white in dark mode, and the PNG export issue where text overlapped. Flashcard PNGs now include the answers, and line breaks and long words survive every export format.",
        "The site scores 100 in all four Lighthouse categories on five pages, on mobile and desktop. The old version was never measured, so this is not a before-and-after comparison.",
        "The About page and other subpages were rewritten to match how the site works, including the guest-mode function and consent-based analytics.",
        "AI-generated material still needs review. The library belongs to the current browser; it does not sync across devices, and clearing browser storage removes saved decks unless they were backed up first.",
      ],
      lessons: [
        "A read-only review before any change made the revamp manageable. It turned a general feeling that the site was messy into a concrete list I could work through and check.",
        "Bugs like invisible links went unnoticed because nothing looked at the page the way a visitor does. Browser and screenshot tests now catch that kind of problem before it ships.",
        "The words on the site are part of the product. Saying there was no backend stopped being true once guest mode existed, and that needed the same attention as the code.",
        "Loading libraries from a CDN was quick when I started, but an unpinned SDK could change under the site at any time. Pinning and bundling dependencies made the build predictable.",
      ],
    },
    category: "Study tool",
    techStack: ["HTML / CSS", "JavaScript", "Vite", "Gemini (streaming)", "Cloudflare Pages Functions / KV / Turnstile", "Service worker", "Playwright / Lighthouse / GitHub Actions"],
    status: "live",
    links: {
      demo: "https://openstudydeck.com/",
      source: "https://github.com/iamsaifkhan25/Open-Study-Deck",
    },
    coverImage: {
      src: "/projects/open-study-deck/home.webp",
      alt: "Open Study Deck home page with the headline Turn your notes into study decks in seconds, a Start studying button, and a preview summary card.",
      width: 1600,
      height: 800,
      caption: "The revamped home page leads with one clear starting point and a preview of a finished card.",
    },
    screenshots: [
      {
        src: "/projects/open-study-deck/studio.webp",
        title: "A studio in numbered steps",
        alt: "Open Study Deck studio with the Guest and My API key access switch, step one Source with Image and Text tabs, and a Photosynthesis flashcard deck open on the right.",
        width: 1600,
        height: 1000,
        caption: "Access, source, mode, and generate sit beside the open deck. This flashcard deck was written for the capture and loaded through library import, because the Turnstile check blocks automated guest generation.",
      },
      {
        src: "/projects/open-study-deck/review.webp",
        title: "Review mode",
        alt: "Study dialog showing card 1 of 5 from the Photosynthesis deck, flipped to its answer, In the chloroplasts, with Again and Got it buttons.",
        width: 1600,
        height: 800,
        caption: "Review mode shows one card at a time. You flip it, then mark it with a swipe, the arrow keys, or the buttons. The deck is the one imported for the studio capture.",
      },
      {
        src: "/projects/open-study-deck/library.webp",
        title: "A searchable library",
        alt: "Your decks library with a search box, study-mode filter chips, Import and Export buttons, and two saved Photosynthesis decks grouped under Today.",
        width: 1600,
        height: 800,
        caption: "The library adds search, mode filters, date grouping, and backup and restore. It still lives only in the current browser. Both decks were imported for these captures.",
      },
    ],
    previousVersion: {
      label: "View the old site (before the December 2026 revamp)",
      note: "These captures show Open Study Deck before the revamp, with the original home page, workspace, and library.",
      screenshots: [
        {
          src: "/projects/open-study-deck/before-revamp/home.webp",
          title: "Old home page",
          alt: "The earlier Open Study Deck home page with Launch Workstation and Configure API Key controls.",
          width: 1600,
          height: 785,
          caption: "The earlier home page introduced guest access and the browser-first study workspace.",
        },
        {
          src: "/projects/open-study-deck/before-revamp/generated-workspace.webp",
          title: "Old workspace with a generated deck",
          alt: "The earlier Open Study Deck workspace in guest mode, with a Rental Magica Wikipedia URL in the text input and a generated summary card beside the study-mode controls.",
          width: 1600,
          height: 770,
          caption: "The earlier workspace with a generated summary card and controls for summaries, explanations, outlines, and flashcards.",
        },
        {
          src: "/projects/open-study-deck/before-revamp/library.webp",
          title: "Old study library",
          alt: "The earlier Study Library showing two locally saved Rental Magica decks: summary bullets and question-and-answer flashcards.",
          width: 1600,
          height: 775,
          caption: "The earlier browser library, which listed saved decks without search, filters, or backup.",
        },
      ],
    },
  },
  {
    id: "echoscape-labs",
    order: 7,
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
    id: "orchestrate-december-2026",
    order: 4,
    title: "HackerRank Orchestrate December 2026",
    subtitle: "Campaign Budget Allocation Agent",
    summary: "Recommend which ads to fund, where to run them, and how to split a client's remaining budget, using only the records available on the decision date.",
    caseStudy: {
      story: [
        "I built a Python agent for the December 2026 HackerRank Orchestrate challenge, \"Are the Campaigns Working?\"",
        "The challenge is set at a marketing agency on budget review day. Across 30 client campaigns, the agent has to recommend which ads to fund, where to run them, and how to split the budget, while keeping a second metric such as return rate or cost per download within the client's limit.",
        "Each plan can only use what the client could have known on the decision date. Results that are still coming in have to stay pending instead of counting as zero, and money stays unallocated when no placement can support it.",
        "The submitted run produced 500 plans across 30 campaigns, using the challenge's synthetic performance data.",
      ],
      purpose: "Turn a campaign request and the records visible at its cutoff into a plan: which ads to fund, in which placements, for how much, and what to test next, within the budget, placement caps, ad limits, and the client's secondary-metric limit.",
      features: [
        "Budget allocation: Python computes the metrics, ranks eligible ads by the client's objective, and fills the budget within placement caps, ad limits, and shared caps. It also handles requests for indivisible ad blocks.",
        "Creative checks: when a placement requires specific footage or copy, FFmpeg extracts frames from the video window that actually played, and a vision model's pass or fail verdict decides whether the ad can be funded there.",
        "A/B comparisons: outcomes, cost, and secondary metrics are recomputed for each arm, and a specific creative change only gets credit when the recorded controls isolate it. For proposed tests with quotes and deadlines, Python checks cost, delivery time, and reporting time against the budget left after the rollout.",
        "Explanations: a model drafts the rationale and creative recommendations from an evidence pack. Cited record IDs and budget figures are checked before the row is written.",
      ],
      workflow: [
        { title: "Read the request", detail: "Parse the question into terms: minimum outcomes, shared caps, block booking, placement requirements, and test prices and deadlines." },
        { title: "Retrieve at the cutoff", detail: "Count a report only if it was published by the decision date, use the latest visible snapshot, and keep null counts with a settle date as pending." },
        { title: "Check the creative", detail: "Send frames from the played window to the vision check. An ad that fails a placement's requirement can't be funded there." },
        { title: "Plan", detail: "Rank the fundable ads by the client's objective, fill the budget within every cap, and calculate the cost and timing of any proposed test." },
        { title: "Compare and explain", detail: "Analyze completed A/B tests from their arm records, then have the model write the recommendations and rationale. It can't change allocations or metrics." },
      ],
      implementation: [
        "Python 3.11+ using only the standard library, with the dataset read from SQLite files. FFmpeg and ffprobe extract video frames for the creative checks.",
        "Model calls go through the OpenAI Responses API with strict JSON-schema output. GPT-5.5 runs the creative gate, and GPT-5.4 mini reads creatives and writes the explanations. Responses are cached, so a rerun reproduces the same text at no cost.",
        "A separate evaluator recomputes every figure from the raw records at each case's cutoff. It imports only the data loader and parsers, never the planner, so an error in the agent's logic isn't repeated by the check.",
      ],
      decisions: [
        "The model writes the words, not the numbers. Allocations, metrics, and test feasibility come from deterministic code. The one exception is the vision check's verdict, which decides placement eligibility in about 67 cases.",
        "Pending isn't zero. A null count with a settle date stays pending, dashboard exports don't count as outcomes, and an ad limit applies only once it was published and in effect by the cutoff.",
        "A comparison credits one creative element only when the test isolates it. When the arms differ in several ways, the finding compares the whole ads.",
        "The evaluator is tested too: each run injects known errors into copies of real output rows and confirms each one is flagged while the unchanged row is not.",
      ],
      results: [
        "On my own evaluator, all 500 submitted plans passed with no warnings or failures. Allocations and unallocated budget matched all 37 of the worked sample plans supplied by HackerRank, and 15 of 15 deliberately introduced errors were caught.",
        "In one case, a JBL campaign had $150 left. One cut delivered 69 retained orders at $9.94 per order with a 6.35% return rate, below the client's 10% limit. The other cost $13.45 per retained order and failed the placement's creative requirement. The plan put the full $150 on the first.",
        "Estimated model usage cost for the full output was $11.20 across about 4.46 million tokens, or about $0.02 per request. That estimate includes recorded usage from cached responses; the final run made 5 live API calls.",
        "These are self-evaluated results from the repository's reports, not HackerRank's scoring. The plans use the challenge's synthetic data.",
      ],
    },
    category: "Marketing budget agent",
    techStack: ["Python", "SQLite", "FFmpeg", "OpenAI Responses API (GPT-5.5, GPT-5.4 mini)", "Evaluation harness"],
    status: "hackathon-complete",
    limitation: "The hackathon attempt is complete. The figures shown come from my own evaluator, not HackerRank's scoring, and use the challenge's synthetic data.",
    links: {
      source: "https://github.com/iamsaifkhan25/hackerrank-orchestrate-december26",
    },
    coverImage: {
      src: "/projects/orchestrate-december-2026/home.webp",
      alt: "HackerRank Orchestrate Holiday Edition event page over a snowy winter scene, describing a 24-hour hackathon to design, build, and ship an agent, with 69,336 builders registered and a December 12 at 6:00 PM IST start.",
      width: 1600,
      height: 784,
      caption: "The Orchestrate Holiday Edition event page. It shows the event itself; it doesn't indicate an award or any affiliation with HackerRank or the companies whose logos appear.",
    },
    screenshots: [
      {
        src: "/projects/orchestrate-december-2026/challenge-overview.webp",
        title: "The December-26 challenge: Are the Campaigns Working?",
        alt: "Orchestrate challenge page marked Live now, December-26 edition, titled Are the Campaigns Working?, with options to submit through MCP or try Pair, the start of the challenge overview, and a submission countdown reading 21:29:50.",
        width: 1230,
        height: 802,
        caption: "The challenge overview while the December edition was live. Empty side margins and the browser scrollbar were trimmed from this copy.",
      },
    ],
    pipeline: {
      title: "From campaign request to checked plan",
      stages: [
        { label: "Request", detail: "Parse the client's terms." },
        { label: "Cutoff", detail: "Use only records visible by the decision date." },
        { label: "Creative", detail: "Check what actually played." },
        { label: "Plan", detail: "Fund ads within budget and caps." },
        { label: "Explain", detail: "Write the cited rationale." },
        { label: "Evaluate", detail: "Recompute every figure from raw records." },
      ],
      results: [
        { value: "500 / 500", label: "Plans passing my evaluator" },
        { value: "37 / 37", label: "Sample allocations matched" },
        { value: "15 / 15", label: "Injected errors caught" },
      ],
      note: "Source-reported results from the repository's evaluation report. These are my evaluator's checks, not HackerRank's scoring.",
    },
  },
  {
    id: "ghost-data",
    order: 5,
    title: "HackerRank Orchestrate October 2026",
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
      title: "From deletion request to validation",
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
        alt: "HackerRank Orchestrate October 2026 hackathon entry candidate CSV rows with deletion-status classifications and source-linked finding, remediation, and verification steps.",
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
    order: 6,
    title: "Support Reply Checker",
    subtitle: "RAG-Based Saved Reply Accuracy Checker",
    summary: "Check saved support replies against versioned Help Centre articles, permission tables, and guides, with cited evidence.",
    caseStudy: {
      story: [
        "Support Reply Checker comes from my own work in support. Teams answer the same questions every day with saved replies, and a reply that worked last month can quietly become wrong after a release.",
        "Updating a Help Centre article doesn't update every reply an agent has saved. Someone still has to find each affected reply, work out which customers the change applies to, and rewrite the instructions. That gets harder when plans, permissions, and product versions differ.",
        "I want a support lead to be able to ask \"What do we need to fix after this update?\" and get a review list with evidence: what changed, which reply is affected, and what they can tell customers now. The lead still decides what gets sent.",
        "It's also how I'm learning AI engineering on a real problem. The goal is to show that the system can find the right evidence, spot when advice has gone stale, and recognise when the documents leave a question unanswered.",
        "I'm building it in milestones, and I keep search local and free so the model check is the only step that costs money.",
      ],
      purpose: "Check a team's saved replies against the approved sources it already uses (Help Centre articles, release notes, permission tables, and PDF guides) so outdated instructions are caught before they reach customers, and a reply is only confirmed when the documents support it.",
      features: [
        "Two checkers on one page: a rule-based Local check that needs no model, and an AI check that compares a saved reply against the previous and current versions of a Help Centre article.",
        "Claim-by-claim verdicts: the AI check judges each claim in a reply as supported, contradicted, not addressed, conflicting, or dependent on role or plan, and must cite the passages it relied on.",
        "Status decided in code, not by the model: Still correct, Update needed with a corrected reply, or Needs review whenever evidence is missing or conflicting, or the reply leaves a role or plan open.",
        "Version-aware search across Help Centre sections, permission table rows, and PDF guide pages, filtered by release, plan, and role before anything is ranked.",
        "Budgeted claim verifier: one OpenAI model checks each claim against quotes from the previous and current release. Code drops any quote that isn't in the source, comes from the wrong release, or doesn't name the role or plan the claim is about.",
      ],
      workflow: [
        { title: "Load the sources", detail: "Split articles by heading, permission tables by row, and PDF guides by page, tagging each passage with its release, effective date, and plan or role." },
        { title: "Filter first", detail: "Keep only the requested release, then drop passages meant for a different plan or role." },
        { title: "Rank the evidence", detail: "Use keyword search (BM25), meaning-based search (local embeddings), or both combined." },
        { title: "Check each claim", detail: "The model returns a verdict per claim with passage IDs. Citations that weren't retrieved, or come from the wrong version, are dropped." },
        { title: "Decide and show", detail: "Code sets the status, and the page shows the evidence and any suggested correction for the support lead." },
      ],
      implementation: [
        "The app, the rule-based checker, and the tests use only Python's standard library, including a small http.server page. pypdf, sentence-transformers, and the Anthropic SDK are optional extras for PDF reading, semantic search, and the AI check.",
        "Search runs locally with no API cost: BM25 for keywords, all-MiniLM-L6-v2 embeddings on CPU with an on-disk cache, and reciprocal rank fusion to combine the two.",
        "The AI check uses Claude through the Anthropic API behind a small model interface, so another provider can be swapped in without changing retrieval, citation checks, or status rules.",
        "Paid calls go through a spend ledger. Each request's maximum cost is reserved before it's sent, then matched to real usage. The cap covers every run, with no retries or fallback. The 10-reply pilot is capped at about $0.03.",
        "Tests run offline with no API calls: model tests replay recorded responses, and semantic search tests replay real recorded embeddings.",
        "The data is Cedarline Reports, a fictional product written for the demo: 20 Help Centre topics across versions 1.8, 1.9, and 2.0, release notes, a permissions table per release, a PDF admin guide, and 60 saved replies. No real company content is in the public repository.",
      ],
      decisions: [
        "Keyword search alongside embeddings: meaning-based search treats \"Settings > Download report\" and \"Reports > Download report\" as almost the same, but that difference is exactly the change the tool has to catch.",
        "Filter before ranking: a v1.9 search never sees v2.0 passages, and general text never counts as a permission. Only permission table rows that name the role do.",
        "Claim by claim, not reply by reply: one reply can have an outdated menu path and a still-correct file format, and the result should say exactly that.",
        "Hold back when unsure: the rule-based check never says Still correct when it's unsure, and no suggested rewrite is shown with Needs review.",
        "Settings were tuned on the development cases only. The held-out cases were scored once afterwards.",
      ],
      results: [
        "Retrieval benchmark, top 5 results, scored against labeled evidence in each case's current and previous release: on 29 development cases, keyword search fully covered 27 (93.1%), semantic 29 (100%), and hybrid 28 (96.6%). On 22 held-out cases, all three covered every case.",
        "The held-out cases don't separate the methods at top 5. At top 1, semantic search found 31 of 34 evidence groups, and keyword and hybrid found 30.",
        "These numbers measure finding the evidence, not the AI check's verdicts. The current checker comparison replays recorded responses, so it tests retrieval, citations, and status rules rather than the model's judgement.",
      ],
      futureWork: [
        "A \"what changed\" review queue that starts from an article update, finds the saved replies that relied on it, and lets the lead approve, edit, or reject each correction.",
        "Scoring the AI check's live verdicts against the rule-based baseline, then an Ask mode for new agent questions and a public demo that replays saved results.",
      ],
    },
    category: "AI support tooling",
    techStack: ["Python", "RAG", "BM25", "sentence-transformers", "Hybrid search (RRF)", "Anthropic API (Claude)", "OpenAI API (GPT-6 Luna)", "pypdf", "Retrieval evaluation"],
    status: "in-development",
    limitation: "In development. Search is built and benchmarked, and the rule-based check, the AI check and the claim verifier all run locally. Live scoring of the verifier, the review queue and a public demo are still to come.",
    links: {
      source: "https://github.com/iamsaifkhan25/support-reply-checker",
    },
  },
  {
    id: "css-frosting",
    order: 3,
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
