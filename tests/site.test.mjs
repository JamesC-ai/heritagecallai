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
  assert.match(html, /href="\/family-call-practice-pack-preview"/);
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
  assert.match(script, /new AbortController\(\)/);
  assert.match(script, /controller\.abort\(\), 10000/);
  assert.match(script, /signal: controller\.signal/);
  assert.match(script, /window\.clearTimeout\(timeout\)/);
  assert.match(script, /activatePack\.disabled = false/);
  assert.match(script, /Activation timed out or is temporarily unavailable/);
  assert.doesNotMatch(script, /MediaRecorder|getUserMedia|SpeechRecognition|WebSocket/);
});

test("keeps free and paid downloads retryable through browser handoff", async () => {
  const script = await readFile(new URL("app.js", dist), "utf8");
  assert.match(script, /function startDownload\(text, name, onStarted, onFailed\)/);
  assert.match(script, /window\.setTimeout\(\(\) => URL\.revokeObjectURL\(url\), 1000\)/);
  assert.match(script, /browser started the free plan download/i);
  assert.match(script, /current plan is still available; try again/i);
  assert.match(script, /browser started the paid pack download/i);
  assert.match(script, /current plan and verified activation are still available; try again/i);
  assert.doesNotMatch(script, /downloaded successfully|download complete/i);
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
  assert.match(sitemap, /heritagecall\.pagecheckai\.com\/support/);
  assert.match(sitemap, /heritagecall\.pagecheckai\.com\/talk-to-grandparents-in-heritage-language/);
});

test("builds extensionless policy and intent routes", async () => {
  for (const route of ["support", "privacy", "terms", "talk-to-grandparents-in-heritage-language"]) {
    const html = await readFile(new URL(`${route}/index.html`, dist), "utf8");
    assert.match(html, /HeritageCallAI/);
  }
});

test("keeps the grandparents call guide free-first and human-reviewed", async () => {
  const guide = await readFile(new URL("talk-to-grandparents-in-heritage-language/index.html", dist), "utf8");
  assert.match(guide, /Build the free call plan/);
  assert.match(guide, /trusted speaker familiar with the intended regional variety/);
  assert.match(guide, /Do not rely on an unreviewed automatic translation/);
  assert.match(guide, /does not translate, score pronunciation, certify fluency/);
  assert.match(guide, /utm_content=talk_to_grandparents/);
  assert.doesNotMatch(guide, /guaranteed fluency|native-level|perfect pronunciation/i);
});

test("ships five distinct free-first practice guides", async () => {
  const routes = [
    "heritage-language-family-call-topics",
    "heritage-speaker-speaking-gap-practice",
    "family-language-clarification-practice",
    "reviewed-heritage-language-phrase-planner",
    "adult-heritage-language-conversation-reflection",
  ];
  const sitemap = await readFile(new URL("sitemap.xml", dist), "utf8");
  const titles = new Set();
  for (const route of routes) {
    const html = await readFile(new URL(`${route}/index.html`, dist), "utf8");
    titles.add(html.match(/<title>([^<]+)<\/title>/)?.[1]);
    assert.match(html, /utm_source=seo/);
    assert.match(html, /trusted speaker|human-reviewed|human reviewer|named reviewer/);
    assert.match(html, /does not|No score|No proficiency|No translation/);
    assert.match(sitemap, new RegExp(`heritagecall\\.pagecheckai\\.com/${route}`));
    assert.doesNotMatch(html, /guaranteed fluency|native-level|perfect pronunciation|certified translation/i);
  }
  assert.equal(titles.size, routes.length);
});

test("ships five language and call-context planning guides", async () => {
  const routes = [
    "cantonese-family-call-practice-plan",
    "hokkien-family-conversation-practice",
    "tagalog-heritage-family-call-practice",
    "polish-heritage-family-conversation",
    "bilingual-family-call-topic-switching",
  ];
  const sitemap = await readFile(new URL("sitemap.xml", dist), "utf8");
  const home = await readFile(new URL("index.html", dist), "utf8");
  for (const route of routes) {
    const html = await readFile(new URL(`${route}/index.html`, dist), "utf8");
    assert.match(html, /utm_source=seo/);
    assert.match(html, /trusted speaker|human reviewer|human-reviewed/);
    assert.match(html, /does not translate|No automatic translation|does not generate translations/i);
    assert.match(home, new RegExp(`href="/${route}"`));
    assert.match(sitemap, new RegExp(`heritagecall\\.pagecheckai\\.com/${route}`));
    assert.doesNotMatch(html, /guaranteed fluency|native-level|perfect pronunciation|certified translation/i);
  }
});

test("ships five privacy-safe family scenario guides", async () => {
  const routes = [
    "heritage-language-call-with-parents",
    "family-recipe-heritage-language-call",
    "family-photo-conversation-practice",
    "holiday-family-call-language-practice",
    "family-history-conversation-practice",
  ];
  const sitemap = await readFile(new URL("sitemap.xml", dist), "utf8");
  const home = await readFile(new URL("index.html", dist), "utf8");
  for (const route of routes) {
    const html = await readFile(new URL(`${route}/index.html`, dist), "utf8");
    assert.match(html, /utm_source=seo/);
    assert.match(html, /trusted speaker|human reviewer|human-reviewed/);
    assert.match(html, /does not translate|No automatic translation/i);
    assert.match(html, /private|privacy/i);
    assert.match(home, new RegExp(`href="/${route}"`));
    assert.match(sitemap, new RegExp(`heritagecall\\.pagecheckai\\.com/${route}`));
  }
});

test("ships five additional language-specific family call guides", async () => {
  const routes = [
    "spanish-heritage-family-call-practice",
    "vietnamese-heritage-family-call-practice",
    "korean-heritage-family-call-practice",
    "arabic-heritage-family-call-practice",
    "hindi-heritage-family-call-practice",
  ];
  const sitemap = await readFile(new URL("sitemap.xml", dist), "utf8");
  const home = await readFile(new URL("index.html", dist), "utf8");
  for (const route of routes) {
    const html = await readFile(new URL(`${route}/index.html`, dist), "utf8");
    assert.match(html, /utm_source=seo/);
    assert.match(html, /trusted speaker familiar with the family variety/i);
    assert.match(html, /does not translate/i);
    assert.match(html, /private|privacy/i);
    assert.match(home, new RegExp(`href="/${route}"`));
    assert.match(sitemap, new RegExp(`heritagecall\\.pagecheckai\\.com/${route}`));
    assert.doesNotMatch(html, /guaranteed fluency|native-level|perfect pronunciation|certified translation/i);
  }
});

test("ships a second set of reviewed language-specific call guides", async () => {
  const routes = [
    "french-heritage-family-call-practice",
    "italian-heritage-family-call-practice",
    "greek-heritage-family-call-practice",
    "persian-heritage-family-call-practice",
    "urdu-heritage-family-call-practice",
  ];
  const sitemap = await readFile(new URL("sitemap.xml", dist), "utf8");
  const home = await readFile(new URL("index.html", dist), "utf8");
  for (const route of routes) {
    const html = await readFile(new URL(`${route}/index.html`, dist), "utf8");
    assert.match(html, /trusted speaker familiar with the family variety/i);
    assert.match(html, /does not translate/i);
    assert.equal((html.match(/utm_source=seo/g) || []).length, 2);
    assert.match(html, /private|privacy/i);
    assert.match(home, new RegExp(`href="/${route}"`));
    assert.match(sitemap, new RegExp(`heritagecall\\.pagecheckai\\.com/${route}`));
    assert.doesNotMatch(html, /guaranteed fluency|native-level|perfect pronunciation|certified translation/i);
  }
  assert.equal((sitemap.match(/<loc>/g) || []).length, 42);
});

test("ships a third set of reviewed language-specific call guides", async () => {
  const routes = [
    "german-heritage-family-call-practice",
    "portuguese-heritage-family-call-practice",
    "japanese-heritage-family-call-practice",
    "mandarin-heritage-family-call-practice",
    "russian-heritage-family-call-practice",
  ];
  const sitemap = await readFile(new URL("sitemap.xml", dist), "utf8");
  const home = await readFile(new URL("index.html", dist), "utf8");
  for (const route of routes) {
    const html = await readFile(new URL(`${route}/index.html`, dist), "utf8");
    assert.match(html, /trusted speaker familiar with the family variety/i);
    assert.match(html, /does not translate/i);
    assert.equal((html.match(/utm_source=seo/g) || []).length, 2);
    assert.match(html, /private|privacy/i);
    assert.match(home, new RegExp(`href="/${route}"`));
    assert.match(sitemap, new RegExp(`heritagecall\\.pagecheckai\\.com/${route}`));
    assert.doesNotMatch(html, /guaranteed fluency|native-level|perfect pronunciation|certified translation/i);
  }
});

test("ships a weekly family-call acquisition page", async () => {
  const route = "heritage-language-weekly-family-call-plan";
  const guide = await readFile(new URL(`${route}/index.html`, dist), "utf8");
  const home = await readFile(new URL("index.html", dist), "utf8");
  const sitemap = await readFile(new URL("sitemap.xml", dist), "utf8");
  assert.match(guide, /Build a small heritage-language family call habit/);
  assert.equal((guide.match(/utm_source=seo/g) || []).length, 2);
  assert.match(guide, /trusted speaker to review/);
  assert.match(guide, /does not translate, score pronunciation, certify proficiency/);
  assert.match(guide, /Keep the weekly log private/);
  assert.match(home, new RegExp(`href="/${route}"`));
  assert.match(sitemap, new RegExp(`heritagecall\\.pagecheckai\\.com/${route}`));
  assert.doesNotMatch(guide, /guaranteed fluency|native-level|perfect pronunciation|certified translation/i);
});

test("ships a first heritage-language conversation with a parent guide", async () => {
  const route = "first-heritage-language-conversation-with-parent";
  const guide = await readFile(new URL(`${route}/index.html`, dist), "utf8");
  const home = await readFile(new URL("index.html", dist), "utf8");
  const sitemap = await readFile(new URL("sitemap.xml", dist), "utf8");
  assert.match(guide, /Plan one first conversation, not a fluency reveal/i);
  assert.equal((guide.match(/utm_source=seo/g) || []).length, 2);
  assert.match(guide, /trusted speaker familiar with the family variety/i);
  assert.match(guide, /does not translate, score pronunciation, predict a parent.s reaction/i);
  assert.match(guide, /Do not secretly record the conversation or turn it into a test/i);
  assert.match(home, new RegExp(`href="/${route}"`));
  assert.match(sitemap, new RegExp(`heritagecall\\.pagecheckai\\.com/${route}`));
  assert.doesNotMatch(guide, /guaranteed fluency|native-level|perfect pronunciation|repair your relationship/i);
});

test("ships a consent-first family call correction agreement", async () => {
  const route = "heritage-language-family-call-correction-agreement";
  const guide = await readFile(new URL(`${route}/index.html`, dist), "utf8");
  const home = await readFile(new URL("index.html", dist), "utf8");
  const sitemap = await readFile(new URL("sitemap.xml", dist), "utf8");
  assert.match(guide, /Agree on correction before the family call/i);
  assert.match(guide, /correct now, save for later, or skip/);
  assert.match(guide, /one or two reviewed correction targets/i);
  assert.match(guide, /does not judge accent, identity, belonging, fluency/);
  assert.match(guide, /Do not secretly record, transcribe, or score the call/);
  assert.equal((guide.match(/utm_source=seo/g) || []).length, 2);
  assert.match(home, new RegExp(`href="/${route}"`));
  assert.match(sitemap, new RegExp(`heritagecall\\.pagecheckai\\.com/${route}`));
  assert.equal((sitemap.match(/<loc>/g) || []).length, 42);
  assert.doesNotMatch(guide, /guaranteed fluency|native-level|perfect pronunciation|repair your relationship/i);
});

test("ships a structured tutor-session acquisition page", async () => {
  const route = "heritage-language-tutor-conversation-structure";
  const guide = await readFile(new URL(`${route}/index.html`, dist), "utf8");
  const home = await readFile(new URL("index.html", dist), "utf8");
  const sitemap = await readFile(new URL("sitemap.xml", dist), "utf8");
  assert.match(guide, /Turn an open-ended tutor chat into focused speaking practice/);
  assert.match(guide, /one topic and five sentences/i);
  assert.match(guide, /reformulate two answers/i);
  assert.equal((guide.match(/utm_source=seo/g) || []).length, 2);
  assert.match(guide, /trusted speaker/);
  assert.match(guide, /does not translate, score pronunciation, certify proficiency/);
  assert.match(guide, /Do not paste recordings, transcripts, family names/);
  assert.match(home, new RegExp(`href="/${route}"`));
  assert.match(sitemap, new RegExp(`heritagecall\\.pagecheckai\\.com/${route}`));
  assert.doesNotMatch(guide, /guaranteed fluency|native-level|perfect pronunciation|certified translation/i);
});

test("ships a heritage-language conversation topic ladder", async () => {
  const route = "heritage-language-conversation-topic-ladder";
  const guide = await readFile(new URL(`${route}/index.html`, dist), "utf8");
  const home = await readFile(new URL("index.html", dist), "utf8");
  const sitemap = await readFile(new URL("sitemap.xml", dist), "utf8");
  assert.match(guide, /Move beyond the same family-call topics one step at a time/);
  assert.match(guide, /familiar update.*specific detail.*short personal story/is);
  assert.equal((guide.match(/utm_source=seo/g) || []).length, 2);
  assert.match(guide, /trusted speaker/);
  assert.match(guide, /does not translate, assign a level, score pronunciation/);
  assert.match(guide, /Keep the topic ladder de-identified/);
  assert.match(home, new RegExp(`href="/${route}"`));
  assert.match(sitemap, new RegExp(`heritagecall\\.pagecheckai\\.com/${route}`));
  assert.doesNotMatch(guide, /guaranteed fluency|native-level|perfect pronunciation|certified translation/i);
});

test("ships a Turkish heritage family-call practice guide", async () => {
  const route = "turkish-heritage-family-call-practice";
  const guide = await readFile(new URL(`${route}/index.html`, dist), "utf8");
  const home = await readFile(new URL("index.html", dist), "utf8");
  const sitemap = await readFile(new URL("sitemap.xml", dist), "utf8");
  assert.match(guide, /Prepare one manageable Turkish family call/);
  assert.match(guide, /trusted speaker familiar with the family variety/i);
  assert.equal((guide.match(/utm_source=seo/g) || []).length, 2);
  assert.match(guide, /does not translate, choose a standard variety, score pronunciation/);
  assert.match(guide, /Keep family context private/);
  assert.match(home, new RegExp(`href="/${route}"`));
  assert.match(sitemap, new RegExp(`heritagecall\\.pagecheckai\\.com/${route}`));
  assert.doesNotMatch(guide, /guaranteed fluency|native-level|perfect pronunciation|certified translation/i);
});

test("shows the paid deliverable before checkout", async () => {
  const route = "family-call-practice-pack-preview";
  const preview = await readFile(new URL(`${route}/index.html`, dist), "utf8");
  const sitemap = await readFile(new URL("sitemap.xml", dist), "utf8");
  assert.match(preview, /Sample Family Call Practice Pack/);
  assert.match(preview, /Synthetic example/);
  assert.match(preview, /Four-call progression/);
  assert.match(preview, /Phrase verification log/);
  assert.match(preview, /Repair prompts/);
  assert.match(preview, /Post-call reflection/);
  assert.match(preview, /Build a free current plan first/);
  assert.match(preview, /No translation, pronunciation score, proficiency estimate/);
  assert.match(sitemap, new RegExp(`heritagecall\\.pagecheckai\\.com/${route}`));
});
