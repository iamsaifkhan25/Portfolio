# My Portfolio

Hi, I'm Saif.

My professional background is in partner operations, but outside work I've spent a lot of time learning how to build things. Web tools, AI experiments, games, and occasionally ideas that turn out to be much harder than I expected.

This portfolio is where I keep that work.

Some projects are live, some are still in development, and a few are on hold. I've tried to share what actually exists, what I learned along the way, and what still needs fixing.

**[Visit my portfolio](https://saifkhans.netlify.app/)**

## Projects

- **Open Study Deck:** A free study tool that turns notes and textbook images into summaries, explanations, outlines, and flashcards.
- **CSS Frosting:** A visual CSS tool for experimenting with glass effects without having to adjust every property by hand.
- **HackerRank Orchestrate December 2026:** A Python agent I built for the December challenge that recommends which ads to fund, where to run them, and how to split each client's remaining budget, using only the records available on the decision date.
- **HackerRank Orchestrate October 2026:** A Python-based deletion audit agent I built for a hackathon. It didn't pass every validation case, but I learned a lot from working through the problem.
- **Support Reply Checker:** An AI project I'm building now. It checks saved support replies against versioned Help Centre articles and permission tables, using keyword and meaning-based search to find the evidence and Claude to judge each claim.
- **EchoScape Labs:** An experiment in making music shape interactive 3D environments. Development is currently on hold.

Each project has a longer case study on the website, including screenshots, technical details, decisions, and unfinished work.

## What I used

Next.js (App Router), React, TypeScript, CSS Modules, and Tailwind CSS v4 for design tokens. Contact form submissions go through Netlify Forms. Hosted on Netlify.

I wanted something that felt personal without getting in the way of reading about the projects, so most of the design is built around typography, actual project screenshots, and expandable case studies.

A short tour of how the code is organised and why is in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Running it locally

```bash
npm ci
npm run dev
```

Then open `http://localhost:3000`.

To run the same checks as CI:

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

The contact form only delivers messages on Netlify; locally it shows the interface and the "email me instead" fallback.

## A note about AI tools

I use Codex and Claude Code while building projects. They're useful when I'm stuck, trying something unfamiliar, or figuring out why a piece of code isn't behaving as expected.

I'm still learning, and I don't want to pretend otherwise. I review the changes, make decisions about what belongs in a project, and test the results. When something doesn't work, I go back and try to understand why.

## Deployment

I use `main` for development and staging, and `master` for the live website.

Changes are tested on staging before being reviewed for production. The details are in [the deployment workflow](docs/DEPLOYMENT_WORKFLOW.md).
