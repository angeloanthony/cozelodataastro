/**
 * Locale registry + pure helpers (playbook §6.2).
 *
 * English is the master language: it is the only content anyone edits by hand.
 * Italian is generated. Nothing here reads the filesystem or contacts an API —
 * these are pure functions so they are safe to call from any component.
 */

export interface LocaleMeta {
  code: string;
  name: string;
  flag: string;
  dir: "ltr" | "rtl";
  ogLocale: string;
  /** hreflang value emitted in <link rel="alternate"> and the sitemap. */
  hreflang: string;
}

export const LOCALES = [
  { code: "en", name: "English", flag: "US", dir: "ltr", ogLocale: "en_US", hreflang: "en-US" },
  { code: "it", name: "Italiano", flag: "IT", dir: "ltr", ogLocale: "it_IT", hreflang: "it-IT" },
  // es-US, not es-ES/es-MX: targets the US Hispanic audience (Uintah Basin and
  // nationwide clients), per Rocco's explicit call. Flag badge is "ES" (not
  // "US", which English already uses) so the two switcher buttons stay visually
  // distinct even though both hreflang to a US locale.
  { code: "es", name: "Español", flag: "ES", dir: "ltr", ogLocale: "es_US", hreflang: "es-US" },
] as const satisfies readonly LocaleMeta[];

export const DEFAULT_LOCALE = "en";
export type Locale = (typeof LOCALES)[number]["code"];

export function getLocaleMeta(code: string): LocaleMeta {
  return LOCALES.find((l) => l.code === code) ?? LOCALES[0];
}

/** "/it/services/" -> "it"; anything else -> "en". */
export function getLangFromUrl(url: URL): Locale {
  const seg = url.pathname.split("/").filter(Boolean)[0];
  const hit = LOCALES.find((l) => l.code === seg && l.code !== DEFAULT_LOCALE);
  return (hit?.code ?? DEFAULT_LOCALE) as Locale;
}

export function isRtl(code: string) {
  return getLocaleMeta(code).dir === "rtl";
}

/**
 * Application chrome — playbook §2, domain 2. Nav, buttons, footer headings and
 * aria labels live here, NOT in page JSON, so they are translated once per
 * locale instead of re-translated per page (which is how they drift).
 *
 * Hand-authored. The AI engine never touches this file.
 */
export const strings = {
  en: {
    "nav.home": "Home",
    "nav.services": "Services",
    "nav.why": "Why Us",
    "nav.pricing": "Pricing",
    "nav.portfolio": "Portfolio",
    "nav.company": "Company",
    "nav.contact": "Contact",
    "nav.menu": "Menu",
    // Chrome, not shared content: this labels the header/menu button that is part
    // of the site frame. The persuasive CTA copy lives in shared.json.
    "cta.quote": "Get a Quote",
    "cta.quoteBar": "Get a Quote", // menu bar only; kept short where space is tight
    "cta.pay": "Make a Payment",
    "lang.label": "Language",
    "lang.switch": "Change language",
    "footer.services": "Services",
    "footer.company": "Company",
    "footer.contact": "Contact",
    "skip.main": "Skip to content",
    // Accessibility labels: never rendered as visible text, but they are chrome
    // like any other string — a screen-reader user on /it/ hears the landmark
    // and control names, so they translate with the rest of the frame.
    "a11y.primaryNav": "Primary",
    "a11y.breadcrumb": "Breadcrumb",
    "a11y.theme": "Toggle dark mode",
    "a11y.menuOpen": "Open menu",
    "a11y.menuClose": "Close menu",
    // The brand name is data, not copy: it is interpolated, never translated.
    "a11y.home": "{brand} home",
    // The AiSummary callout under a page H1. Visible UI chrome, reused on every
    // page that supplies a hero summary — so it lives here, not in page JSON.
    // {phone} is data: the component splits the sentence on it and renders the
    // number as a tel: link, so a locale can put it anywhere in the sentence.
    "summary.quote": "Call {phone} for a free quote.",
    // ClickToLoad: third-party video and map embeds.
    "embed.playVideo": "Play video",
    "embed.loadMap": "Show map",
    "embed.videoNote": "Playing loads the video from YouTube (Google), which may set cookies.",
    "embed.mapNote": "Showing the map loads it from Google Maps, which may set cookies.",
    "embed.openYouTube": "Watch on YouTube",
    "embed.openMaps": "Open in Google Maps",
    "consent.title": "Analytics cookies",
    "consent.body": "May we use Google Analytics to see which pages people visit? It sets cookies and sends data about your visit to Google. It stays off unless you accept.",
    "consent.privacy": "Privacy Policy",
    "consent.accept": "Accept",
    "consent.decline": "Decline",
    "consent.settings": "Cookie settings",
    // ServicesGrid's card link label — reused across every card, on the
    // homepage and wherever else the grid renders. Chrome, not page content.
    "cta.learnMore": "Learn more",
    // ProjectCard's link labels and image-alt framing (Step 25) — reused across
    // every card, on the homepage (FeaturedProjects) and the /portfolio/ grid.
    // Chrome, not page content, exactly like cta.learnMore above.
    "card.viewProject": "View Project",
    "card.visitWebsite": "Visit Website",
    "card.viewCaseStudy": "View Case Study",
    "card.imageAltSuffix": "website by Cozelos Data",
    // Carousel/accessibility chrome (Step 29). "{n}" is a literal placeholder,
    // NOT resolved by t()'s `vars` substitution here — these three
    // "goTo*"/"…Slide" strings are read into the client-side carousel script
    // via a data attribute and the {n} is filled in per-dot at runtime
    // (PortfolioGrid.astro / FeaturedProjects.astro), the same "never
    // translate a number, interpolate at render" rule interp() applies to
    // page content, just applied client-side.
    "carousel.swipe": "Swipe",
    "carousel.goToSlide": "Go to slide {n}",
    "carousel.goToProject": "Go to project {n}",
    "testimonial.prev": "Previous testimonial",
    "testimonial.next": "Next testimonial",
    "testimonial.goTo": "Go to testimonial {n}",
    // The message links: SMS by default, swapped to WhatsApp client-side for
    // visitors outside the US (initMessageLinks in scripts/main.ts).
    "message.text": "Text us",
    "message.whatsapp": "WhatsApp us",
    // Header "Review us on Google" tab (GoogleReviewBadge.astro). No rating
    // or review count is shown; the badge only invites a review.
    "review.badge": "Review us on Google",
    "review.badgeAria": "Review us on Google (opens in a new tab)",
  },
  it: {
    "nav.home": "Home",
    "nav.services": "Servizi",
    "nav.why": "Perché noi",
    "nav.pricing": "Prezzi",
    "nav.portfolio": "Portfolio",
    "nav.company": "Azienda",
    "nav.contact": "Contatti",
    "nav.menu": "Menu",
    "cta.quote": "Richiedi un preventivo",
    "cta.quoteBar": "Richiedi un preventivo",
    "cta.pay": "Effettua un pagamento",
    "lang.label": "Lingua",
    "lang.switch": "Cambia lingua",
    "footer.services": "Servizi",
    "footer.company": "Azienda",
    "footer.contact": "Contatti",
    "skip.main": "Vai al contenuto",
    "a11y.primaryNav": "Principale",
    "a11y.breadcrumb": "Percorso di navigazione",
    "a11y.theme": "Attiva/disattiva la modalità scura",
    "a11y.menuOpen": "Apri il menu",
    "a11y.menuClose": "Chiudi il menu",
    "a11y.home": "Home di {brand}",
    "summary.quote": "Chiamaci al {phone} per un preventivo gratuito.",
    // ClickToLoad: third-party video and map embeds.
    "embed.playVideo": "Riproduci il video",
    "embed.loadMap": "Mostra la mappa",
    "embed.videoNote": "La riproduzione carica il video da YouTube (Google), che può impostare cookie.",
    "embed.mapNote": "La mappa viene caricata da Google Maps, che può impostare cookie.",
    "embed.openYouTube": "Guarda su YouTube",
    "embed.openMaps": "Apri in Google Maps",
    "consent.title": "Cookie di analisi",
    "consent.body": "Possiamo usare Google Analytics per capire quali pagine vengono visitate? Imposta cookie e invia a Google dati sulla tua visita. Resta disattivato se non accetti.",
    "consent.privacy": "Informativa sulla privacy",
    "consent.accept": "Accetta",
    "consent.decline": "Rifiuta",
    "consent.settings": "Impostazioni cookie",
    "cta.learnMore": "Scopri di più",
    "card.viewProject": "Vedi il progetto",
    "card.visitWebsite": "Visita il sito",
    "card.viewCaseStudy": "Vedi il case study",
    "card.imageAltSuffix": "sito web di Cozelos Data",
    "carousel.swipe": "Scorri",
    "carousel.goToSlide": "Vai alla slide {n}",
    "carousel.goToProject": "Vai al progetto {n}",
    "testimonial.prev": "Testimonianza precedente",
    "testimonial.next": "Testimonianza successiva",
    "testimonial.goTo": "Vai alla testimonianza {n}",
    "message.text": "Scrivici",
    "message.whatsapp": "Scrivici su WhatsApp",
    "review.badge": "Recensiscici su Google",
    "review.badgeAria": "Recensiscici su Google (si apre in una nuova scheda)",
  },
  es: {
    "nav.home": "Inicio",
    "nav.services": "Servicios",
    "nav.why": "Por Qué Nosotros",
    "nav.pricing": "Precios",
    "nav.portfolio": "Portafolio",
    "nav.company": "Empresa",
    "nav.contact": "Contacto",
    "nav.menu": "Menú",
    "cta.quote": "Solicitar una Cotización",
    "cta.quoteBar": "Cotización",
    "cta.pay": "Realizar un pago",
    "lang.label": "Idioma",
    "lang.switch": "Cambiar idioma",
    "footer.services": "Servicios",
    "footer.company": "Empresa",
    "footer.contact": "Contacto",
    "skip.main": "Saltar al contenido",
    "a11y.primaryNav": "Principal",
    "a11y.breadcrumb": "Ruta de navegación",
    "a11y.theme": "Alternar modo oscuro",
    "a11y.menuOpen": "Abrir menú",
    "a11y.menuClose": "Cerrar menú",
    "a11y.home": "Inicio de {brand}",
    "summary.quote": "Llame al {phone} para una cotización gratuita.",
    // ClickToLoad: third-party video and map embeds.
    "embed.playVideo": "Reproducir el video",
    "embed.loadMap": "Mostrar el mapa",
    "embed.videoNote": "Al reproducir, el video se carga desde YouTube (Google), que puede instalar cookies.",
    "embed.mapNote": "El mapa se carga desde Google Maps, que puede instalar cookies.",
    "embed.openYouTube": "Ver en YouTube",
    "embed.openMaps": "Abrir en Google Maps",
    "consent.title": "Cookies de analítica",
    "consent.body": "¿Podemos usar Google Analytics para saber qué páginas se visitan? Instala cookies y envía a Google datos sobre su visita. Permanece desactivado si no acepta.",
    "consent.privacy": "Política de privacidad",
    "consent.accept": "Aceptar",
    "consent.decline": "Rechazar",
    "consent.settings": "Configuración de cookies",
    "cta.learnMore": "Más información",
    "card.viewProject": "Ver Proyecto",
    "card.visitWebsite": "Visitar Sitio Web",
    "card.viewCaseStudy": "Ver Caso de Éxito",
    "card.imageAltSuffix": "sitio web de Cozelos Data",
    "carousel.swipe": "Deslizar",
    "carousel.goToSlide": "Ir a la diapositiva {n}",
    "carousel.goToProject": "Ir al proyecto {n}",
    "testimonial.prev": "Testimonio anterior",
    "testimonial.next": "Testimonio siguiente",
    "testimonial.goTo": "Ir al testimonio {n}",
    "message.text": "Envíenos un texto",
    "message.whatsapp": "Escríbanos por WhatsApp",
    "review.badge": "Califíquenos en Google",
    "review.badgeAria": "Califíquenos en Google (se abre en una pestaña nueva)",
  },
} as const;

type StringKey = keyof (typeof strings)["en"];

/** UI-string lookup with master fallback. Never returns undefined. */
export function t(key: StringKey, locale: string = DEFAULT_LOCALE, vars?: Record<string, unknown>) {
  const dict = (strings as Record<string, Record<string, string>>)[locale] ?? strings.en;
  let s = dict[key] ?? strings.en[key] ?? String(key);
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, String(v));
  return s;
}

/** Swap the locale prefix on a path — used by the language switcher. */
export function switchLocalePath(currentPath: string, target: string) {
  const segs = currentPath.split("/").filter(Boolean);
  if (segs[0] && LOCALES.some((l) => l.code === segs[0] && l.code !== DEFAULT_LOCALE)) segs.shift();
  const rest = segs.join("/");
  const prefix = target === DEFAULT_LOCALE ? "" : `/${target}`;
  return rest ? `${prefix}/${rest}/` : `${prefix}/`;
}
