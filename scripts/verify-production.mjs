import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import nextEnv from "@next/env";
import { createClient } from "@sanity/client";

// Run after `npm run build` with `npm start -- --port 3100` in another terminal.
const origin = process.argv[2] || process.env.TEST_ORIGIN || "http://localhost:3100";
nextEnv.loadEnvConfig(process.cwd(), false, { info() {}, error() {} });
const client = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || process.env.VITE_SANITY_PROJECT_ID,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || process.env.VITE_SANITY_DATASET || "production",
  apiVersion: "2024-01-01",
  useCdn: false,
  perspective: "published",
  token: process.env.SANITY_API_TOKEN || process.env.VITE_SANITY_TOKEN,
});

const normalize = (text) => text.replace(/\s+/g, " ").trim();
const decode = (text) => text.replace(/&(?:amp|lt|gt|quot|apos|#x27|#39);/g, (entity) => ({
  "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&apos;": "'", "&#x27;": "'", "&#39;": "'",
})[entity]);
async function page(path, expected = 200) {
  const response = await fetch(new URL(path, origin));
  assert.equal(response.status, expected, `${path}: HTTP status`);
  return response.text();
}

const manifest = JSON.parse(await readFile(".next/prerender-manifest.json", "utf8"));
const routes = Object.keys(manifest.routes).filter((path) => path !== "/_not-found");
for (const path of routes) await page(path);
const listing = await page("/careers");
const sitemap = await page("/sitemap.xml");
const roles = await client.fetch(`*[_type == "careerRole"]{
  _id, "slug": coalesce(slug.current, _id), title, type, location, description,
  responsibilities, requirements, infoCards,
  scheduleBlocks[_type == "scheduleBlockProgramOptions"]{
    blockTitle, intro,
    options[]{title, fee, details[]{label, value},
      scheduleTables[]{title, columns[]{heading}, dataRows[]{cells[]{value}}}
    }
  },
  "formSlug": applicationFormPage->slug.current
}`).catch((error) => { throw new Error(`CMS verification failed: ${error.code || "request error"}`); });
assert.equal(new Set(roles.map((role) => role.slug)).size, roles.length, "Unique role URLs");
for (const role of roles) {
  const path = `/careers/${encodeURIComponent(role.slug)}`;
  assert.ok(listing.includes(`href="${path}"`), `${role.title}: listing link`);
  assert.ok(sitemap.includes(path), `${role.title}: sitemap entry`);
  const html = await page(path);
  const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1];
  assert.ok(main, `${role.title}: server-rendered main content`);
  const visible = normalize(decode(main.replace(/<[^>]+>/g, " ")));
  const details = [role.title, role.type, role.location, role.description,
    ...(role.responsibilities || []), ...(role.requirements || []),
    ...(role.infoCards || []).flatMap((card) => [card.title, card.text])];
  const scheduleText = (value) => {
    if (typeof value === "string") return [value];
    return value && typeof value === "object" ? Object.values(value).flatMap(scheduleText) : [];
  };
  details.push(...scheduleText(role.scheduleBlocks));
  for (const detail of details.filter(Boolean)) {
    assert.ok(visible.includes(normalize(detail)), `${role.title}: missing detail ${detail}`);
  }
  assert.ok(html.includes(`rel="canonical" href="https://tarbiyahacademy.ca${path}"`), `${role.title}: canonical`);
  assert.ok(html.includes(`property="og:url" content="https://tarbiyahacademy.ca${path}"`), `${role.title}: share metadata`);
  if (role.formSlug) assert.ok(main.includes(`href="/forms/${role.formSlug}"`), `${role.title}: application link`);
}
await page("/careers/nonexistent-role-verification", 404);
console.log(`Passed: ${routes.length} prerendered routes, ${roles.length} CMS job pages with full details, canonical/share metadata, application links, sitemap entries, and unknown-job 404.`);
