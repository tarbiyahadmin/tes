import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
const requireStudio = createRequire(
  new URL("../studio/package.json", import.meta.url),
);
const MarkdownIt = requireStudio("markdown-it");
const parser = new MarkdownIt();
const source = JSON.parse(
  await readFile(
    new URL("../content/elementary-source.json", import.meta.url),
    "utf8",
  ),
);
const data = JSON.parse(
  await readFile(
    new URL("../content/elementary.json", import.meta.url),
    "utf8",
  ),
);
const words = (text) =>
  text.match(/[\p{L}\p{N}]+(?:['’\-][\p{L}\p{N}]+)*/gu) || [];
const counts = (text) => {
  const result = new Map();
  for (const word of words(text)) result.set(word, (result.get(word) || 0) + 1);
  return result;
};
function markdownText(markdown) {
  return parser
    .parse(markdown, {})
    .filter((t) => t.type === "inline")
    .flatMap((t) =>
      (t.children || [])
        .filter((c) => ["text", "code_inline"].includes(c.type))
        .map((c) => c.content),
    )
    .join(" ");
}
function portableText(blocks = []) {
  return blocks
    .map((b) =>
      b._type === "block"
        ? b.children.map((c) => c.text || "").join("")
        : b._type === "table"
          ? b.rows
              .flatMap((r) => r.cells.map((c) => portableText(c.value)))
              .join(" ")
          : "",
    )
    .join(" ");
}
const errors = [];
for (const page of source.pages) {
  const doc = data.pages.find((p) => p.slug.current === page.slug);
  assert.ok(doc, page.slug);
  let text = "";
  if (page.slug === "home")
    text = [
      doc.heading,
      doc.hero.eyebrow,
      doc.hero.subtitle,
      ...doc.hero.links.map((l) => l.label),
    ].join(" ");
  else if (/^#{1,6} [^\n]+\n/.test(page.markdown) && page.slug !== "blog")
    text = doc.heading;
  for (const s of doc.sections) {
    text +=
      " " +
      [
        s.heading || "",
        portableText(s.body),
        ...(s.items || []).map((i) => i.title + " " + portableText(i.body)),
        ...(s.testimonials || []).map((t) => t.name + " " + t.quote),
      ].join(" ");
  }
  const expected = counts(markdownText(page.markdown)),
    actual = counts(text);
  const diff = [...new Set([...expected.keys(), ...actual.keys()])]
    .filter((w) => expected.get(w) !== actual.get(w))
    .map((w) => `${w}: ${expected.get(w) || 0} -> ${actual.get(w) || 0}`);
  if (diff.length) errors.push({ page: page.slug, diff });
  const check = (value) => {
    if (Array.isArray(value)) {
      for (const v of value) check(v);
      return;
    }
    if (!value || typeof value !== "object") return;
    if (value._type === "block") {
      const annotations = new Set(value.markDefs?.map((m) => m._key));
      for (const c of value.children)
        for (const mark of c.marks || [])
          assert.ok(
            ["strong", "em", "code", "strike-through"].includes(mark) ||
              annotations.has(mark),
            `Missing annotation in ${page.slug}`,
          );
    }
    for (const v of Object.values(value)) check(v);
  };
  check(doc);
}
assert.deepEqual(
  errors,
  [],
  "Source copy changed or disappeared during conversion",
);
assert.equal(
  new Set(data.pages.map((p) => p.slug.current)).size,
  data.pages.length,
);
const publishedPaths = new Set(
  data.pages.map((p) =>
    p.slug.current === "home" ? "/" : `/${p.slug.current}`,
  ),
);
function links(value) {
  if (Array.isArray(value)) return value.forEach(links);
  if (!value || typeof value !== "object") return;
  for (const [k, v] of Object.entries(value)) {
    if (
      ["to", "href", "headingLink"].includes(k) &&
      typeof v === "string" &&
      v.startsWith("/")
    )
      assert.ok(
        publishedPaths.has(v.split(/[?#]/)[0]),
        `Broken internal link: ${v}`,
      );
    else links(v);
  }
}
links(data);
const table = data.pages
  .find((p) => p.slug.current === "open-house")
  .sections.flatMap((s) => s.body || [])
  .find((b) => b._type === "table");
assert.equal(table.rows.length, 4, "Open house schedule rows");
assert.ok(
  !JSON.stringify(data).match(
    /casino|mostbet|academy@|tarbiyahacademy\.ca|Redirecting Notice/i,
  ),
);
console.log(
  `Verified exact word counts for ${source.pages.length} source pages, all internal links, rich-text annotations and schedule tables.`,
);
