import type { Metadata } from "next";

export const siteUrl = "https://saifkhans.netlify.app";
export const socialImageAlt = "Saif Khan - I build things I'm curious about.";
const socialImage = { url: `${siteUrl}/opengraph-image`, width: 1200, height: 630, alt: socialImageAlt };

// Single source for contact details shown in the footer and on /contact.
export const contact = {
  email: "iamsaifkhan25@gmail.com",
  phone: { display: "+91-7701830846", href: "tel:+917701830846" },
  location: "New Delhi, India",
  github: "https://github.com/iamsaifkhan25",
  linkedin: "https://www.linkedin.com/in/iamsaifkhan25",
} as const;

// Netlify supplies CONTEXT at build time. Production remains indexable.
export const isPreviewDeploy = process.env.CONTEXT === "branch-deploy"
  || process.env.CONTEXT === "deploy-preview";

export function pageMetadata(title: string, description: string, path: string): Metadata {
  return {
    title,
    description,
    alternates: { canonical: `${siteUrl}${path}` },
    openGraph: {
      type: "website",
      siteName: "Saif Khan",
      title: `${title} | Saif Khan`,
      description,
      url: `${siteUrl}${path}`,
      images: [socialImage],
    },
    twitter: { card: "summary_large_image", title: `${title} | Saif Khan`, description, images: [socialImage] },
  };
}
