import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
const requireStudio = createRequire(
  new URL("../studio/package.json", import.meta.url),
);
const { parse } = requireStudio("node-html-parser");
const data = JSON.parse(
  await readFile(
    new URL("../content/elementary.json", import.meta.url),
    "utf8",
  ),
);
const builtOnly = process.argv.includes("--built");
const origin =
  process.argv.find((a) => /^https?:/.test(a)) || "http://localhost:3100";
const buildDir = process.env.NEXT_BUILD_DIR || ".next-validation";
const manifest = JSON.parse(
  await readFile(`${buildDir}/prerender-manifest.json`, "utf8"),
);
const normalize = (s) => s.replace(/\s+/g, " ").trim();
const internalLinks = new Set();
let checked = 0;
function blocks(value, result = []) {
  if (Array.isArray(value)) {
    value.forEach((v) => blocks(v, result));
    return result;
  }
  if (!value || typeof value !== "object") return result;
  if (value._type === "block")
    result.push(value.children.map((c) => c.text || "").join(""));
  else for (const v of Object.values(value)) blocks(v, result);
  return result;
}
for (const page of data.pages) {
  const path = page.slug.current === "home" ? "/" : `/${page.slug.current}`;
  const response = builtOnly ? null : await fetch(new URL(path, origin));
  if (response) assert.equal(response.status, 200, path);
  const html = builtOnly
    ? await readFile(
        `${buildDir}/server/app/${path === "/" ? "index" : path.slice(1)}.html`,
        "utf8",
      )
    : await response.text();
  const dom = parse(html),
    main = dom.querySelector("main");
  assert.ok(main, path);
  assert.equal(main.querySelectorAll("h1").length, 1, `${path}: one h1`);
  assert.equal(main.querySelector("h1").text, page.heading, path);
  const text = normalize(main.text);
  for (const block of blocks(page.sections))
    assert.ok(
      text.includes(normalize(block)),
      `${path}: missing content: ${block.slice(0, 90)}`,
    );
  for (const form of page.forms || []) {
    const iframe = main.querySelector(
      `iframe[title="${form.title.replaceAll('"', "&quot;")}"]`,
    );
    if (form.enabled) {
      assert.ok(iframe, `${path}: missing form`);
      assert.equal(
        new URL(iframe.getAttribute("src")).pathname,
        new URL(form.url).pathname,
      );
    } else {
      assert.ok(!iframe, `${path}: closed form embedded`);
      assert.ok(text.includes(form.statusMessage));
    }
  }
  const canonical = dom.querySelector('link[rel="canonical"]');
  assert.equal(
    new URL(canonical?.getAttribute("href")).href,
    new URL(path, data.settings.siteUrl).href,
    `${path}: canonical`,
  );
  assert.ok(
    !/tarbiyahacademy\.ca|academy@tarbiyah|mostbet|casino|Redirecting Notice/.test(
      html,
    ),
    `${path}: obsolete content`,
  );
  for (const a of dom.querySelectorAll("a[href]")) {
    const href = a.getAttribute("href");
    if (href.startsWith("/")) internalLinks.add(href);
  }
  checked++;
}
for (const href of internalLinks) {
  if (builtOnly) {
    assert.ok(
      manifest.routes[href] || manifest.routes[encodeURI(href)],
      `Unbuilt destination: ${href}`,
    );
  } else {
    const r = await fetch(new URL(href, origin));
    assert.equal(r.status, 200, `Link: ${href}`);
  }
}
for (const path of [
  "/financial-aid",
  "/practice-page",
  "/academystaffapplication",
  "/academy-staffresources",
  "/no-such-page",
]) {
  if (builtOnly) assert.ok(!manifest.routes[path], `Obsolete route: ${path}`);
  else assert.equal((await fetch(new URL(path, origin))).status, 404, path);
}
if (builtOnly) {
  const routes = JSON.parse(
    await readFile(`${buildDir}/routes-manifest.json`, "utf8"),
  );
  assert.ok(
    routes.redirects.some(
      (r) =>
        r.source === "/about" &&
        r.destination === "/overview" &&
        r.statusCode === 308,
    ),
  );
} else {
  const redirect = await fetch(new URL("/about", origin), {
    redirect: "manual",
  });
  assert.equal(redirect.status, 308);
  assert.equal(redirect.headers.get("location"), "/overview");
}
const sitemap = builtOnly
  ? await readFile(`${buildDir}/server/app/sitemap.xml.body`, "utf8")
  : await (await fetch(new URL("/sitemap.xml", origin))).text();
for (const page of data.pages) {
  const path = page.slug.current === "home" ? "/" : `/${page.slug.current}`;
  const url = new URL(path, data.settings.siteUrl).href;
  assert.equal(
    sitemap.includes(`<loc>${url}</loc>`),
    !page.noIndex,
    `Sitemap: ${path}`,
  );
}
console.log(
  `Passed (${builtOnly ? "generated HTML" : "HTTP"}): ${checked} pages, ${internalLinks.size} internal links, source copy, forms, metadata, sitemap, redirect and removed routes.`,
);
