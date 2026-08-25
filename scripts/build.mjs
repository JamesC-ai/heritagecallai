import { cp, mkdir, rm, writeFile } from "node:fs/promises";

const root = new URL("..", import.meta.url);
const publicDir = new URL("public/", root);
const dist = new URL("dist/", root);
await rm(dist, { recursive: true, force: true });
await mkdir(dist, { recursive: true });
await cp(publicDir, dist, { recursive: true });

const routes = [
  "",
  "support",
  "privacy",
  "terms",
  "talk-to-grandparents-in-heritage-language",
  "heritage-language-family-call-topics",
  "heritage-speaker-speaking-gap-practice",
  "heritage-language-tutor-conversation-structure",
  "heritage-language-conversation-topic-ladder",
  "family-language-clarification-practice",
  "reviewed-heritage-language-phrase-planner",
  "adult-heritage-language-conversation-reflection",
  "cantonese-family-call-practice-plan",
  "hokkien-family-conversation-practice",
  "tagalog-heritage-family-call-practice",
  "polish-heritage-family-conversation",
  "bilingual-family-call-topic-switching",
  "heritage-language-call-with-parents",
  "first-heritage-language-conversation-with-parent",
  "heritage-language-family-call-correction-agreement",
  "family-recipe-heritage-language-call",
  "family-photo-conversation-practice",
  "holiday-family-call-language-practice",
  "family-history-conversation-practice",
  "spanish-heritage-family-call-practice",
  "vietnamese-heritage-family-call-practice",
  "korean-heritage-family-call-practice",
  "arabic-heritage-family-call-practice",
  "hindi-heritage-family-call-practice",
  "french-heritage-family-call-practice",
  "italian-heritage-family-call-practice",
  "greek-heritage-family-call-practice",
  "persian-heritage-family-call-practice",
  "urdu-heritage-family-call-practice",
  "german-heritage-family-call-practice",
  "portuguese-heritage-family-call-practice",
  "japanese-heritage-family-call-practice",
  "mandarin-heritage-family-call-practice",
  "russian-heritage-family-call-practice",
  "turkish-heritage-family-call-practice",
  "heritage-language-weekly-family-call-plan",
  "family-call-practice-pack-preview",
];
for (const route of routes.slice(1)) {
  const target = new URL(`${route}/`, dist);
  await mkdir(target, { recursive: true });
  await cp(new URL(`${route}.html`, publicDir), new URL("index.html", target));
}

const base = "https://heritagecall.pagecheckai.com";
const urls = routes.map((route) => `  <url><loc>${base}/${route}</loc></url>`).join("\n");
await writeFile(new URL("sitemap.xml", dist), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
await writeFile(new URL("robots.txt", dist), `User-agent: *\nAllow: /\nSitemap: ${base}/sitemap.xml\n`);
console.log("Built HeritageCallAI.");
