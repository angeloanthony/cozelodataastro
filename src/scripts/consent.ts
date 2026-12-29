/*
  Google Analytics behind consent. Nothing is requested from Google until the
  visitor accepts; without a choice, or after "decline", window.gtag does not
  exist and every event call on the site is a no-op.

  The module runs once per full page load. Astro view transitions replace the
  body, so clicks are handled on the document and the banner is re-evaluated on
  astro:page-load.
*/
const GA_ID = "G-QJQ93FD0MZ";
const KEY = "cz-consent";
const MAX_AGE = 180 * 24 * 60 * 60 * 1000; // ask again after about six months

type Choice = "granted" | "denied";
let memory: Choice | null = null; // used when localStorage is unavailable
let loaded = false;

function readChoice(): Choice | null {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "null");
    if (
      (saved?.analytics === "granted" || saved?.analytics === "denied") &&
      Date.now() - saved.at < MAX_AGE
    ) {
      return saved.analytics;
    }
  } catch {
    // Blocked storage or a malformed value: fall through.
  }
  return memory;
}

function saveChoice(analytics: Choice) {
  memory = analytics;
  try {
    localStorage.setItem(KEY, JSON.stringify({ analytics, at: Date.now() }));
  } catch {
    // Kept in memory for this visit only.
  }
}

function setDisabled(disabled: boolean) {
  (window as unknown as Record<string, unknown>)[`ga-disable-${GA_ID}`] = disabled;
}

function enableAnalytics() {
  setDisabled(false);
  if (loaded) {
    window.gtag?.("consent", "update", { analytics_storage: "granted" });
    return;
  }
  loaded = true;
  const layer = (window.dataLayer ??= []);
  // gtag.js only understands the arguments object, not a plain array.
  window.gtag = function () {
    layer.push(arguments);
  };
  // The banner asks about analytics only, so advertising stays off.
  window.gtag("consent", "default", {
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    analytics_storage: "granted",
  });
  window.gtag("js", new Date());
  window.gtag("config", GA_ID);
  const s = document.createElement("script");
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
  document.head.append(s);
}

function disableAnalytics() {
  if (loaded) window.gtag?.("consent", "update", { analytics_storage: "denied" });
  setDisabled(true);
  // Remove the _ga cookies, including any set before the banner existed.
  const parts = location.hostname.split(".");
  const domains = ["", ...parts.map((_, i) => `; domain=.${parts.slice(i).join(".")}`)];
  document.cookie.split("; ").forEach((c) => {
    const name = c.split("=")[0];
    if (!/^_ga(_|$)/.test(name)) return;
    domains.forEach((d) => {
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${d}`;
    });
  });
}

function showBanner(show: boolean) {
  const banner = document.querySelector<HTMLElement>("[data-consent]");
  if (!banner) return;
  banner.hidden = !show;
  document.documentElement.toggleAttribute("data-consent-open", show);
}

function refresh() {
  showBanner(readChoice() === null);
}

document.addEventListener("click", (e) => {
  const target = e.target instanceof Element ? e.target : null;
  if (!target) return;

  if (target.closest("[data-consent-open-settings]")) {
    showBanner(true);
    document.querySelector<HTMLElement>("[data-consent]")?.focus();
    return;
  }

  const choice = target.closest<HTMLElement>("[data-consent-choice]")?.dataset.consentChoice;
  if (choice === "granted" || choice === "denied") {
    saveChoice(choice);
    if (choice === "granted") enableAnalytics();
    else disableAnalytics();
    showBanner(false);
    // The focused button just disappeared; continue from the page content.
    const main = document.getElementById("main");
    if (main) {
      main.tabIndex = -1;
      main.focus({ preventScroll: true });
    }
    return;
  }

  // Contact-intent clicks (call, email, text, WhatsApp). Only the method and
  // the page path are sent; the number or address itself never is.
  const href = target.closest("a[href]")?.getAttribute("href") ?? "";
  const method = href.startsWith("tel:") ? "phone"
    : href.startsWith("mailto:") ? "email"
    : href.startsWith("sms:") ? "sms"
    : href.includes("wa.me") ? "whatsapp"
    : null;
  if (method && readChoice() === "granted") {
    window.gtag?.("event", "contact_click", { method, page_path: location.pathname });
  }
});

if (readChoice() === "granted") enableAnalytics();
else disableAnalytics();
refresh();
document.addEventListener("astro:page-load", refresh);
