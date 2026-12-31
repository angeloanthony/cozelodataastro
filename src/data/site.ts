/**
 * Central content source for Cozelos Data.
 * Editing copy, services, portfolio items, or contact details here updates the
 * entire site. Keeps pages declarative and makes the codebase easy to maintain.
 */

// Social profile URLs, rendered as footer icon links.
//
// These are kept separate from the structured-data `sameAs` list below, because
// the two have different bars: a footer icon is a navigation affordance, while a
// `sameAs` entry is an entity-resolution claim. An unverified handle in `sameAs`
// points search engines at nothing and weakens the entity, so only profiles
// confirmed by hand belong there.
const social = {
  facebook: "https://www.facebook.com/cozelosdata",
  instagram: "https://www.instagram.com/cozelosdata",
  linkedin: "https://www.linkedin.com/company/cozelosdata",
} as const;

export const site = {
  name: "Cozelos Data",
  legalName: "Cozelos Data",
  tagline:
    "Build. Discover. Grow.",
  description:
    "Custom website development and digital growth company in Vernal, Utah. Custom-coded websites, website hosting, SEO, AI search visibility, voice search optimization and affiliate marketing integration.",
  url: "https://cozelosdata.com",
  phone: "(435) 219-5120",
  phoneHref: "tel:+14352195120",
  email: "ellen.cozelos@cozelosdata.com",
  emailHref: "mailto:ellen.cozelos@cozelosdata.com",
  smsHref: "sms:+14352195120",
  whatsappHref: "https://wa.me/14352195120",
  // Stripe-hosted Payment Link (Stripe Dashboard → Payments → Payment Links → Create).
  // Paste the full https://buy.stripe.com/... URL here. Leave "" to fall back to
  // the "request a link by email" button. Stripe account: acct_1FW1bTIMRuSrokBY.
  stripePaymentLink: "https://buy.stripe.com/6oU14ocQQ59M0RZ5HObQY03",
  /**
   * Cloudflare Turnstile SITE key for the project-inquiry form on /contact/
   * (Cloudflare Dashboard → Turnstile → Add widget, mode "Managed", domains
   * cozelosdata.com + www.cozelosdata.com + localhost). Paste the site key here
   * — it is public by design and is meant to appear in the page HTML. The
   * matching SECRET key is never stored in this repository: it goes into the
   * Pages project as the TURNSTILE_SECRET_KEY environment secret.
   *
   * Same convention as `stripePaymentLink` above: leave "" and the feature
   * stays off. With no site key there is no spam protection, so the inquiry
   * form is not rendered at all and /contact/ behaves exactly as it did before
   * — chat, call and email only. Shipping an unprotected public form, or one
   * that always fails on submit, would be worse than shipping none.
   *
   * To preview the form locally before the real widget exists, paste
   * Cloudflare's documented always-passes TEST site key "1x00000000000000000000AA"
   * — never deploy with it.
   */
  turnstileSiteKey: "",
  address: {
    street: "431 East Main St.",
    city: "Vernal",
    region: "UT",
    regionFull: "Utah",
    postal: "84078",
    country: "US",
  },
  geo: { latitude: 40.4555, longitude: -109.5287 },
  /**
   * Business hours as DATA, not prose. The presentation string (day names,
   * separators) is localized in src/i18n/content/<locale>/shared.json and
   * interpolates these values, so the hours themselves are never translated
   * and exist in exactly one place.
   */
  hours: {
    opens: "9:00 AM",
    closes: "5:00 PM",
    /** Timezone abbreviation — an identifier, never translated. */
    timezone: "MT",
  },
  founder: "Ellen Cozelos",
  /**
   * Cozelos.com — the separate SEO / website-optimization platform. A related
   * product, NOT this website and not a Cozelos Data service page.
   *
   * `live` gates every outbound link to it. Checked 2026-12-08: the domain had
   * no DNS address record, so a link would have been dead. While `live` is
   * false the site introduces the platform by name and routes its CTAs to the
   * internal /search-ai-visibility/ page and the contact page instead. Flip to
   * true once https://cozelos.com/ actually serves the application — nothing
   * else needs to change. Feature claims about the platform are deliberately
   * absent from the copy until they can be verified against the real product.
   */
  platform: {
    name: "Cozelos.com",
    url: "https://cozelos.com/",
    live: false,
  },
  credentials: {
    wosb: "Woman-Owned Small Business (WOSB)",
    duns: "059220399",
    cage: "897W0",
    naics: ["513210", "541511", "541512", "541513"],
  },
  // Google Business Profile "write a review" deep link (from your GBP dashboard).
  googleReviewHref: "https://g.page/r/CSm0JDFiiZShEBM/review",
  social,
  /**
   * Structured-data `sameAs` — manually verified profiles only.
   *
   * Verified 2026-08-12: LinkedIn resolves to a real page titled
   * "Cozelos Data LLC". Facebook and Instagram both block automated checks
   * (Facebook returns HTTP 400 to every request including known-good URLs;
   * Instagram serves a generic logged-out interstitial), so neither could be
   * confirmed. They stay out of `sameAs` until someone opens them in a browser
   * — a 30-second check that would let them be added straight back.
   */
  sameAs: [social.linkedin],
} as const;

/**
 * Commercial facts — the canonical source for five recurring dollar figures
 * and timeframes (Step 20 of the FAQ/i18n effort).
 *
 * Before this, "$2,500" alone was independently hand-typed in nine-plus
 * places across hero copy, page summaries, FAQ answers, and the pricing
 * tiers. That's tolerable in English-only prose, but it becomes dangerous
 * the moment a second locale exists: English $2,500, Italian $2.500, an FAQ
 * answer, and a schema field would each need updating by hand, and nothing
 * would catch it if one drifted. This module is the one place the FACT
 * lives; every call site interpolates it rather than retyping it.
 *
 * Scope is intentionally narrow — these five values only. The surrounding
 * marketing sentence ("Projects typically begin at...") stays page-specific
 * copy and is not tokenized; only the recurring number/range is. The full
 * pricing-tier table ($4,500, $7,500, $495, $795, $1,500+, Enterprise's
 * $10,000+) is SKU-specific and lives only in pricing.json — it doesn't
 * recur across pages, so it isn't part of this table.
 *
 * TS/Astro call sites (site.ts itself, faq.astro, index.astro, etc.)
 * interpolate these directly with a template literal. Localized JSON content
 * (pricing.json, company.json) cannot import TS, so it stores a `{token}`
 * matching a key below and the rendering component resolves it with
 * `interp()` (see src/i18n/content.ts) — the same convention that file's own
 * docstring describes for prices, so English and Italian read the same
 * number without either copy retyping it.
 */
export const commercialFacts = {
  /** Retired 2026-12-14 with the Discovery Session; no page renders it. */
  discoverySessionPrice: "$500",
  /** Retired 2026-12-14 with the monthly plans; no page renders it. */
  maintenancePrice: "$295",
  /**
   * Monthly price of the Cozelos.com SEO subscription (owner, 2026-12-14,
   * Option A): the read-only platform's price. It does not include
   * implementation; Cozelos Data quotes that separately. NOT a hosting price.
   */
  platformPrice: "$25",
  /**
   * Typical custom-website build timeline, kickoff to launch — a bare number
   * range, deliberately without a unit word. "Weeks" is prose that
   * translates ("settimane" in Italian); the range itself does not. English
   * call sites append " weeks" themselves; JSON content wraps the {token}
   * with its own locale's unit word.
   */
  websiteTimelineWeeks: "4–6",
  /**
   * Typical timeframe before SEO shows meaningful ranking movement — a bare
   * number range for the same reason as `websiteTimelineWeeks` above ("days"
   * / "giorni" is prose, the range is not).
   */
  seoTimeframeDays: "60–90",
} as const;

export type NavItem = { label: string; href: string };

export const primaryNav: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "Services", href: "/services/" },
  { label: "Why Us", href: "/why-cozelos-data/" },
  { label: "Investment", href: "/pricing/" },
  { label: "Portfolio", href: "/portfolio/" },
  { label: "Company", href: "/company/" },
  { label: "Contact", href: "/contact/" },
];

// `id` is the stable join key for Step 27 (homepage localization) — the
// homepage teaser looks up its label in home.json by `id`, never by array
// position, matching the id-over-position rule Step 19 established for FAQ.
// `label` stays as the English structural fallback (same safety net as
// getServices()/getProjects() in i18n/shared.ts).
export type Stat = { id: string; value: number; suffix: string; label: string };

export const stats: Stat[] = [
  { id: "websites", value: 40, suffix: "+", label: "Websites Built" },
  { id: "years", value: 8, suffix: "+", label: "Years Experience" },
  { id: "businesses", value: 35, suffix: "+", label: "Businesses Served" },
  { id: "projects", value: 120, suffix: "+", label: "Projects Completed" },
];

/**
 * Service identity + structure only (Step 24 of the FAQ/i18n effort moved the
 * single-consumer prose — problem/why/results/value/benefits/process/
 * deliverables/cta — out to src/i18n/content/<locale>/services.json, keyed by
 * `slug`, exactly the move Step 21 made for FAQ q/a). `title` and `short` stay
 * here as the English structural fallback: they are the pre-existing,
 * documented two-tier pattern (see src/i18n/shared.ts) where `shared.json`
 * supplies the localized override, joined on `slug`, and this array supplies
 * the English default a locale falls back to if a translation is missing.
 */
export type Service = {
  slug: string;
  index: string;
  title: string;
  short: string;
  icon: string; // key into the Icon component
  image?: string; // optional path under src/assets (falls back to icon tile)
  reelVideoId?: string; // optional YouTube ID — when set, a full-width video reel leads the section, above the (always visible) service copy
};

export const services: Service[] = [
  {
    slug: "website-design",
    index: "01",
    title: "Website Design & Development",
    short: "Custom, cinematic websites engineered to convert.",
    icon: "browser",
    image: "services/web-development.webp",
    reelVideoId: "ApGH3skklec",
  },
  {
    slug: "video-production",
    index: "02",
    title: "Video Production",
    short: "Cinematic video that elevates your brand on every platform.",
    icon: "video",
    image: "services/video-production.webp",
  },
  {
    slug: "online-marketing",
    index: "03",
    title: "Online Marketing",
    short: "Paid traffic and social content that actually converts.",
    icon: "target",
    image: "services/marketing.webp",
  },
  {
    slug: "seo",
    index: "04",
    title: "SEO Optimization",
    short: "Be found by the customers already searching for you.",
    icon: "search",
    image: "services/seo.webp",
  },
  {
    slug: "business-automation",
    index: "05",
    title: "Business Automation",
    short: "AI and automation that give you hours back every week.",
    icon: "bolt",
    image: "services/automation.webp",
  },
  {
    slug: "ongoing-support",
    index: "06",
    title: "SEO Guidance with Cozelos.com",
    short: "Know what to improve after launch, for $25 a month.",
    icon: "shield",
    image: "services/ongoing-support.webp",
  },
];

export type Project = {
  slug: string;
  name: string;
  category: string;
  summary: string;
  /** Short, plain-English subtitle for homepage teaser cards. Falls back to `summary`. */
  tagline?: string;
  overview: string;
  /** Business-transformation case-study fields (Technologies = `stack`). */
  challenge: string;
  strategy: string;
  solution: string;
  outcome: string;
  businessImpact: string;
  stack: string[];
  results: { metric: string; label: string }[];
  accent: string; // hex used for the card's glow / gradient
  image?: string; // optional path under src/assets (falls back to gradient mock)
  liveUrl?: string; // live client website the case-study button links to
  featured?: boolean;
};

export const projects: Project[] = [
  {
    slug: "forebear-find",
    name: "Forebear Find",
    category: "Genealogy",
    summary: "Italian genealogy & dual citizenship research service.",
    tagline: "Italian Genealogy & Dual Citizenship",
    overview:
      "A bilingual (English / Italian) research firm specializing in Italian jure sanguinis citizenship and vital record retrieval. We built a 30+ page pillar-and-spoke site mapping geographic and regional service areas, with structured data and AI search optimization throughout.",
    stack: ["Hand-built HTML/CSS", "JSON-LD Schema", "Hub & Spoke SEO", "llms.txt"],
    results: [
      { metric: "30+", label: "Indexed Pages" },
      { metric: "EN/IT", label: "Bilingual Build" },
      { metric: "<1s", label: "Load Time" },
    ],
    challenge:
      "A specialized Italian genealogy and dual-citizenship firm had deep expertise but almost no online visibility — and needed to look credible to clients across two languages and two countries.",
    strategy:
      "Position the firm as the authority on Italian jure sanguinis citizenship by mapping every region and service into a pillar-and-spoke content architecture that ranks in both English and Italian.",
    solution:
      "A hand-built, 30+ page bilingual site with structured data, regional service pages, and AI-search optimization throughout — fast, polished, and effortless to navigate in either language.",
    outcome:
      "30+ pages indexed across two languages, sub-second load times, and a presence that finally matches the firm's expertise.",
    businessImpact:
      "Forebear Find now attracts qualified, ready-to-hire clients from organic search in both markets — turning a word-of-mouth practice into a discoverable, trusted brand.",
    accent: "#B91C1C",
    image: "portfolio/forebear-find.webp",
    liveUrl: "https://forebearfind.com",
    featured: true,
  },
  {
    slug: "parkingway-it",
    name: "ParkingWay.it",
    category: "Parking Management",
    summary: "Modern parking management platform and business website.",
    tagline: "Parking Management Platform",
    overview:
      "A parking management platform designed to streamline reservations, customer communications, and parking operations. Built with a modern user experience, responsive design, and SEO-focused architecture.",
    stack: ["Responsive Design", "Booking System", "Automation"],
    results: [
      { metric: "24/7", label: "Online Access" },
      { metric: "Mobile", label: "Optimized" },
      { metric: "SEO", label: "Ready" },
    ],
    challenge:
      "A growing parking operation was managing reservations and customer communication by hand, with no central platform and a website that couldn't scale.",
    strategy:
      "Replace the manual workflow with a streamlined booking-and-management platform, wrapped in a modern, SEO-ready site that earns trust at first glance.",
    solution:
      "A responsive parking-management platform with online reservations, automated customer communications, and a clean, conversion-focused interface.",
    outcome:
      "24/7 online booking, a fully mobile-optimized experience, and an SEO-ready foundation built to grow.",
    businessImpact:
      "Customers now reserve and manage parking around the clock without a phone call — cutting manual work and capturing the bookings the old site quietly lost.",
    accent: "#0F766E",
    image: "portfolio/parkingway.webp",
    liveUrl: "https://parkingway.it",
    featured: true,
  },
  {
    slug: "adventure-tours-vernal",
    name: "Adventure Tours Vernal",
    category: "Local Business",
    summary: "Pillar architecture · 30+ pages · UTV tour booking system.",
    overview:
      "A guided UTV tour operator running on a 30+ page pillar architecture with an online booking flow built around their fleet, pricing, and trail experiences.",
    stack: ["Pillar Architecture", "Booking Flow", "Local SEO"],
    results: [
      { metric: "30+", label: "Pages" },
      { metric: "Booking", label: "System" },
      { metric: "Local", label: "Search Focus" },
    ],
    challenge:
      "A guided UTV tour operator relied on phone calls and walk-ins, with a thin website that didn't rank for the high-intent searches travelers were making.",
    strategy:
      "Own local search for UTV and off-road tours around Vernal by building deep, trail-by-trail content and a frictionless path to booking.",
    solution:
      "A 30+ page pillar-architecture site organized around the fleet, pricing, and trail experiences, with an online booking flow and full local SEO.",
    outcome:
      "30+ pages targeting local search, an integrated booking system, and a build focused on local visibility.",
    businessImpact:
      "More tours booked online instead of over the phone, and a discoverable brand that captures travelers the moment they search — before they find a competitor.",
    accent: "#B45309",
    image: "portfolio/adventuretour.webp",        // ← Added
    liveUrl: "https://adventuretoursvernal.com",
  },
  {
    slug: "best-western-vernal-inn",
    name: "Best Western Vernal Inn",
    category: "Hospitality",
    summary: "Cinematic Ken Burns hero · canonical SEO rebuild.",
    tagline: "Hotel Website & Direct Bookings",
    overview:
      "A hospitality rebuild featuring a cinematic Ken Burns hero, a clean canonical SEO structure, and a rates presentation engineered for direct bookings.",
    stack: ["Cinematic Hero", "Canonical SEO", "Rates Table"],
    results: [
      { metric: "Cinematic", label: "Hero" },
      { metric: "Canonical", label: "SEO Rebuild" },
      { metric: "Direct", label: "Bookings" },
    ],
    challenge:
      "A hotel was losing direct bookings to online travel agencies and running on a dated site that didn't reflect the quality of the property.",
    strategy:
      "Win back direct bookings with a cinematic first impression and a clean, canonical SEO structure that ranks the hotel for its own name and market.",
    solution:
      "A hospitality rebuild featuring a cinematic Ken Burns hero, a canonical SEO architecture, and a rates presentation engineered to drive direct reservations.",
    outcome:
      "A cinematic, high-trust presence, a clean canonical SEO rebuild, and a direct-booking-focused rates experience.",
    businessImpact:
      "Guests booking direct means higher margins per stay and less dependence on third-party commissions — value that compounds every season.",
    accent: "#1D4ED8",
    image: "portfolio/best-western.webp",
    liveUrl: "https://bestwesternvernalinn.com",
    featured: true,
  },
  {
    slug: "vernal-medicare",
    name: "Vernal Medicare",
    category: "Healthcare",
    summary: "27 SEO pages · 5-phase rollout · CMS compliance.",
    tagline: "Medicare Insurance Practice",
    overview:
      "A licensed Medicare insurance practice built on a split-sitemap architecture across 27+ SEO pages, with CMS compliance baked into every page and an AEP anchor calendar.",
    stack: ["Split Sitemap", "CMS Compliance", "27+ SEO Pages"],
    results: [
      { metric: "27+", label: "SEO Pages" },
      { metric: "CMS", label: "Compliant" },
      { metric: "5-Phase", label: "Rollout" },
    ],
    challenge:
      "A licensed Medicare practice operates under strict CMS marketing rules and needed to rank for dozens of plan- and location-specific searches without risking compliance.",
    strategy:
      "Build broad, compliant search coverage through a split-sitemap architecture and an enrollment-aligned content calendar that captures seasonal demand.",
    solution:
      "A 27+ page site on a split-sitemap structure with CMS compliance baked into every page and an Annual Enrollment Period anchor calendar.",
    outcome:
      "27+ compliant SEO pages, a clean split-sitemap index, and a disciplined five-phase rollout.",
    businessImpact:
      "The practice now reaches Medicare-eligible clients across more searches and seasons — safely, compliantly, and without the risk of a costly violation.",
    accent: "#0E7490",
    image: "portfolio/vernalmedicare.webp",        // ← Added
    liveUrl: "https://vernalmedicare.com",
    featured: true,
  },
  {
    slug: "high-class-limousine",
    name: "High Class Limousine",
    category: "Luxury",
    summary: "14-page cinematic build · interactive price calculator.",
    overview:
      "A luxury transportation brand on a 14-page cinematic site with interactive widgets — a price calculator, prom planning timeline, venue map, and itinerary builder.",
    stack: ["Hybrid Theme", "Price Calculator", "Leaflet Map"],
    results: [
      { metric: "14", label: "Pages" },
      { metric: "4", label: "Interactive Tools" },
      { metric: "Cinematic", label: "Aesthetic" },
    ],
    challenge:
      "A luxury transportation brand needed to feel unmistakably premium and make quoting and planning effortless for high-end events like proms and weddings.",
    strategy:
      "Translate 'luxury' into the experience itself — cinematic design paired with interactive tools that let clients price, plan, and book with confidence.",
    solution:
      "A 14-page cinematic site with four interactive tools: a price calculator, a prom-planning timeline, a venue map, and an itinerary builder.",
    outcome:
      "14 polished pages, 4 custom interactive tools, and a cinematic aesthetic that signals premium at every touch.",
    businessImpact:
      "Self-service quoting and planning capture leads after hours and qualify them before the first call — fewer tire-kickers, more booked events.",
    accent: "#6D28D9",
    image: "portfolio/highclasslimousine.webp",    // ← Added
    liveUrl: "https://highclasslimousineservices.com",
  },
    {
    slug: "wernex-pest-control",
    name: "Wernex Pest Control",
    category: "Pest Control",
    summary: "Professional pest control services with online booking and local SEO.",
    overview:
      "A complete digital transformation for a local pest control company featuring service area mapping, online booking, and strong local SEO optimization across the Uintah Basin.",
    stack: ["Local SEO", "Service Area Pages", "Online Booking"],
    results: [
      { metric: "Local", label: "SEO Focus" },
      { metric: "Booking", label: "System" },
      { metric: "<2s", label: "Load Time" },
    ],
    challenge:
      "A local pest-control company was invisible in search across its service area and had no way for customers to book without calling during business hours.",
    strategy:
      "Dominate local SEO across the Uintah Basin with dedicated service-area pages, and remove every barrier between an anxious customer and a booking.",
    solution:
      "A complete digital build with service-area mapping, online booking, and strong local SEO optimization across the region.",
    outcome:
      "A local-search focus across the service area, an online booking system, and load times under two seconds.",
    businessImpact:
      "Customers can find Wernex in local search and book on the spot — turning urgent, high-intent searches into scheduled jobs around the clock.",
    accent: "#15803D",
    image: "portfolio/wernexpestcontrol.webp",
    liveUrl: "https://wernexpestcontrol.com",
  },
  {
    slug: "alta-medicare",
    name: "Alta Medicare",
    category: "Healthcare",
    summary: "CMS-compliant Medicare site with SEO-driven plan & location pages.",
    tagline: "Medicare Insurance Practice",
    overview:
      "A licensed Medicare insurance practice built on a clean, CMS-compliant architecture with SEO-focused plan and location pages, structured data, and an enrollment-aligned content calendar.",
    stack: ["CMS Compliance", "Local SEO", "Structured Data"],
    results: [
      { metric: "CMS", label: "Compliant" },
      { metric: "Local", label: "SEO" },
      { metric: "<1s", label: "Load Time" },
    ],
    challenge:
      "A licensed Medicare practice operates under strict CMS marketing rules and needed to rank for plan- and location-specific searches without risking compliance.",
    strategy:
      "Build broad, compliant search coverage with dedicated plan and location pages and an enrollment-aligned content calendar that captures seasonal demand.",
    solution:
      "A clean, fast site with CMS compliance baked into every page, structured data throughout, and SEO-driven plan and location coverage.",
    outcome:
      "Compliant SEO coverage across plans and locations, sub-second load times, and a presence built to capture Annual Enrollment Period demand.",
    businessImpact:
      "The practice now reaches Medicare-eligible clients across more searches and seasons — safely, compliantly, and without the risk of a costly violation.",
    accent: "#4338CA",
    image: "portfolio/altamedicare.webp",
    liveUrl: "https://altamedicare.com",
  },
  {
    slug: "ek3-customs",
    name: "EK3 Customs",
    category: "Repair & Fabrication",
    summary: "Website for a small engine repair, welding and custom fabrication shop, with a quote request.",
    overview:
      "A repair and fabrication shop offering small engine repair, welding, custom fabrication, mechanical repair and custom builds. The website gives each service its own page, shows recent work in a gallery and routes visitors to a quote request.",
    stack: ["Service Pages", "Project Gallery", "Quote Request"],
    results: [
      { metric: "Service", label: "Pages" },
      { metric: "Gallery", label: "Recent Work" },
      { metric: "Quote", label: "Request Form" },
    ],
    challenge:
      "One shop does several different jobs — small engine repair, welding, fabrication, mechanical repair and custom builds — and each one is searched for separately.",
    strategy:
      "Give every service its own page, with dedicated pages for the most common small engine repairs, and let photos of real work do the convincing.",
    solution:
      "A custom-coded site with service and sub-service pages, a gallery of recent work, service-area and pricing information, and a request-a-quote page with a text-message option.",
    outcome:
      "A clear path from any service page to a quote request, by form or by text.",
    businessImpact:
      "Customers can see what the shop does, look at finished work and ask for a quote without calling first.",
    accent: "#9F1239",
    image: "portfolio/ek3customs.webp",
    liveUrl: "https://ek3customs.com",
  },
  {
    slug: "parcheggio-a-fiumicino",
    name: "Parcheggio a Fiumicino",
    category: "Airport Parking",
    summary: "Airport parking website with instant online quotes and booking, in 11 languages.",
    overview:
      "A low-cost car park five minutes from Rome Fiumicino Airport, with a shuttle included. The website calculates a quote from the travel dates, takes bookings online and is published in 11 languages.",
    stack: ["Quote Calculator", "Online Booking", "11 Languages", "Structured Data"],
    results: [
      { metric: "11", label: "Languages" },
      { metric: "Instant", label: "Online Quote" },
      { metric: "Online", label: "Booking" },
    ],
    challenge:
      "Travelers choosing airport parking want a price before anything else, and many of them do not read Italian.",
    strategy:
      "Put the quote calculator at the top of the homepage and publish the whole site in the languages travelers actually use.",
    solution:
      "A custom-coded site with an instant quote and booking form, pages for car valet, long-stay and VIP services, a live flight board, an FAQ and structured data, in 11 languages.",
    outcome:
      "A quote in seconds without registration, and the same booking path in every language.",
    businessImpact:
      "Visitors can price and book their parking online at any hour, in their own language.",
    accent: "#1E3A8A",
    image: "portfolio/parcheggioafiumicino.webp",
    liveUrl: "https://parcheggioafiumicino.it",
  },
  {
    slug: "fort-knox-self-storage",
    name: "Fort Knox Self Storage",
    category: "Self Storage",
    summary: "Self-storage website for a Vernal, Utah facility, with pages for unit sizes, costs and parking.",
    overview:
      "A family-owned self-storage facility in Vernal, Utah offering 20ft and 40ft steel container units and auto, RV and boat parking. The website covers units, sizes, costs, parking and container sales on their own pages.",
    stack: ["Local SEO Pages", "FAQ Schema", "Video Introduction"],
    results: [
      { metric: "Local", label: "Search Pages" },
      { metric: "FAQ", label: "Structured Data" },
      { metric: "Video", label: "Introduction" },
    ],
    challenge:
      "People looking for storage search by very specific needs: unit size, monthly cost, 24-hour access, RV parking or business storage.",
    strategy:
      "Answer each of those searches with its own page, and state prices and terms plainly on the homepage.",
    solution:
      "A custom site with a distinctive Western look, a video introduction from the owner, pages for unit sizes, costs, parking, business and oilfield storage, and an FAQ with structured data.",
    outcome:
      "Each common storage question has its own page, with a phone number beside it.",
    businessImpact:
      "Renters can compare sizes and prices and call the owner directly, without hunting for the details.",
    accent: "#92400E",
    image: "portfolio/fortknoxselfstorage.webp",
    liveUrl: "https://www.vernalfortknoxselfstorage.com",
  },
  {
    slug: "gamemender",
    name: "GameMender",
    category: "Consulting",
    summary: "Website for a game balance consultant serving indie developers and small studios.",
    overview:
      "A game balance and progression design consultancy for indie developers and small studios. The website explains the service and backs it with guides, quick answers, comparisons, a glossary and balance analysis of well-known games.",
    stack: ["Content Hub", "FAQ Schema", "Booking Page"],
    results: [
      { metric: "Guides", label: "& Quick Answers" },
      { metric: "Tools", label: "& Calculators" },
      { metric: "Booking", label: "Consultation" },
    ],
    challenge:
      "Game balance consulting is a niche service that many developers only look for once they notice something feels wrong.",
    strategy:
      "Build a library that answers the questions developers actually ask, and connect every answer to a free consultation.",
    solution:
      "A custom site with service pages, guides, quick-answer and comparison pages, a glossary, calculators and a booking page, with structured data for its frequently asked questions.",
    outcome:
      "A site that explains the service to newcomers and gives experienced developers something to use.",
    businessImpact:
      "Developers can find GameMender through the questions they search and book a consultation from any page.",
    accent: "#059669",
    image: "portfolio/gamemender.webp",
    liveUrl: "https://gamemender.com",
  },
  {
    slug: "signature-stone-and-design",
    name: "Signature Stone & Design",
    category: "Stone & Surfaces",
    summary: "Stone surfaces website with a photographed slab catalog, buying guides and an estimate request.",
    overview:
      "A natural stone and premium surfaces supplier in Vernal, Utah, serving Utah, Colorado and Wyoming. The website presents 161 photographed slabs across nine material types, with guides that help buyers choose.",
    stack: ["Product Catalog", "Shortlist Tool", "Buying Guides"],
    results: [
      { metric: "161", label: "Slabs Cataloged" },
      { metric: "9", label: "Material Types" },
      { metric: "3", label: "States Served" },
    ],
    challenge:
      "Choosing a slab is a visual, high-consideration decision, and buyers range from homeowners to builders and designers.",
    strategy:
      "Show every slab, explain the differences between materials in plain language, and let visitors collect favorites before asking for an estimate.",
    solution:
      "A custom site with a product catalog, a shortlist feature, a project gallery, material guides, pages for each type of customer and an estimate request.",
    outcome:
      "161 slabs online across nine material types, with guides that explain the differences.",
    businessImpact:
      "Buyers arrive at the first conversation already knowing which stones they want to see.",
    accent: "#A16207",
    image: "portfolio/signaturestone.webp",
    liveUrl: "https://signaturestoneanddesign.com",
  },
  {
    slug: "italian-genealogist",
    name: "Italian Genealogist",
    category: "Genealogy",
    summary: "Bilingual website for a professional genealogist researching Italian family history.",
    overview:
      "A professional genealogist based in Italy who researches Italian family history in original civil and church records. The website presents each research service on its own page, explains how a project unfolds and is published in English and Italian.",
    stack: ["Bilingual EN/IT", "Service Pages", "Structured Data"],
    results: [
      { metric: "EN/IT", label: "Bilingual" },
      { metric: "Services", label: "Dedicated Pages" },
      { metric: "Procedure", label: "Step by Step" },
    ],
    challenge:
      "People researching Italian ancestors usually write from abroad, and need to trust a researcher they have never met before sharing family details.",
    strategy:
      "Lead with the genealogist's background and method, give each service its own page, and explain the research procedure step by step before asking for an inquiry.",
    solution:
      "A custom-coded bilingual site with pages for each research service, a procedure page, prices, testimonials, an FAQ and resources, with structured data.",
    outcome:
      "A clear route from a first question to a research request, in English or Italian.",
    businessImpact:
      "Prospective clients can understand what is researched, how it works and what it costs before they make contact.",
    accent: "#9A3412",
    image: "portfolio/italiangenealogist.webp",
    liveUrl: "https://italiangenealogist.com",
  },
  {
    slug: "effective-qigong",
    name: "EffectiveQigong.life",
    category: "Wellness",
    summary: "Website for a Qigong and Paida Lajin teacher, with courses, retreats and online practice, in five languages.",
    overview:
      "A Qigong and Paida Lajin teacher based in the Marche, Italy, offering courses, seminars, retreats, weekly groups and online practice. The website introduces the practices, lists activities and events, and is published in five languages.",
    stack: ["5 Languages", "Events Calendar", "Blog"],
    results: [
      { metric: "5", label: "Languages" },
      { metric: "Events", label: "Calendar" },
      { metric: "Blog", label: "& Resources" },
    ],
    challenge:
      "Newcomers often do not know what Qigong is or where to begin, and students join from several countries.",
    strategy:
      "Guide a first-time visitor from discovering the practice to trying it, and make every activity easy to find in the visitor's own language.",
    solution:
      "A custom-coded site with pages explaining Qigong and Paida Lajin, an events calendar, pages for online, weekly, seminar and retreat practice, a blog and resources, in English, Italian, German, French and Croatian.",
    outcome:
      "A step-by-step path from first curiosity to joining a session, in five languages.",
    businessImpact:
      "Visitors can learn what the practice involves, try a short session and find the next event without having to ask first.",
    accent: "#2F5D50",
    image: "portfolio/effectiveqigong.webp",
    liveUrl: "https://effectiveqigong.life/en/",
  },  {
    slug: "pacella-jewels",
    name: "Pacella Jewels",
    category: "Jewelry",
    summary: "Catalogue website for a goldsmith's workshop in Sulmona, Abruzzo, published in 11 languages.",
    tagline: "Goldsmith Catalogue in 11 Languages",
    overview:
      "A goldsmith's workshop in Sulmona, in Italy's Abruzzo region, whose pieces carry the names of Abruzzo's landmarks, festivals and traditions. The website presents the full 62-piece catalogue, with finishes and prices, in Italian and ten other languages.",
    stack: ["11 Languages incl. Arabic", "Product Schema", "Image Provenance Checks"],
    results: [
      { metric: "825", label: "Pages" },
      { metric: "11", label: "Languages" },
      { metric: "62", label: "Pieces" },
    ],
    challenge:
      "The workshop's buyers include visitors and emigrant families abroad who often read neither Italian nor English, and its jewelry had to be shown faithfully, piece by piece, without overstating anything about it.",
    strategy:
      "Write one catalogue in the workshop's own Italian, publish it with the same structure in ten more languages including right-to-left Arabic, and give every piece its own page that search engines can read as a product.",
    solution:
      "A static Astro site on Cloudflare with a page for each piece in every language, hreflang across all 11 languages, Product and Breadcrumb structured data, optimized images, Apple and Google Maps directions, and one-tap WhatsApp for visitors abroad. Every product photograph passes a provenance check before it can be published.",
    outcome:
      "825 pages live in 11 languages, each with its own canonical address and language alternates, and the catalogue's first screen of photographs reduced from 24 MB to 0.7 MB.",
    businessImpact:
      "A buyer anywhere can browse the whole catalogue in their own language and send a message in one tap, without anyone having to translate a word.",
    accent: "#A5824A",
    image: "portfolio/pacellajewels.webp",
    liveUrl: "https://pacellajewels.com",
  },
  {
    slug: "liz-carving",
    name: "Liz Carving",
    category: "Chainsaw Art",
    summary: "Gallery and commission website for a chainsaw carving artist in Vernal, Utah.",
    tagline: "Chainsaw Carving Artist",
    overview:
      "Elizabeth Hatch is a chainsaw carving artist in Vernal, Utah, who carves bears, Highland cows, gnomes, benches and custom pieces. Her website gives each carving its own gallery page and explains commissions, stump carving and her process.",
    stack: ["Astro", "Photo Gallery", "JSON-LD Schema"],
    results: [
      { metric: "69", label: "Pages" },
      { metric: "Gallery", label: "A Page per Carving" },
      { metric: "Live", label: "On Her Own Domain" },
    ],
    challenge:
      "Carvings sell on sight, and buyers want to see finished pieces and understand how a commission works before they get in touch.",
    strategy:
      "Let the photographs lead, give every carving its own page, and explain commissions, stump carving and the carving process in plain steps.",
    solution:
      "A custom-coded Astro site with a gallery organized by subject, a page for each piece, pages for custom carvings, stump carving and the process, an artist page and structured data.",
    outcome:
      "69 pages live on the artist's own domain, most of them individual gallery pieces.",
    businessImpact:
      "Visitors can browse the work, see what a commission involves and contact the artist from any page.",
    accent: "#8A5A2B",
    image: "portfolio/preview/liz-carving.webp",
    liveUrl: "https://lizcarving.com",
  },
  {
    slug: "psykodog",
    name: "PsykoDog",
    category: "Dog Behavior",
    summary: "Bilingual website for a dog behaviorist in Padova, Italy, with a guided questionnaire for owners.",
    tagline: "Dog Behaviorist in Padova, Italy",
    overview:
      "PsykoDog works with aggressive, anxious and fearful dogs in Padova and the Veneto region of Italy. The website, in Italian and English, has a page for each common problem, a blog and a guided questionnaire that helps owners describe their dog.",
    stack: ["Astro", "Cloudflare Workers", "2 Languages"],
    results: [
      { metric: "42", label: "Pages" },
      { metric: "2", label: "Languages" },
      { metric: "Interactive", label: "Guided Questionnaire" },
    ],
    challenge:
      "Owners of a difficult dog are often worried and don't know where to start, and the previous three-page website gave them little to go on.",
    strategy:
      "Start from what owners actually say about their dog, give each problem its own page, and make the first contact easy.",
    solution:
      "A custom-coded Astro site in two languages with problem pages, a blog, structured data and a questionnaire that turns the owner's answers into a ready-to-send message.",
    outcome:
      "42 pages in Italian and English, live on the business's own domain.",
    businessImpact:
      "Owners can read about their dog's problem in plain language and send a clear description of it, or call, from any page.",
    accent: "#15466E",
    image: "portfolio/psykodog.webp",
    liveUrl: "https://www.canibuoni.com",
  },
  {
    slug: "natural-puppy-care",
    name: "Natural Puppy Care",
    category: "Puppy Care",
    summary: "Educational website for new puppy owners, with care guides, articles and interactive planners.",
    tagline: "Puppy Care Guides & Tools",
    overview:
      "Natural Puppy Care is an educational website for people raising a puppy. It covers feeding, grooming, training, sleep, safety and health in 12 guides and 30 articles, alongside interactive tools such as a feeding planner and a training tracker.",
    stack: ["Astro", "Cloudflare Pages", "Interactive Tools"],
    results: [
      { metric: "57", label: "Pages" },
      { metric: "30", label: "Articles" },
      { metric: "8", label: "Interactive Tools" },
    ],
    challenge:
      "New puppy owners have a lot of questions at once, and general advice online is hard to sort through or put into practice.",
    strategy:
      "Organize everything around 12 care topics, link each guide to its related articles, and turn advice into tools people can use at home.",
    solution:
      "A custom-coded Astro site with topic guides, articles, a puppy care quiz, planners and checklists that save in the visitor's own browser, site search and structured data.",
    outcome:
      "57 pages live on the site's own domain, with 42 veterinary references cited across the content.",
    businessImpact:
      "Visitors can find an answer by topic or search, then plan meals, routines and training without creating an account.",
    accent: "#667B66",
    image: "portfolio/natural-puppy-care.webp",
    liveUrl: "https://naturalpuppycare.com",
  },
  {
    slug: "living-1908",
    name: "1908 Living",
    category: "History & Education",
    summary: "Interactive history of everyday American life in 1908, with a virtual kitchen, timeline, price calculator and quiz.",
    tagline: "Interactive History Website",
    overview:
      "1908 Living is an interactive history website about how ordinary American households cooked, worked and shopped in 1908. Visitors can explore a kitchen object by object, follow a timeline, compare then and now, and work out what things cost.",
    stack: ["Astro", "Preact", "Cloudflare Workers"],
    results: [
      { metric: "31", label: "Pages" },
      { metric: "10+", label: "Interactive Tools" },
      { metric: "38", label: "Illustrations" },
    ],
    challenge:
      "Household history is often a long page of dates and facts, and it is hard to tell what is documented from what has been reconstructed.",
    strategy:
      "Turn the subject into things to do, cite sources, and label reconstructed examples and the year of each price.",
    solution:
      "A custom-coded Astro site with a virtual kitchen, icebox and range explorers, a timeline, a price calculator, a quiz, a glossary and a sources page, hosted on Cloudflare.",
    outcome:
      "31 pages live, with more than ten interactive tools and illustrations clearly marked as AI-generated.",
    businessImpact:
      "Visitors learn by exploring, and can check where the facts come from.",
    accent: "#8A6A2F",
    image: "portfolio/living-1908.webp",
    liveUrl: "https://1908living.roccordeluca.workers.dev",
  },
  {
    // Cozelos Data's own website. `image` is the owner-supplied illustration;
    // there is no screenshot of this site in src/assets.
    slug: "cozelos-data",
    name: "Cozelos Data",
    category: "Web Development",
    summary: "Our own website: custom-coded, published in three languages and hosted on Cloudflare.",
    tagline: "Our Own Website",
    overview:
      "Cozelos Data's own website is built the way we build for clients: custom-coded in Astro, published in English, Italian and Spanish, and hosted on Cloudflare. It presents our services, pricing, approach and this portfolio.",
    stack: ["Astro", "Cloudflare Pages", "3 Languages"],
    results: [
      { metric: "52", label: "Pages" },
      { metric: "3", label: "Languages" },
      { metric: "Astro", label: "Custom Code" },
    ],
    challenge:
      "A web development company is judged by its own website first, and ours has to explain services, pricing and a separate SEO platform without confusing them.",
    strategy:
      "Use the same build we recommend to clients, keep prices and facts in one place so every page and language agrees, and say plainly what each price includes.",
    solution:
      "A static Astro site on Cloudflare Pages with shared content files for three languages, structured data, a sitemap, an llms.txt file and automated checks that keep the translations in step.",
    outcome:
      "52 pages across three languages, built from one set of content files.",
    businessImpact:
      "Visitors can see how we work, what it costs and what we have built, in their own language, before they contact us.",
    accent: "#1D4ED8",
    image: "portfolio/preview/cozelos-data.webp",
    liveUrl: "https://cozelosdata.com",
  },
];

/**
 * Portfolio filter groups (the /portfolio/ collection). Structure only: the
 * display labels live in portfolio.json (`collection.groups`). Every project
 * slug must appear in `projectGroups`; PortfolioPage.astro throws on a missing
 * one, so a new project can never be silently left out of the filters.
 */
export const portfolioGroups = ["hospitality", "professional", "local", "creative"] as const;
export type PortfolioGroup = (typeof portfolioGroups)[number];

export const projectGroups: Record<string, PortfolioGroup> = {
  "best-western-vernal-inn": "hospitality",
  "adventure-tours-vernal": "hospitality",
  "parkingway-it": "hospitality",
  "parcheggio-a-fiumicino": "hospitality",
  "forebear-find": "professional",
  "italian-genealogist": "professional",
  "vernal-medicare": "professional",
  "alta-medicare": "professional",
  "gamemender": "professional",
  "wernex-pest-control": "local",
  "high-class-limousine": "local",
  "ek3-customs": "local",
  "fort-knox-self-storage": "local",
  "signature-stone-and-design": "local",
  "effective-qigong": "creative",
  "pacella-jewels": "creative",
  "liz-carving": "creative",
  "psykodog": "local",
  "natural-puppy-care": "creative",
  "living-1908": "creative",
  "cozelos-data": "professional",
};

/** The three projects shown large at the top of /portfolio/, in display order. */
export const portfolioFeatured = ["vernal-medicare", "liz-carving", "wernex-pest-control"];

/**
 * Preview artwork for the /portfolio/ hero, featured cards and collection
 * cards (owner-supplied, 2026-12-22), as paths under src/assets. These are
 * illustrations, not screenshots: each case study still shows the project's
 * real screenshot (`image`). A project without an entry uses `image` everywhere.
 */
export const projectPreviews: Record<string, string> = {
  "vernal-medicare": "portfolio/preview/vernal-medicare.webp",
  "wernex-pest-control": "portfolio/preview/wernex-pest-control.webp",
  "best-western-vernal-inn": "portfolio/preview/best-western.webp",
  "forebear-find": "portfolio/preview/forebear-find.webp",
  "adventure-tours-vernal": "portfolio/preview/adventure-tours.webp",
  "high-class-limousine": "portfolio/preview/highclass-limousine.webp",
  "parkingway-it": "portfolio/preview/parkingway.webp",
  "liz-carving": "portfolio/preview/liz-carving.webp",
  "cozelos-data": "portfolio/preview/cozelos-data.webp",
};



export type Testimonial = {
  quote: string;
  author: string;
  role: string;
};

export const testimonials: Testimonial[] = [
  {
    quote:
      "Our old site took eight seconds to load and ranked nowhere. The new build loads instantly and we're finally getting calls from people who found us on Google.",
    author: "Tour Operator",
    role: "Adventure Tours, Vernal UT",
  },
  {
    quote:
      "They didn't just hand us a website — they built a system. Booking, SEO, and the brand all work together. It looks like a company ten times our size.",
    author: "Hospitality Owner",
    role: "Vernal, UT",
  },
  {
    quote:
      "Honest pricing, clear milestones, and they actually answer the phone. We own everything, which mattered to us. Best agency decision we've made.",
    author: "Healthcare Practice",
    role: "Uintah Basin, UT",
  },
  {
    quote:
      "The bilingual genealogy site they built ranks in two languages and reads beautifully. Clients constantly tell us how professional it feels.",
    author: "Research Director",
    role: "Forebear Find",
  },
];

/* ---------------------------------------------------------------- FAQ ---
 * FAQ identity is frozen here and is never derived from prose.
 *
 * Every question carries a stable `id`; every category carries a stable `id`.
 * Nothing downstream may key off array position or English wording:
 *
 *   /faq/ anchors and <details name> groups  ->  FaqCategory.id
 *   homepage teaser selection                ->  homepageFaqIds
 *
 * Step 21 moved the English category label and question/answer prose that
 * used to live here out to src/i18n/content/en/faq.json (mirrored for
 * translation at src/i18n/content/it/faq.json), keyed by the same `id` —
 * exactly the move this comment block already anticipated. `id` and
 * `categoryId` are the only fields identity requires, so they are the only
 * fields that remain here; FaqPage.astro (src/components/content/) and the
 * homepage teaser (src/components/FAQ.astro) both join that content back onto
 * this array's `id`/`categoryId`/order at render time. Reordering `faqs`,
 * retranslating a label, or adding an Italian FAQ must not change an anchor,
 * an accordion group, or the homepage selection.
 */

/** A FAQ category: permanent identity only. Display label lives in faq.json. */
export type FaqCategory = {
  /** Permanent identifier. Drives /faq/ anchors and <details name> groups. */
  id: string;
};

/** Display order for the grouped /faq/ page. Order is presentation, not identity. */
export const faqCategories: FaqCategory[] = [
  { id: "pricing" },
  { id: "timeline" },
  { id: "ownership" },
  { id: "seo" },
  { id: "hosting" },
  { id: "maintenance" },
  { id: "ai" },
  { id: "video" },
  { id: "marketing" },
  { id: "support" },
  { id: "general" },
];

export type Faq = {
  /** Permanent identifier. Referenced by id, never by array position. */
  id: string;
  /** A FaqCategory.id — never the English label. */
  categoryId: string;
};

// Question/answer prose lives in src/i18n/content/<locale>/faq.json, keyed by
// `id` below. Answers there are written for Google featured snippets and AI
// Overviews: the first sentence is a direct, self-contained answer, followed
// by 1–2 supporting lines. The `categoryId` field groups them on /faq/.
export const faqs: Faq[] = [
  { id: "website-cost", categoryId: "pricing" },
  { id: "build-duration", categoryId: "timeline" },
  { id: "website-ownership", categoryId: "ownership" },
  { id: "google-ranking", categoryId: "seo" },
  { id: "hidden-fees", categoryId: "pricing" },

  // — Pricing —
  { id: "custom-vs-template-cost", categoryId: "pricing" },

  // — Timeline —
  { id: "project-start-lead-time", categoryId: "timeline" },

  // — Ownership —
  { id: "switching-providers", categoryId: "ownership" },

  // — SEO —
  { id: "seo-timeframe", categoryId: "seo" },
  { id: "local-seo", categoryId: "seo" },
  // Cozelos.com is a separate product: $25/month SEO subscription, not hosting.
  { id: "cozelos-platform", categoryId: "seo" },

  // — Hosting —
  { id: "hosting-provided", categoryId: "hosting" },
  { id: "website-security", categoryId: "hosting" },

  // — Maintenance —
  { id: "maintenance-plan-needed", categoryId: "maintenance" },
  { id: "maintenance-inclusions", categoryId: "maintenance" },

  // — AI —
  { id: "ai-integration", categoryId: "ai" },
  { id: "ai-search-optimization", categoryId: "ai" },

  // — Video —
  { id: "video-production-offered", categoryId: "video" },
  { id: "video-business-value", categoryId: "video" },

  // — Marketing —
  { id: "paid-ads-management", categoryId: "marketing" },
  { id: "marketing-measurement", categoryId: "marketing" },
  { id: "seo-vs-paid-ads", categoryId: "marketing" },

  // — Support —
  { id: "human-support", categoryId: "support" },
  { id: "post-launch-support", categoryId: "support" },

  // — General —
  { id: "government-contracting", categoryId: "general" },
  { id: "service-area", categoryId: "general" },
];

/**
 * The homepage FAQ teaser, selected explicitly.
 *
 * This used to be `faqs.slice(0, 5)`, which made the homepage selection an
 * accident of array order: reordering the master list silently changed the
 * homepage. The five below are a deliberate cross-section — cost, timeline,
 * ownership, SEO, and hidden fees — and stay put until someone changes this
 * list on purpose. Order here is the render order.
 */
export const homepageFaqIds = [
  "website-cost",
  "build-duration",
  "website-ownership",
  "google-ranking",
  "hidden-fees",
] as const;

/**
 * Identity integrity. These invariants are what the rest of the FAQ
 * architecture is allowed to assume, so they fail the build rather than
 * degrade quietly once localized FAQ content exists.
 */
{
  const catIds = faqCategories.map((c) => c.id);
  const faqIds = faqs.map((f) => f.id);
  const dupes = (xs: string[]) => xs.filter((x, i) => xs.indexOf(x) !== i);
  const unknownCat = faqs.filter((f) => !catIds.includes(f.categoryId)).map((f) => f.id);
  const unknownHome = homepageFaqIds.filter((id) => !faqIds.includes(id));
  const problems = [
    dupes(catIds).length ? `duplicate category id(s): ${dupes(catIds).join(", ")}` : "",
    dupes(faqIds).length ? `duplicate faq id(s): ${dupes(faqIds).join(", ")}` : "",
    unknownCat.length ? `unknown categoryId on faq(s): ${unknownCat.join(", ")}` : "",
    unknownHome.length ? `homepageFaqIds with no matching faq: ${unknownHome.join(", ")}` : "",
  ].filter(Boolean);
  if (problems.length) throw new Error(`FAQ identity: ${problems.join("; ")}`);
}

/* Historical note — not documentation for the export below.
 * The company story timeline used to live here. It was single-consumer prose
 * (Timeline.astro -> /company/ only), so it moved into the page content at
 * src/i18n/content/<locale>/company.json where it can be translated. The
 * `values` list that sat below it had no consumers at all and was removed.
 */

export const naicsTable = [
  { code: "513210", desc: "Software Publishers", primary: false },
  { code: "541511", desc: "Custom Computer Programming Services", primary: true },
  { code: "541512", desc: "Computer Systems Design Services", primary: false },
  { code: "541513", desc: "Computer Facilities Management Services", primary: false },
];
