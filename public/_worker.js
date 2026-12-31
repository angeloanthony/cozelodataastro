/**
 * Cozelos Data — server-side project-inquiry endpoint.  POST /api/contact
 * ---------------------------------------------------------------------------
 * WHY THIS FILE LIVES IN public/
 *
 * The site is a STATIC Astro build (astro.config.mjs: output "static") deployed
 * to Cloudflare Pages — verified at build time by the live origin: the apex
 * cozelosdata.com is served by the Pages project `cozelodataastro`
 * (cozelodataastro.pages.dev returns the identical build). A static site cannot
 * process a form submission itself, so the one piece of server code the
 * lead-capture path needs is this Pages "advanced mode" Worker.
 *
 * Pages reads `_worker.js` and `_routes.json` from the ROOT OF THE PUBLISHED
 * OUTPUT DIRECTORY (dist/). Astro copies public/ into dist/ verbatim, so
 * putting the two files here is what puts them where Pages looks — and it works
 * for every deployment method (Git integration, `wrangler pages deploy dist`,
 * or a dashboard upload of dist/). A root-level `functions/` directory would
 * only work for some of those, which is why it was not used.
 *
 * BLAST RADIUS: `_routes.json` (public/_routes.json) restricts this Worker to
 * `/api/*`. Every other request — every page, every asset — is served straight
 * from the Pages asset store and never enters this file. The `env.ASSETS.fetch`
 * fallback below exists purely as a safety net in case that routing file is
 * ever lost: the site keeps working instead of going dark.
 *
 * SECRETS: nothing sensitive is in this file. Everything comes from the Pages
 * project's environment (Settings > Variables and Secrets). See CONFIG below.
 *
 * NO DEPENDENCIES, NO BUILD STEP: plain ES-module JavaScript so it ships as-is.
 */

/* ------------------------------------------------------------------ config */

/**
 * Required Pages environment variables (Settings > Variables and Secrets):
 *
 *   TURNSTILE_SECRET_KEY   secret  — Turnstile widget secret (server-side only)
 *   CF_ACCOUNT_ID          plain   — Cloudflare account id (Email Sending API)
 *   CF_EMAIL_API_TOKEN     secret  — API token with the email-sending permission
 *   CONTACT_FROM_EMAIL     plain   — sender, on a domain onboarded to Email Sending
 *   CONTACT_TO_EMAIL       plain   — where inquiries are delivered
 *
 * Optional:
 *   TURNSTILE_HOSTNAMES    plain   — comma-separated allowlist of hostnames the
 *                                    Turnstile widget may be solved on. When
 *                                    unset it defaults to the hostname this
 *                                    request arrived on, which is already
 *                                    pinned to our own origin by the Origin
 *                                    check below. Set it to override.
 *   CONTACT_FROM_NAME      plain   — display name on the notification email.
 *
 * On-page invoice payments (/api/checkout). Until both are set, the payment
 * page keeps showing the plain Stripe Payment Link button:
 *   STRIPE_SECRET_KEY      secret  — restricted key (rk_...) with write access to
 *                                    Checkout Sessions only, or a secret key
 *   STRIPE_PUBLISHABLE_KEY plain   — pk_... from the same account and mode
 */

/** The endpoint this Worker owns. Everything else falls through to assets. */
const ENDPOINT = "/api/contact";
const CHECKOUT_ENDPOINT = "/api/checkout";

/** Must match `data-action` on the Turnstile widget in the form component. */
const TURNSTILE_ACTION = "contact-inquiry";

/**
 * Project types the form may submit.  Slug -> English label.
 *
 * The slugs mirror `services` in src/data/site.ts and the localized labels the
 * visitor actually sees come from src/i18n/content/<locale>/shared.json, joined
 * on the same slug. This map exists for two reasons the client cannot serve:
 * it is the server-side ALLOWLIST (an arbitrary project type is rejected), and
 * it renders the notification email in English no matter which locale
 * submitted, so the inbox reads consistently.
 *
 * A Worker in public/ cannot import from src/, so this is a deliberate,
 * documented duplicate of six identifiers. Adding a seventh service means
 * adding it here too.
 */
const PROJECT_TYPES = {
  "website-design": "Website Design & Development",
  "video-production": "Video Production",
  "online-marketing": "Online Marketing",
  seo: "SEO Optimization",
  "business-automation": "Business Automation",
  "ongoing-support": "Ongoing Support & Maintenance",
  other: "Other / not sure yet",
};

/**
 * Optional "interested in" checkboxes.  Slug -> English label.
 *
 * Mirrors the `interests` list in src/components/ProjectInquiryForm.astro. Same
 * two jobs as PROJECT_TYPES: server-side allowlist (anything else is silently
 * dropped — the field is optional, so an unknown value is not an error) and
 * English labels for the notification email.
 */
const INTERESTS = {
  "new-website": "A new website",
  redesign: "A redesign of the current website",
  "managed-hosting": "Website hosting",
  "seo-ai-visibility": "SEO, AI visibility or Cozelos.com",
  "affiliate-monetization": "Affiliate monetization",
};

/** Locale -> (hreflang, contact page path). Mirrors src/data/i18n.ts LOCALES. */
const LOCALES = {
  en: { tag: "en-US", path: "/contact/" },
  it: { tag: "it-IT", path: "/it/contact/" },
  es: { tag: "es-US", path: "/es/contact/" },
};

/** Field length ceilings, enforced server-side regardless of the client. */
const MAX = { name: 100, email: 254, phone: 40, message: 4000, token: 2048, business: 120, website: 200 };
const MIN = { name: 2, message: 10 };

/** Hard cap on the request body. A legitimate inquiry is a few KB at most. */
const MAX_BODY_BYTES = 16 * 1024;

/** Best-effort per-IP throttle: this many submissions per window. */
const RATE_LIMIT = { max: 5, windowMs: 10 * 60 * 1000 };

/* ------------------------------------------------------------------ router */

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === ENDPOINT) return handleInquiry(request, env, url);
    if (url.pathname === CHECKOUT_ENDPOINT) return handleCheckout(request, env, url);

    // Any other /api/* path is ours by _routes.json but unimplemented.
    if (url.pathname.startsWith("/api/")) {
      return jsonResponse(404, { ok: false, error: "not_found" });
    }

    // Safety net only — _routes.json normally prevents us ever getting here.
    return env.ASSETS.fetch(request);
  },
};

/* --------------------------------------------------------------- handler */

async function handleInquiry(request, env, url) {
  // --- method -------------------------------------------------------------
  if (request.method !== "POST") {
    return jsonResponse(405, { ok: false, error: "method_not_allowed" }, { Allow: "POST" });
  }

  // --- same-origin only ---------------------------------------------------
  // fetch() always sends Origin on a POST, so a missing or foreign Origin is
  // not our form. This is the cheapest possible CSRF / off-site-abuse guard
  // and it needs no configuration.
  const origin = request.headers.get("Origin");
  if (origin !== url.origin) {
    return jsonResponse(403, { ok: false, error: "forbidden" });
  }

  // --- content type -------------------------------------------------------
  const contentType = request.headers.get("Content-Type") || "";
  if (!contentType.toLowerCase().startsWith("application/json")) {
    return jsonResponse(415, { ok: false, error: "unsupported_media_type" });
  }

  // --- request size -------------------------------------------------------
  const declared = Number(request.headers.get("Content-Length") || "0");
  if (declared > MAX_BODY_BYTES) {
    return jsonResponse(413, { ok: false, error: "too_large" });
  }

  // --- rate limit ---------------------------------------------------------
  const clientIp = request.headers.get("CF-Connecting-IP") || "";
  if (isRateLimited(clientIp)) {
    return jsonResponse(429, { ok: false, error: "rate_limited" });
  }

  // --- body ---------------------------------------------------------------
  let raw;
  try {
    raw = await request.text();
  } catch {
    return jsonResponse(400, { ok: false, error: "validation" });
  }
  if (byteLength(raw) > MAX_BODY_BYTES) {
    return jsonResponse(413, { ok: false, error: "too_large" });
  }

  let body;
  try {
    body = JSON.parse(raw);
  } catch {
    return jsonResponse(400, { ok: false, error: "validation" });
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return jsonResponse(400, { ok: false, error: "validation" });
  }

  // --- honeypot -----------------------------------------------------------
  // A field no human ever sees. Anything in it is a bot, and a bot is told the
  // submission succeeded so it has no signal to adapt against. Nothing is sent.
  if (str(body.company_website).length > 0) {
    return jsonResponse(200, { ok: true });
  }

  // --- field validation ---------------------------------------------------
  const fields = {};
  const invalid = [];

  const name = str(body.name);
  if (name.length < MIN.name || name.length > MAX.name) invalid.push("name");
  else fields.name = name;

  const email = str(body.email);
  if (!isEmail(email)) invalid.push("email");
  else fields.email = email;

  // Phone is optional on purpose: the visitors this form exists for are the
  // ones who did not want to pick up the phone. Requiring it would cost
  // submissions. It is still validated when present.
  const phone = str(body.phone);
  if (phone && (phone.length > MAX.phone || !/^[0-9+()\-.\s]+$/.test(phone))) invalid.push("phone");
  else if (phone) fields.phone = phone;

  const projectType = str(body.projectType);
  if (!Object.prototype.hasOwnProperty.call(PROJECT_TYPES, projectType)) invalid.push("projectType");
  else fields.projectType = projectType;

  const message = str(body.message);
  if (message.length < MIN.message || message.length > MAX.message) invalid.push("message");
  else fields.message = message;

  // Optional context fields. Never required and never a validation error:
  // over-long values are truncated, unknown interests are dropped.
  const business = str(body.business).slice(0, MAX.business);
  if (business) fields.business = business;
  const website = str(body.website).slice(0, MAX.website);
  if (website) fields.website = website;
  const interests = Array.isArray(body.interests)
    ? [...new Set(body.interests.map(str))].filter((i) =>
        Object.prototype.hasOwnProperty.call(INTERESTS, i),
      )
    : [];
  if (interests.length) fields.interests = interests;

  const locale = Object.prototype.hasOwnProperty.call(LOCALES, str(body.locale))
    ? str(body.locale)
    : "en";

  if (invalid.length) {
    return jsonResponse(400, { ok: false, error: "validation", fields: invalid });
  }

  // --- spam protection ----------------------------------------------------
  const token = str(body.turnstileToken);
  if (!token || token.length > MAX.token) {
    return jsonResponse(403, { ok: false, error: "spam" });
  }
  const verified = await verifyTurnstile(token, clientIp, url.hostname, env);
  if (!verified) {
    return jsonResponse(403, { ok: false, error: "spam" });
  }

  // --- delivery -----------------------------------------------------------
  const sent = await sendNotification(fields, locale, env);
  if (!sent) {
    // Deliberately opaque: the visitor gets a friendly retry message and a
    // phone/email fallback. Provider errors never leave the Worker.
    return jsonResponse(502, { ok: false, error: "server" });
  }

  noteSubmission(clientIp);
  return jsonResponse(200, { ok: true });
}

/* ------------------------------------------------------ invoice payments */

/** Pinned so a change of the Stripe account's default version changes nothing here. */
const STRIPE_VERSION = "2026-12-16.endive";

/** Cents. The ceiling is a typing-mistake guard, not a business rule. */
const PAY_LIMIT = { min: 100, max: 2_500_000 };

const PAY_PATHS = { en: "/payment/", it: "/it/payment/", es: "/es/payment/" };
const PAY_LABELS = { en: "Payment", it: "Pagamento", es: "Pago" };

/** Business name or invoice number: any script, no control characters or tags. */
function isPayReference(v) {
  return v.length <= 60 && /[\p{L}\p{N}]/u.test(v) && !/[\p{C}<>]/u.test(v);
}

/** Both keys, only when present, well-formed and in the same mode. */
function stripeKeys(env) {
  const secret = str(env.STRIPE_SECRET_KEY);
  const publishable = str(env.STRIPE_PUBLISHABLE_KEY);
  const s = secret.match(/^(?:sk|rk)_(live|test)_/);
  const p = publishable.match(/^pk_(live|test)_/);
  return s && p && s[1] === p[1] ? { secret, publishable } : null;
}

async function stripeRequest(secret, path, params) {
  try {
    const res = await fetch(`https://api.stripe.com/v1/${path}`, {
      method: params ? "POST" : "GET",
      headers: {
        Authorization: `Bearer ${secret}`,
        "Stripe-Version": STRIPE_VERSION,
        ...(params ? { "Content-Type": "application/x-www-form-urlencoded" } : {}),
      },
      body: params,
      signal: AbortSignal.timeout(15_000),
    });
    const data = await res.json();
    if (res.ok) return data;
    // Codes only: Stripe's messages can quote what the visitor typed.
    console.error("stripe error:", JSON.stringify({ status: res.status, type: data?.error?.type ?? null, code: data?.error?.code ?? null }));
  } catch (err) {
    console.error("stripe request threw:", err instanceof Error ? err.name : "unknown");
  }
  return null;
}

/**
 * GET                  -> { ready }: is on-page payment configured?
 * GET ?session_id=cs_  -> the result of a finished checkout
 * POST { reference, amount (cents), locale } -> a new embedded Checkout Session
 */
async function handleCheckout(request, env, url) {
  const keys = stripeKeys(env);
  const reply = (status, payload, extra) => jsonResponse(status, payload, { "Cache-Control": "no-store", ...extra });

  if (request.method === "GET") {
    const id = url.searchParams.get("session_id");
    if (id === null) return reply(200, { ok: true, ready: !!keys });
    if (!keys) return reply(503, { ok: false, error: "not_configured" });
    if (!/^cs_(live|test)_[A-Za-z0-9]{10,200}$/.test(id)) return reply(400, { ok: false, error: "validation" });
    const session = await stripeRequest(keys.secret, `checkout/sessions/${id}`);
    // Only payments made on this page; never the payer's name or email.
    if (!session || session.metadata?.source !== "website-payment-page") {
      return reply(404, { ok: false, error: "not_found" });
    }
    return reply(200, {
      ok: true,
      status: session.status,
      paymentStatus: session.payment_status,
      amount: session.amount_total,
      reference: session.metadata.reference,
    });
  }

  if (request.method !== "POST") {
    return reply(405, { ok: false, error: "method_not_allowed" }, { Allow: "GET, POST" });
  }
  if (request.headers.get("Origin") !== url.origin) return reply(403, { ok: false, error: "forbidden" });
  if (!(request.headers.get("Content-Type") || "").toLowerCase().startsWith("application/json")) {
    return reply(415, { ok: false, error: "unsupported_media_type" });
  }
  if (!keys) return reply(503, { ok: false, error: "not_configured" });

  // Separate allowance from the contact form's. Every attempt counts, which
  // also blunts scripted card testing.
  const throttleKey = `pay:${request.headers.get("CF-Connecting-IP") || "unknown"}`;
  if (isRateLimited(throttleKey)) return reply(429, { ok: false, error: "rate_limited" });
  noteSubmission(throttleKey);

  let body;
  try {
    const raw = await request.text();
    if (byteLength(raw) > 2048) return reply(413, { ok: false, error: "too_large" });
    body = JSON.parse(raw);
  } catch {
    return reply(400, { ok: false, error: "validation" });
  }

  const reference = str(body?.reference);
  const amount = body?.amount;
  const invalid = [];
  if (!isPayReference(reference)) invalid.push("reference");
  if (!Number.isInteger(amount) || amount < PAY_LIMIT.min || amount > PAY_LIMIT.max) invalid.push("amount");
  if (invalid.length) return reply(400, { ok: false, error: "validation", fields: invalid });
  const locale = Object.prototype.hasOwnProperty.call(PAY_PATHS, str(body.locale)) ? str(body.locale) : "en";

  const session = await stripeRequest(
    keys.secret,
    "checkout/sessions",
    new URLSearchParams({
      mode: "payment",
      ui_mode: "embedded_page",
      locale,
      return_url: `${url.origin}${PAY_PATHS[locale]}?session_id={CHECKOUT_SESSION_ID}`,
      "line_items[0][quantity]": "1",
      "line_items[0][price_data][currency]": "usd",
      "line_items[0][price_data][unit_amount]": String(amount),
      "line_items[0][price_data][product_data][name]": `${PAY_LABELS[locale]}: ${reference}`,
      "metadata[reference]": reference,
      "metadata[source]": "website-payment-page",
      "payment_intent_data[description]": `Payment: ${reference}`,
      "payment_intent_data[metadata][reference]": reference,
    }),
  );
  if (!session?.client_secret) return reply(502, { ok: false, error: "server" });
  return reply(200, { ok: true, clientSecret: session.client_secret, publishableKey: keys.publishable });
}

/* ------------------------------------------------------------- turnstile */

/**
 * Canonical server-side siteverify. The client token is never trusted on its
 * own: Cloudflare must confirm it, it must carry the action this form issues,
 * and it must have been solved on a hostname we accept. Fails closed on any
 * network error, non-2xx, or non-JSON body.
 */
async function verifyTurnstile(token, clientIp, requestHostname, env) {
  const secret = str(env.TURNSTILE_SECRET_KEY);
  if (!secret) return false;

  const configured = str(env.TURNSTILE_HOSTNAMES)
    .split(",")
    .map((h) => h.trim())
    .filter(Boolean);
  // Default to this request's own hostname. The Origin check above already
  // pinned the request to our origin, so this cannot be widened by a caller.
  const expectedHostnames = new Set(configured.length ? configured : [requestHostname]);

  const params = new URLSearchParams({ secret, response: token });
  if (clientIp) params.set("remoteip", clientIp);

  let result;
  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: params,
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) return false;
    result = await res.json();
  } catch {
    return false;
  }

  const ok =
    !!result &&
    result.success === true &&
    result.action === TURNSTILE_ACTION &&
    expectedHostnames.has(result.hostname);

  // Private diagnostics only — Cloudflare dashboard logs, never the response.
  // Deliberately carries no personal data: verdict metadata and nothing else.
  // This is what makes a rejected challenge diagnosable after deployment,
  // since the visitor is only ever shown a generic message.
  if (!ok) {
    console.warn(
      "turnstile rejected:",
      JSON.stringify({
        success: result?.success ?? null,
        action: result?.action ?? null,
        hostname: result?.hostname ?? null,
        expected: [...expectedHostnames],
        codes: result?.["error-codes"] ?? null,
      }),
    );
  }
  return ok;
}

/* ----------------------------------------------------------------- email */

/**
 * Deliver the inquiry through Cloudflare Email Sending's REST API.
 *
 * REST rather than the Workers `send_email` binding because Pages Functions do
 * not support that binding — the REST endpoint is the supported path on Pages.
 *
 * The body is PLAIN TEXT. The visitor's message is reproduced verbatim with
 * only control characters stripped: no HTML is constructed from user input, so
 * there is nothing to escape and nothing to get wrong. `reply_to` is the
 * visitor, so replying from the inbox reaches them directly.
 */
async function sendNotification(fields, locale, env) {
  const accountId = str(env.CF_ACCOUNT_ID);
  const apiToken = str(env.CF_EMAIL_API_TOKEN);
  const from = str(env.CONTACT_FROM_EMAIL);
  const to = str(env.CONTACT_TO_EMAIL);
  if (!accountId || !apiToken || !isEmail(from) || !isEmail(to)) {
    // Names only — never the values. Tells the operator which variable is
    // missing without putting a credential anywhere near a log line.
    console.error(
      "email not configured:",
      [
        !accountId && "CF_ACCOUNT_ID",
        !apiToken && "CF_EMAIL_API_TOKEN",
        !isEmail(from) && "CONTACT_FROM_EMAIL",
        !isEmail(to) && "CONTACT_TO_EMAIL",
      ]
        .filter(Boolean)
        .join(", "),
    );
    return false;
  }

  const meta = LOCALES[locale] || LOCALES.en;
  const label = PROJECT_TYPES[fields.projectType];

  const lines = [
    "New Cozelos Data project inquiry",
    "",
    `Name:         ${fields.name}`,
    `Email:        ${fields.email}`,
    `Phone:        ${fields.phone || "(not provided)"}`,
    `Business:     ${fields.business ? clean(fields.business, MAX.business) : "(not provided)"}`,
    `Website:      ${fields.website ? clean(fields.website, MAX.website) : "(not provided)"}`,
    `Project type: ${label}`,
    `Interested in: ${fields.interests ? fields.interests.map((i) => INTERESTS[i]).join(", ") : "(nothing ticked)"}`,
    `Locale:       ${meta.tag}`,
    `Source page:  https://cozelosdata.com${meta.path}`,
    `Timestamp:    ${new Date().toISOString()}`,
    "",
    "Message",
    "-".repeat(60),
    clean(fields.message, MAX.message),
    "-".repeat(60),
    "",
    "Reply to this email to answer the sender directly.",
  ];

  const subject = header(`New project inquiry — ${label} — ${fields.name}`, 160);

  try {
    const res = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(accountId)}/email/sending/send`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiToken}`,
          "Content-Type": "application/json",
        },
        signal: AbortSignal.timeout(15_000),
        body: JSON.stringify({
          to,
          from: { address: from, name: header(str(env.CONTACT_FROM_NAME) || "Cozelos Data Website", 78) },
          reply_to: { address: fields.email, name: header(fields.name, 78) },
          subject,
          text: lines.join("\n"),
        }),
      },
    );
    const payload = await res.json().catch(() => null);
    // The API can answer 200 with success:false on a rejected send.
    const ok = res.ok && (!payload || payload.success !== false);
    if (!ok) {
      console.error(
        "email send failed:",
        JSON.stringify({ status: res.status, errors: payload?.errors ?? null }),
      );
    }
    return ok;
  } catch (err) {
    console.error("email send threw:", err instanceof Error ? err.message : "unknown");
    return false;
  }
}

/* ------------------------------------------------------------ rate limit */

/**
 * Best-effort in-isolate throttle. It is intentionally NOT a database: §27 of
 * the brief rules that out, and Turnstile plus the single-use token are the
 * real bot control. This only blunts a naive flood that happens to land on one
 * isolate; it resets when the isolate does, which is acceptable for that job.
 * A zone-level Cloudflare WAF rate-limiting rule on /api/contact is the durable
 * control and is listed in the deployment notes.
 */
const recent = new Map();

function isRateLimited(ip) {
  if (!ip) return false;
  const now = Date.now();
  const hits = (recent.get(ip) || []).filter((t) => now - t < RATE_LIMIT.windowMs);
  if (!hits.length) recent.delete(ip);
  else recent.set(ip, hits);
  if (recent.size > 5000) recent.clear(); // bound the map, never grow unbounded
  return hits.length >= RATE_LIMIT.max;
}

function noteSubmission(ip) {
  if (!ip) return;
  const hits = recent.get(ip) || [];
  hits.push(Date.now());
  recent.set(ip, hits);
}

/* ---------------------------------------------------------------- helpers */

/** Coerce anything to a trimmed string. Non-strings become "". */
function str(v) {
  return typeof v === "string" ? v.trim() : "";
}

/**
 * Practical email validation: one @, no whitespace, no characters that could
 * be used to smuggle a header, a dotted domain, and within RFC length limits.
 */
function isEmail(v) {
  return (
    typeof v === "string" &&
    v.length > 0 &&
    v.length <= MAX.email &&
    /^[^\s@,;:<>"'\\()[\]]+@[^\s@,;:<>"'\\()[\]]+\.[^\s@,;:<>"'\\()[\]]{2,}$/.test(v)
  );
}

/** Strip control characters from free text, keeping newlines and tabs. */
function clean(v, max) {
  return String(v)
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .slice(0, max);
}

/** Single-line, newline-free value safe to place in a subject or display name. */
function header(v, max) {
  return String(v)
    .replace(/[\r\n\u0000-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

function byteLength(s) {
  return new TextEncoder().encode(s).length;
}

function jsonResponse(status, payload, extraHeaders) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      ...(extraHeaders || {}),
    },
  });
}
