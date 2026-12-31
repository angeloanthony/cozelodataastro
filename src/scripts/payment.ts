/*
  On-page invoice payment (components/PaymentForm.astro). Runs once per full
  page load; view transitions replace the body, so events are handled on the
  document and the form is set up on astro:page-load.
*/
const STRIPE_JS = "https://js.stripe.com/endive/stripe.js";
const API = "/api/checkout";

interface Checkout { mount(target: HTMLElement): void; destroy(): void; }
interface StripeClient {
  createEmbeddedCheckoutPage(options: { fetchClientSecret: () => Promise<string> }): Promise<Checkout>;
}
type StripeWindow = Window & { Stripe?: (key: string) => StripeClient };

let checkout: Checkout | null = null;
let stripeJs: Promise<void> | null = null;
let attempt = 0; // lets a late response notice that the visitor moved on

const show = (el: Element | null | undefined, on: boolean) => {
  if (el instanceof HTMLElement) el.hidden = !on;
};

function loadStripe() {
  stripeJs ??= new Promise<void>((resolve, reject) => {
    const s = document.createElement("script");
    s.src = STRIPE_JS;
    s.onload = () => resolve();
    s.onerror = () => {
      stripeJs = null; // allow another try
      s.remove();
      reject(new Error("stripe.js"));
    };
    document.head.append(s);
  });
  return stripeJs;
}

function closeCheckout() {
  attempt += 1;
  checkout?.destroy();
  checkout = null;
}

/** Dollars as typed -> cents. Accepts 1250, 1,250.00, 1.250,00 and 250,50. */
function toCents(input: string): number | null {
  const v = input.replace(/[\s$]/g, "");
  let n: string;
  if (/^(\d+|\d{1,3}(,\d{3})+)(\.\d{1,2})?$/.test(v)) n = v.replace(/,/g, "");
  else if (/^(\d+|\d{1,3}(\.\d{3})+)(,\d{1,2})?$/.test(v)) n = v.replace(/\./g, "").replace(",", ".");
  else return null;
  const cents = Math.round(Number(n) * 100);
  return cents >= 100 && cents <= 2_500_000 ? cents : null;
}

async function setUp() {
  const root = document.querySelector<HTMLElement>("[data-pay]");
  if (!root) return;
  const copy = JSON.parse(root.dataset.copy ?? "{}") as Record<string, string>;

  const url = new URL(location.href);
  const sessionId = url.searchParams.get("session_id");
  if (sessionId) {
    // Drop the id so a reload or a shared link does not show the result again.
    url.searchParams.delete("session_id");
    history.replaceState(history.state, "", url);
  }

  let ready = false;
  try {
    const res = await fetch(API);
    ready = res.ok && (await res.json()).ready === true;
  } catch {
    // Keep the Payment Link button.
  }
  show(root.querySelector("[data-pay-form]"), ready);
  show(document.querySelector("[data-pay-hosted]"), !ready);

  if (!sessionId) return;
  const box = root.querySelector<HTMLElement>("[data-pay-result]");
  if (!box) return;
  let message = copy.unknown;
  let detail = "";
  try {
    const res = await fetch(`${API}?session_id=${encodeURIComponent(sessionId)}`);
    const r = await res.json();
    if (res.ok && r.ok) {
      const paid = r.status === "complete" && r.paymentStatus === "paid";
      message = paid ? copy.paid : r.status === "complete" ? copy.processing : copy.incomplete;
      if (r.status === "complete") {
        const amount = new Intl.NumberFormat(root.dataset.lang, { style: "currency", currency: "USD" }).format(r.amount / 100);
        detail = copy.detail.replace("{reference}", () => r.reference).replace("{amount}", () => amount);
        show(root.querySelector("[data-pay-form]"), false); // no accidental second payment
      }
    }
  } catch {
    // Falls through to the "could not confirm" message.
  }
  const strong = document.createElement("strong");
  strong.textContent = message;
  box.replaceChildren(strong, detail);
  show(box, true);
  box.focus();
}

async function start(form: HTMLFormElement) {
  const root = form.closest<HTMLElement>("[data-pay]");
  const button = form.querySelector<HTMLButtonElement>("[type=submit]");
  if (!root || !button || button.disabled) return;
  const copy = JSON.parse(root.dataset.copy ?? "{}") as Record<string, string>;
  const field = (name: string) => form.elements.namedItem(name) as HTMLInputElement;
  const error = (name: string, on: boolean) => {
    show(form.querySelector(`[data-pay-error="${name}"]`), on);
    if (name !== "server") field(name).setAttribute("aria-invalid", String(on));
  };

  const reference = field("reference").value.trim();
  const amount = toCents(field("amount").value);
  // Same rule as isPayReference in public/_worker.js.
  const badReference = !/[\p{L}\p{N}]/u.test(reference) || /[\p{C}<>]/u.test(reference);
  error("reference", badReference);
  error("amount", amount === null);
  error("server", false);
  if (badReference || amount === null) {
    field(badReference ? "reference" : "amount").focus();
    return;
  }

  closeCheckout();
  const mine = attempt;
  button.disabled = true;
  button.textContent = copy.loading;
  try {
    const [res] = await Promise.all([
      fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reference, amount, locale: root.dataset.lang }),
      }),
      loadStripe(),
    ]);
    const data = await res.json();
    const stripe = (window as StripeWindow).Stripe;
    if (!res.ok || !data.ok || !stripe) throw new Error("checkout");
    const created = await stripe(data.publishableKey).createEmbeddedCheckoutPage({
      fetchClientSecret: async () => data.clientSecret,
    });
    if (mine !== attempt) {
      created.destroy();
      return;
    }
    checkout = created;
    const target = root.querySelector<HTMLElement>("[data-pay-checkout]")!;
    show(form, false);
    show(root.querySelector("[data-pay-stage]"), true);
    created.mount(target);
    target.focus();
  } catch {
    if (mine === attempt) error("server", true);
  } finally {
    button.disabled = false;
    button.textContent = copy.submit;
  }
}

// Capture phase: Astro's router also listens for submits on the document and
// would otherwise turn this one into a page navigation.
document.addEventListener("submit", (e) => {
  if (e.target instanceof HTMLFormElement && e.target.matches("[data-pay-form]")) {
    e.preventDefault();
    void start(e.target);
  }
}, true);

document.addEventListener("click", (e) => {
  const change = e.target instanceof Element ? e.target.closest("[data-pay-change]") : null;
  const root = change?.closest("[data-pay]");
  if (!root) return;
  closeCheckout();
  show(root.querySelector("[data-pay-stage]"), false);
  show(root.querySelector("[data-pay-form]"), true);
  root.querySelector<HTMLInputElement>("[name=reference]")?.focus();
});

document.addEventListener("astro:before-swap", closeCheckout);
document.addEventListener("astro:page-load", () => void setUp());
