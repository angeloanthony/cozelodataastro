/**
 * Tests /api/checkout in public/_worker.js with a fake Stripe API.
 * Run: node scripts/checkout.test.mjs   (no network, no real keys)
 */
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const source = await readFile(new URL("../public/_worker.js", import.meta.url), "utf8");
const { default: worker } = await import(`data:text/javascript;base64,${Buffer.from(source).toString("base64")}`);

const site = "https://cozelosdata.com";
const env = { STRIPE_SECRET_KEY: "rk_test_x", STRIPE_PUBLISHABLE_KEY: "pk_test_x" };
let calls = [];
let answer = { status: 200, body: { client_secret: "cs_secret" } };
globalThis.fetch = async (url, init) => {
  calls.push({ url: String(url), init });
  return new Response(JSON.stringify(answer.body), { status: answer.status });
};
console.error = () => {};

let ip = 0;
const post = (body, { e = env, origin = site, addr = `ip${++ip}` } = {}) =>
  worker.fetch(new Request(`${site}/api/checkout`, {
    method: "POST",
    headers: { Origin: origin, "Content-Type": "application/json", "CF-Connecting-IP": addr },
    body: JSON.stringify(body),
  }), e);
const get = (query = "", e = env) => worker.fetch(new Request(`${site}/api/checkout${query}`), e);
const good = { reference: "Rocco's Café & Più", amount: 125050, locale: "it" };

// Readiness: both keys, right kinds, same mode.
assert.equal((await (await get()).json()).ready, true);
for (const e of [
  {},
  { STRIPE_SECRET_KEY: "sk_live_x" },
  { STRIPE_SECRET_KEY: "sk_live_x", STRIPE_PUBLISHABLE_KEY: "pk_test_x" },
  { STRIPE_SECRET_KEY: "sk_live_x", STRIPE_PUBLISHABLE_KEY: "sk_live_x" },
]) {
  assert.equal((await (await get("", e)).json()).ready, false);
  assert.equal((await post(good, { e })).status, 503);
}
assert.equal(calls.length, 0);

// A valid request creates the session with exactly the amount asked for.
const ok = await post(good);
assert.equal(ok.status, 200);
assert.deepEqual(await ok.json(), { ok: true, clientSecret: "cs_secret", publishableKey: "pk_test_x" });
const sent = calls[0].init.body;
assert.equal(calls[0].url, "https://api.stripe.com/v1/checkout/sessions");
assert.equal(calls[0].init.headers.Authorization, "Bearer rk_test_x");
assert.equal(sent.get("ui_mode"), "embedded_page");
assert.equal(sent.get("line_items[0][price_data][unit_amount]"), "125050");
assert.equal(sent.get("line_items[0][price_data][currency]"), "usd");
assert.equal(sent.get("line_items[0][price_data][product_data][name]"), "Pagamento: Rocco's Café & Più");
assert.equal(sent.get("metadata[reference]"), "Rocco's Café & Più");
assert.equal(sent.get("return_url"), `${site}/it/payment/?session_id={CHECKOUT_SESSION_ID}`);

// Rejected before Stripe is contacted.
calls = [];
for (const bad of [
  { ...good, amount: 99 }, { ...good, amount: 2_500_001 }, { ...good, amount: 10.5 }, { ...good, amount: "5000" },
  { ...good, amount: -500 }, { ...good, reference: "" }, { ...good, reference: "  " }, { ...good, reference: "--" }, { ...good, reference: "<b>" }, { ...good, reference: "a\nb" }, { ...good, reference: "x".repeat(61) }, null,
]) assert.equal((await post(bad)).status, 400, JSON.stringify(bad));
assert.equal((await post(good, { origin: "https://evil.example" })).status, 403);
assert.equal((await worker.fetch(new Request(`${site}/api/checkout`, { method: "DELETE" }), env)).status, 405);
assert.equal(calls.length, 0);

// Throttled after five attempts from one address.
const codes = [];
for (let i = 0; i < 6; i++) codes.push((await post(good, { addr: "same" })).status);
assert.deepEqual(codes, [200, 200, 200, 200, 200, 429]);

// Stripe failure: a generic error, nothing leaked.
answer = { status: 401, body: { error: { message: "Invalid API Key rk_test_x" } } };
const fail = await post(good);
assert.equal(fail.status, 502);
assert.deepEqual(await fail.json(), { ok: false, error: "server" });

// Result lookup: safe fields only, and only sessions made by this page.
const id = "?session_id=cs_test_abcdefghij123";
const session = { status: "complete", payment_status: "paid", amount_total: 125050, customer_details: { email: "a@b.co" }, metadata: { source: "website-payment-page", reference: "INV-1042" } };
answer = { status: 200, body: session };
assert.deepEqual(await (await get(id)).json(), { ok: true, status: "complete", paymentStatus: "paid", amount: 125050, reference: "INV-1042" });
answer = { status: 200, body: { ...session, metadata: {} } };
assert.equal((await get(id)).status, 404);
assert.equal((await get("?session_id=../customers")).status, 400);

// The contact endpoint still answers as before.
assert.equal((await worker.fetch(new Request(`${site}/api/contact`), env)).status, 405);
console.log("PASS — checkout endpoint");
