import type { Metadata } from "next";
import { Instrument_Serif, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PaperBackground from "@/components/PaperBackground";
import { isPreviewDeploy, siteUrl } from "@/lib/site";
import { headCleanupScript } from "@/lib/headCleanup";
import { themeScript } from "@/lib/theme";

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta-sans",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
});

// Only for the single italic accent word in headings.
const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});

const title = "Saif Khan | I build things I'm curious about.";
const description =
  "Web tools, interactive experiences, and little experiments.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: title,
    template: "%s | Saif Khan",
  },
  description,
  alternates: { canonical: siteUrl },
  keywords: [
    "Saif Khan",
    "Personal Projects",
    "Interactive Experiences",
    "Learning to Build",
    "Next.js Portfolio",
    "Tailwind CSS Portfolio",
    "CSS Frosting",
    "Open Study Deck",
  ],
  authors: [{ name: "Saif Khan", url: siteUrl }],
  creator: "Saif Khan",
  robots: {
    index: !isPreviewDeploy,
    follow: !isPreviewDeploy,
  },
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName: "Saif Khan",
    title,
    description,
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="dark"
      suppressHydrationWarning
      className={`${plusJakartaSans.variable} ${instrumentSerif.variable} h-full antialiased`}
    >
      <head>
        {/* Removes the comment Netlify injects into <head>, before React
            hydrates; see src/lib/headCleanup.ts. */}
        <script dangerouslySetInnerHTML={{ __html: headCleanupScript }} />
        {/* Applies the saved or system theme before first paint. */}
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-full flex flex-col font-sans relative">
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>

        <PaperBackground />

        {/* Stays with the reader: pinned to the top, it slims down once the
            page scrolls so every page is one tap away. */}
        <header className="sticky -top-2 z-50 w-full pt-4 pointer-events-none">
          <Navbar />
        </header>

        <main
          id="main-content"
          className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-14 flex flex-col justify-start"
        >
          {children}
        </main>

        <Footer />
      </body>
    </html>
  );
}
