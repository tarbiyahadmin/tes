import { readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { createHash } from "node:crypto";

const requireStudio = createRequire(
  new URL("../studio/package.json", import.meta.url),
);
const { markdownToPortableText } = requireStudio("@portabletext/markdown");
const MarkdownIt = requireStudio("markdown-it");
const markdownParser = new MarkdownIt();
const plainHeading = (text) =>
  markdownParser
    .parseInline(text, {})[0]
    .children.map((t) =>
      t.type === "text" || t.type === "code_inline" ? t.content : "",
    )
    .join("");
const source = JSON.parse(
  await readFile(
    new URL("../content/elementary-source.json", import.meta.url),
    "utf8",
  ),
);
const key = (text) =>
  createHash("sha256").update(text).digest("hex").slice(0, 16);
const paths = new Set(
  source.pages.map((p) => (p.slug === "home" ? "/" : `/${p.slug}`)),
);
paths.add("/programs");
const missingLinks = new Set();

export function normalizeLink(href) {
  if (!href || !/^(https?:\/\/|mailto:|tel:|\/(?!\/)|#)/i.test(href))
    return undefined;
  if (!/^https?:/.test(href)) return href;
  const url = new URL(href);
  if (!["tarbiyah.ca", "www.tarbiyah.ca"].includes(url.hostname)) return href;
  const path = decodeURIComponent(url.pathname).replace(/\/$/, "") || "/";
  if (path.startsWith("/wp-content/")) return href;
  if (!paths.has(path)) {
    missingLinks.add(href);
    return undefined;
  }
  return path + url.search + url.hash;
}

export function toBlocks(markdown) {
  const blocks = markdownToPortableText(markdown, {
    types: {
      table: ({ context, value }) => ({
        _type: "table",
        _key: context.keyGenerator(),
        rows: value.rows,
        headerRows: value.headerRows,
      }),
      "horizontal-rule": ({ context }) => ({
        _type: "horizontal-rule",
        _key: context.keyGenerator(),
      }),
    },
  });
  for (const block of blocks) {
    if (block._type === "block") {
      // The document owns h1. Source heading levels are retained below it.
      if (block.style === "h1") block.style = "h2";
      for (const mark of block.markDefs ?? []) {
        if (mark._type === "link") {
          const href = normalizeLink(mark.href);
          if (href) mark.href = href;
          else {
            for (const child of block.children)
              child.marks = child.marks?.filter((m) => m !== mark._key);
            block.markDefs = block.markDefs.filter((m) => m !== mark);
          }
        }
      }
      // Some source HTML formatting produces orphan marks. Preserve the text,
      // keeping only supported decorators and actual link annotations.
      const validMarks = new Set([
        "strong",
        "em",
        "code",
        "strike-through",
        ...(block.markDefs || []).map((m) => m._key),
      ]);
      for (const child of block.children)
        child.marks = (child.marks || []).filter((m) => validMarks.has(m));
    }
    if (!["block", "table", "horizontal-rule"].includes(block._type))
      throw new Error(`Unsupported source block: ${block._type}`);
  }
  // Keep annotation keys and span references together; only stabilize random keys by mapping.
  const keys = new Map();
  let n = 0;
  const serialized = JSON.stringify(blocks, (k, v) => {
    if (k === "_key") {
      if (!keys.has(v)) keys.set(v, key(`${markdown}:${n++}`));
      return keys.get(v);
    }
    return v;
  });
  return JSON.parse(serialized, (k, v) =>
    k === "marks" && Array.isArray(v) ? v.map((m) => keys.get(m) || m) : v,
  );
}

function section(body, heading, layout = "text") {
  return {
    _type: "schoolSection",
    _key: key(`${heading}:${body}`),
    heading,
    layout,
    body: toBlocks(body),
  };
}
function sections(markdown) {
  const chunks = markdown.split(/(?=^#### )/m);
  return chunks
    .filter((s) => s.trim())
    .map((s) => {
      const heading = s.match(/^#### (.*)\n/)?.[1];
      const result = section(
        heading ? s.replace(/^#### .*\n/, "").trim() : s.trim(),
        heading ? plainHeading(heading) : undefined,
      );
      const headingLink = heading?.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (headingLink) result.headingLink = normalizeLink(headingLink[2]);
      return result;
    });
}
const documents = source.pages.map((p) => {
  let markdown = p.markdown;
  let heading = p.title;
  const firstHeading = markdown.match(/^#{1,6} ([^\n]+)\n/);
  if (firstHeading && p.slug !== "home" && p.slug !== "blog") {
    heading = plainHeading(firstHeading[1]);
    markdown = markdown.slice(firstHeading[0].length).trim();
  }
  const doc = {
    _type: "schoolPage",
    title: p.title,
    heading,
    slug: { _type: "slug", current: p.slug },
    sourceUrl: p.sourceUrl,
    sections: sections(markdown),
    forms: p.embeds.map((e) => ({
      _type: "schoolForm",
      _key: key(e.id),
      title: e.title,
      url: e.url,
      statusMessage: e.unavailable,
      enabled: !e.unavailable,
    })),
    seoTitle: p.title,
    noIndex: !!p.embeds.length && !markdown.replace(/^#{1,6} .*$/gm, "").trim(),
    sourceFile: source.sourceFile,
  };
  if (p.slug === "home") {
    doc.heading = "Registration Is Now Open";
    doc.hero = {
      _type: "schoolHero",
      eyebrow: "PreK – Grade 8",
      subtitle: "Enroll your child now, limited spots are available",
      links: [
        {
          _type: "schoolLink",
          _key: "admission",
          label: "KNOW MORE",
          to: "/online-admission",
        },
      ],
    };
    const intro = markdown.slice(markdown.indexOf("#### Welcome"));
    doc.sections = sections(intro);
    const why = doc.sections.find((s) => s.heading === "Why Tarbiyah?");
    const whySource = intro
      .split("#### Why Tarbiyah?")[1]
      .split("#### Testimonials")[0];
    why.layout = "cards";
    why.items = whySource
      .split(/^###### /m)
      .slice(1)
      .map((s) => {
        const [title, ...rest] = s.split("\n");
        return {
          _type: "schoolCard",
          _key: key(title),
          title,
          body: toBlocks(rest.join("\n").trim()),
        };
      });
    delete why.body;
    const testimonials = doc.sections.find((s) => s.heading === "Testimonials");
    testimonials.layout = "testimonials";
    testimonials.testimonials = intro
      .split("#### Testimonials")[1]
      .split(/^###### /m)
      .slice(1)
      .map((s) => {
        const [name, ...rest] = s.split("\n");
        return {
          _type: "schoolTestimonial",
          _key: key(name),
          name,
          quote: rest.join("\n").trim(),
        };
      });
    delete testimonials.body;
    const slides = markdown
      .slice(0, markdown.indexOf("#### Welcome"))
      .split(/^- /m)
      .slice(2);
    const slideSection = {
      _type: "schoolSection",
      _key: "curriculum-highlights",
      layout: "cards",
      items: slides.map((s) => {
        const [title, ...rest] = s.split("\n");
        return {
          _type: "schoolCard",
          _key: key(title),
          title,
          body: toBlocks(rest.join("\n").trim()),
        };
      }),
    };
    doc.sections.splice(1, 0, slideSection);
  }
  return doc;
});

function link(label, to) {
  return { _type: "schoolLink", _key: key(label + to), label, to };
}
const nav = [];
for (const line of source.headerMarkdown.split("\n")) {
  const m = line.match(/^( *)(?:- )\[([^\]]+)\]\(([^)]+)\)/);
  if (m) {
    const to = normalizeLink(m[3]);
    if (!to || /^(mailto|tel):/.test(to)) continue;
    if (m[1].length && nav.length) nav.at(-1).children.push(link(m[2], to));
    else nav.push({ ...link(m[2], to), _type: "schoolNav", children: [] });
  } else {
    const group = line.match(/^- ([^\[]\S.*)$/);
    if (group)
      nav.push({ ...link(group[1], ""), _type: "schoolNav", children: [] });
  }
}
const footerGroups = source.footerMarkdown
  .split(/^###### /m)
  .slice(1)
  .filter((s) => !s.startsWith("Signup") && !s.startsWith("Contact"))
  .map((s) => {
    const [title, ...lines] = s.split("\n");
    return {
      _type: "schoolFooterGroup",
      _key: key(title),
      title,
      links: lines.flatMap((line) => {
        const m = line.match(/^- \[([^\]]+)\]\(([^)]+)\)/);
        if (m) {
          const to = normalizeLink(m[2]);
          return to ? [link(m[1], to)] : [];
        }
        return line === "- Elementary"
          ? [link("Elementary", "/curriculum")]
          : [];
      }),
    };
  });
const settings = {
  _id: "schoolSettings",
  _type: "schoolSettings",
  title: "Tarbiyah Elementary School",
  siteUrl: "https://tarbiyah.ca",
  description:
    "Nurturing students to academic and spiritual success with integrated Islamic education",
  navLinks: nav,
  footerGroups,
  footerTagline: "Stay updated with Tarbiyah Elementary School",
  contactHeading: "Contact Details",
  phone: "289-270-5306",
  email: "admin@tarbiyah.ca",
  address: "89 Ontario, Street North Milton, L9T 2T2, ON, Canada",
  copyright: "© Copyright 2026 Tarbiyah Elementary All Right Reserved.",
  footerCredits: toBlocks(
    "Designed & Developed by Global Dezigns ( [Website Development Company](https://www.globaldezigns.com/))",
  ),
};
const programLinks = nav.find((n) => n.label === "Programs").children;
documents.push({
  _type: "schoolPage",
  title: "Programs",
  heading: "Programs",
  slug: { _type: "slug", current: "programs" },
  sourceFile: source.sourceFile,
  sections: [
    {
      _type: "schoolSection",
      _key: "programs",
      layout: "cards",
      items: programLinks.map((l) => ({
        _type: "schoolCard",
        _key: l._key,
        title: l.label,
        links: [l],
      })),
    },
  ],
});

const result = {
  source: { file: source.sourceFile, extractedAt: source.sourceExtractedAt },
  settings,
  pages: documents,
};
await writeFile(
  new URL("../content/elementary.json", import.meta.url),
  JSON.stringify(result, null, 2) + "\n",
);
await writeFile(
  new URL("../content/migration-audit.json", import.meta.url),
  JSON.stringify(
    {
      pageCount: documents.length,
      excludedPages: source.excludedPages,
      missingLinks: [...missingLinks],
      formCount: documents.flatMap((d) => d.forms || []).length,
      unavailableForms: documents.flatMap((d) =>
        (d.forms || [])
          .filter((f) => !f.enabled)
          .map((f) => ({
            page: d.slug.current,
            url: f.url,
            message: f.statusMessage,
          })),
      ),
    },
    null,
    2,
  ) + "\n",
);
console.log(`Prepared ${documents.length} CMS pages and site settings.`);
