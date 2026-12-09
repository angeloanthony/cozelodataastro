// @ts-check
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";

// Production site URL — used for canonical tags, sitemap, robots, and OG tags.
const SITE = "https://cozelosdata.com";

// https://astro.build/config
export default defineConfig({
  site: SITE,
  // Static output — fastest possible delivery, ideal for Lighthouse 95+.
  output: "static",
  // i18n routing. English is the master language and stays at the root
  // (prefixDefaultLocale: false), so every existing URL is unchanged. Italian
  // is served from /it/*, Spanish (es-US) from /es/*. Localized routes are
  // emitted only where a translation actually exists — see src/i18n/content.ts.
  i18n: {
    defaultLocale: "en",
    locales: ["en", "it", "es"],
    routing: { prefixDefaultLocale: false },
  },
  integrations: [
    sitemap({
      // Friendly, predictable change cadence for a marketing site.
      changefreq: "weekly",
      priority: 0.8,
      lastmod: new Date(),
      // hreflang alternates. @astrojs/sitemap only emits an alternate for a page
      // that exists in the build, so a missing translation is never advertised.
      i18n: {
        defaultLocale: "en",
        locales: { en: "en-US", it: "it-IT", es: "es-US" },
      },
      // Keep utility/legal pages out of the sitemap (they're also noindex).
      // endsWith also covers their /it/ counterparts.
      filter: (page) =>
        !["/payment/", "/terms/", "/privacy/"].some((p) => page.endsWith(p)),
      // Weight the URLs Google should prioritize crawling.
      serialize(item) {
        const url = item.url;
        if (url === `${SITE}/`) item.priority = 1.0;
        else if (/\/(services|pricing|why-cozelos-data|website-development|search-ai-visibility|website-monetization|cozelos-seo-subscription)\/$/.test(url)) item.priority = 0.9;
        else if (/\/(portfolio|our-approach|company)\/$/.test(url)) item.priority = 0.8;
        else if (/\/(faq|contact)\/$/.test(url)) item.priority = 0.7;
        return item;
      },
    }),
  ],
  // Route prefetching: links are prefetched on hover/viewport for instant navigation.
  prefetch: {
    prefetchAll: true,
    defaultStrategy: "viewport",
  },
  vite: {
    // Cast avoids a benign type mismatch between Astro's bundled Vite types
    // and the Tailwind plugin's Vite types; runtime behavior is unaffected.
    plugins: [/** @type {any} */ (tailwindcss())],
  },
  build: {
    // Inline tiny stylesheets to cut render-blocking requests.
    inlineStylesheets: "auto",
  },
  image: {
    // Allow Astro's built-in image optimization service.
    responsiveStyles: true,
  },
});
