# Cozelos Data — SEO & AI Search audit and plan (Master Guide v3.0)

Date: 2026-12-09. Framework: *The Complete SEO & AI Search Authority Master Guide, 2027 Edition v3.0*.
Scope: cozelosdata.com only. Status: implemented locally, **not committed, pushed or deployed**.

Evidence labels used below: **MEASURED** (checked in this audit), **OWNER** (stated by the owner),
**HYPOTHESIS** (no search data available; needs validation in Search Console).

No Search Console, Bing Webmaster Tools, GA4 or Google Business Profile data was available to this
audit. Nothing below quotes a search volume, ranking or traffic figure, because none could be sourced.

---

## 1. Business model (OWNER)

| Offering | Model |
|---|---|
| Custom website development (Cozelos Data) | Project-based pricing |
| Website hosting | Customer's own provider, or a Cozelos Data monthly plan |
| Cozelos.com SEO machine | Separate product, $25/month subscription. Not hosting |
| Affiliate integration, extra development | Scoped and quoted separately |

Cozelos.com is open to websites built or hosted by anyone, subject to the platform's integration
requirements. **MEASURED:** `cozelos.com` still has no DNS address record (checked 2026-12-08 and
2026-12-09), so the application could not be inspected. The site therefore describes only the
purpose the owner stated and lists no features. Outbound links stay gated behind
`site.platform.live` in `src/data/site.ts`.

## 2. Baseline technical audit (MEASURED, built site, 49 pages before / 52 after)

| Check | Result |
|---|---|
| Broken internal links, anchors | None |
| Canonical tags | Present and self-referencing on every page |
| Hreflang (en / it / es / x-default) | Complete and reciprocal |
| H1 | Exactly one per page |
| Duplicate titles / descriptions | None |
| Orphan pages | None |
| Accidental noindex | None. `noindex` is deliberate on payment, privacy and terms |
| Sitemap | Every indexable page present |
| JSON-LD | Valid on every page |
| robots.txt (local and live) | `Allow: /` plus sitemap. Nothing blocked |
| Live redirects | http→https 301, www→apex 301, missing trailing slash 308 |
| Live crawler access | Googlebot, Bingbot, OAI-SearchBot, GPTBot, PerplexityBot, Claude-SearchBot, ClaudeBot all received HTTP 200 (user-agent test only; it does not prove verified-bot handling in Cloudflare) |
| Rendering | Static HTML; content does not depend on JavaScript |
| Length warnings | 12 on older it/es pages (descriptions over 170 characters, two portfolio titles) |

Severity summary: **Critical 0 · High 0 · Medium 2 · Low 3 · Advisory 4** (see section 4).

## 3. Page inventory and classification (English; it and es mirror it)

| URL | Type | Intent | Action |
|---|---|---|---|
| `/` | Money | Brand, transactional | KEEP (rebuilt 2026-12-08) |
| `/website-development/` | Money | Transactional | KEEP |
| `/cozelos-seo-subscription/` | Money | Subscription, brand | **CREATED** 2026-12-09 |
| `/search-ai-visibility/` | Money | Commercial investigation | IMPROVE (links to the subscription page) |
| `/website-monetization/` | Money | Commercial investigation | KEEP |
| `/services/` | Money (hub) | Commercial investigation | IMPROVE (ranking promise removed) |
| `/pricing/` | Money | Commercial investigation | IMPROVE (ranking promise removed, link fixed) |
| `/contact/` | Money | Transactional | KEEP. Form still disabled (no Turnstile key) |
| `/portfolio/` | Traffic / proof | Commercial investigation | IMPROVE (unsupported figures removed) |
| `/why-cozelos-data/` | Traffic | Commercial investigation | IMPROVE (ranking promise removed) |
| `/our-approach/` | Traffic | Informational | KEEP |
| `/faq/` | Traffic | Informational | IMPROVE (two ranking promises removed) |
| `/company/` | Entity | Brand | KEEP |
| `/ellen-cozelos/` | Entity | Brand | IMPROVE (ProfilePage schema) |
| `/payment/`, `/privacy/`, `/terms/` | Utility | — | KEEP (noindex) |

No page was consolidated, redirected or deleted. No URL changed.

## 4. Findings

**Medium**
1. Unsupported figures on `/portfolio/`: four animated counters (40+ sites, 1M+ views, 200+ leads,
   100% retention) and a before/after slider reading "8.2s · Page 7" against "Sub-second · #1 ranked".
   None traced to a record. → Counters removed; slider relabelled as an illustrative comparison.
2. Ranking promises in live copy ("ranks better", "ranks higher every quarter", "lifts rankings",
   "#1 Rankings", "Local #1"). → Reworded in en / it / es.

**Low**
3. The full business schema node (address, hours, geo, identifiers) was emitted on all 49 pages.
   → Now on home, company and contact only; other pages carry a compact node with the same `@id`.
4. No dedicated page for the Cozelos.com subscription. → Created.
5. No tracking of call / email / text clicks. → `contact_click` GA4 event added.

**Advisory (owner decisions, not changed)**
6. Speed claims ("sub-second", "under a second", "<1s", "<2s") appear on about ten pages and have
   not been measured. Measure with PageSpeed Insights / CrUX, then keep, correct or remove.
7. `/portfolio/` says "35+ Utah businesses". The count is unverified, and two listed projects are
   not in Utah.
8. Portfolio page counts and "CMS compliant" claims on older case studies are the owner's and were
   not checked. Client permission for each portfolio entry is assumed, not confirmed.
9. `llms.txt` is kept as optional documentation. The guide confirms Google ignores it.

## 5. Topic and page map (HYPOTHESIS until validated in Search Console)

| Topic | Intent | Page | Type | Priority |
|---|---|---|---|---|
| Custom website development; custom-coded vs template | Transactional | `/website-development/` | Money | 1 |
| Cozelos.com; affordable monthly SEO; ongoing website optimization | Subscription | `/cozelos-seo-subscription/` | Money | 1 |
| SEO, AI search visibility, voice search | Commercial | `/search-ai-visibility/` | Money | 2 |
| Web design / SEO in Vernal, Utah | Local transactional | `/`, `/services/` | Money | 2 |
| Website cost, hosting vs development vs SEO | Commercial | `/pricing/` | Money | 2 |
| Affiliate integration, website monetization | Commercial | `/website-monetization/` | Money | 3 |
| Cozelos Data, Ellen Cozelos | Brand / entity | `/company/`, `/ellen-cozelos/` | Entity | 3 |
| Do I own my website; who hosts it | Informational | Section on `/website-development/`, `/faq/` | Traffic | 3 |

**Clusters.** Pillars exist for A (development), C/D (search and AI visibility), E (Cozelos.com)
and F (monetization). There are no supporting traffic pages yet. That is deliberate: the guide's
Variables Method needs first-hand material, and none has been supplied. Do not publish generic
articles to fill clusters.

**First supporting pages worth writing, once the owner supplies the variables:**

| Candidate | Why it is not commodity content | What is needed from the owner |
|---|---|---|
| A real project write-up (e.g. Parcheggio a Fiumicino: 11 languages, instant quote) | Real decisions and trade-offs | Client permission, the actual requirements, measured results if any |
| "Custom-coded vs website builder: what we see when we rebuild a site" | Patterns from real rebuilds | Two or three concrete before states, with permission |
| "What happens in the first three months of a Cozelos.com subscription" | Only the vendor can write it | A working product and a real account |
| "Hosting, ownership and moving your website" | Real handover experience | The actual handover process and one example |

## 6. AI search framework status (guide Part 13)

| Stage | Status |
|---|---|
| 1 Crawlability | Good. No crawler blocked (MEASURED, user-agent test) |
| 2 Indexability | Good locally. Index status unknown without Search Console |
| 3 Relevance | Each money page answers one intent with an answer-first introduction |
| 4 Quality | Unsupported claims reduced; speed claims still unmeasured |
| 5 Originality | **Weakest stage.** No first-hand project content beyond the portfolio cards |
| 6 Entity and context | Good: Organization, Person (ProfilePage), consistent NAP on site. External profiles not checked |
| 7 Supporting evidence | Unknown. Reviews, links and listings not audited (no access) |
| 8–9 Retrieval, citation | Outcomes. Measure with `ai-visibility-panel.md` and the Search Console Generative AI report |

## 7. Roadmap

Effort: S under 1 hour, M half a day, L more than a day.

**Next 30 days**

| Task | Effort | Depends on | Acceptance |
|---|---|---|---|
| Review and deploy the local changes | S | Owner approval | Live site matches the build |
| Enable the inquiry form (Cloudflare Turnstile key) | S | Owner's Cloudflare account | A test inquiry arrives by email |
| Verify Search Console and Bing Webmaster Tools; submit sitemap | S | Owner accounts | Sitemap accepted; no indexing errors |
| Record the first AI visibility panel | S | — | One dated row per query |
| Measure Core Web Vitals on five key pages | S | PageSpeed Insights | Speed claims kept, corrected or removed |
| Confirm Cozelos.com status and real features | M | Product access | Subscription page updated; `platform.live` flipped when reachable |
| Confirm Google Business Profile, Bing Places, Apple Business Connect | M | Owner accounts | NAP identical to the site |

**Days 31–60**

| Task | Effort | Depends on |
|---|---|---|
| First real project write-up (Variables Method) | L | Client permission and facts |
| Position 4–15 audit in Search Console; first title/description decisions | M | 28 days of data |
| Fix the 12 over-length it/es descriptions | S | — |
| Confirm portfolio permissions; correct "35+ Utah businesses" | S | Owner |

**Days 61–90**

| Task | Effort | Depends on |
|---|---|---|
| Second and third supporting pages, by demand shown in Search Console | L | Data and owner input |
| Authority: chamber, association and partner listings where Cozelos Data genuinely belongs | M | Owner outreach |
| 60/90-day review of everything in `change-log.md` | S | Time |
| Generative AI report baseline | S | Search Console |

No performance projection is given for any task.
