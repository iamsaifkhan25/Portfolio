import assert from "node:assert/strict";
import { test } from "node:test";
import { loadModule } from "./load.mjs";

const siteUrl = "https://saifkhans.netlify.app";

for (const context of [undefined, "production", "branch-deploy", "deploy-preview"]) {
  test(`SEO metadata, robots and sitemap for Netlify context ${String(context)}`, () => {
    const env = context ? { CONTEXT: context } : {};
    const site = loadModule("src/lib/site.ts", { env });
    const isPreview = context === "branch-deploy" || context === "deploy-preview";
    assert.equal(site.isPreviewDeploy, isPreview);

    for (const route of ["/projects", "/resume", "/contact"]) {
      const metadata = site.pageMetadata("Example", "Description", route);
      assert.equal(metadata.alternates.canonical, `${siteUrl}${route}`);
      assert.equal(metadata.openGraph.url, metadata.alternates.canonical);
      assert.equal(metadata.openGraph.images[0].url, `${siteUrl}/opengraph-image`);
      assert.equal(metadata.twitter.images[0].url, metadata.openGraph.images[0].url);
    }

    const robots = loadModule("src/app/robots.ts", { env }).default();
    assert.equal(robots.sitemap, isPreview ? undefined : `${siteUrl}/sitemap.xml`);

    const sitemap = loadModule("src/app/sitemap.ts", { env }).default();
    assert.deepEqual(sitemap.map(({ url }) => url), ["", "/projects", "/resume", "/contact"].map((r) => `${siteUrl}${r}`));
  });
}
