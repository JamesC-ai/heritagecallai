import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const dist = new URL("../dist/", import.meta.url);

test("renders the reviewed family-call planner first", async () => {
  const html = await readFile(new URL("index.html", dist), "utf8");
  assert.match(html, /Prepare one family call you can actually use/);
  assert.match(html, /id="phrases"[^>]*required/);
  assert.match(html, /id="reviewConfirmed"[^>]*required/);
  assert.match(html, /id="privacyConfirmed"[^>]*required/);
  assert.match(html, /id="checkoutPack"[^>]*aria-disabled="true"/);
  assert.match(html, /\$19 Family Call Practice Pack/);
  assert.match(html, /assets\/family-call-practice\.png/);
});

test("keeps payment and download behind the current plan", async () => {
  const script = await readFile(new URL("app.js", dist), "utf8");
  assert.match(script, /form\.addEventListener\("input", invalidate\)/);
  assert.match(script, /const qualified = planIsCurrent\(\)/);
  assert.match(script, /checkoutPack\.removeAttribute\("href"\)/);
  assert.match(script, /product: "heritagecallai"/);
  assert.match(script, /family_call_practice_pack/);
  assert.match(script, /\^HC-/);
  assert.match(script, /fetch\(VERIFY_URL/);
  assert.doesNotMatch(script, /MediaRecorder|getUserMedia|SpeechRecognition|WebSocket/);
});

test("ships privacy-safe support and discovery routes", async () => {
  const support = await readFile(new URL("support.html", dist), "utf8");
  const privacy = await readFile(new URL("privacy.html", dist), "utf8");
  const terms = await readFile(new URL("terms.html", dist), "utf8");
  const sitemap = await readFile(new URL("sitemap.xml", dist), "utf8");
  assert.match(support, /PayPal receipt ID/);
  assert.match(support, /Start with the free browser-local call planner/);
  assert.match(support, /Complete a reviewed call plan before checkout or payment/);
  assert.match(privacy, /not uploaded by the planning tool/);
  assert.match(terms, /does not provide authoritative translation/);
  assert.match(sitemap, /heritagecallai\.pages\.dev\/support/);
});

test("builds extensionless policy routes", async () => {
  for (const route of ["support", "privacy", "terms"]) {
    const html = await readFile(new URL(`${route}/index.html`, dist), "utf8");
    assert.match(html, /HeritageCallAI/);
  }
});
