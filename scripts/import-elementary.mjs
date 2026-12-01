import { readFile, mkdir, writeFile } from "node:fs/promises";
import { loadEnvFile } from "node:process";
import { fileURLToPath } from "node:url";
import { createClient } from "@sanity/client";
try {
  loadEnvFile(fileURLToPath(new URL("../.env", import.meta.url)));
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}
const input = JSON.parse(
  await readFile(
    new URL("../content/elementary.json", import.meta.url),
    "utf8",
  ),
);
const publish = process.argv.includes("--publish");
const replace = process.argv.includes("--replace");
const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset = process.env.NEXT_PUBLIC_SANITY_DATASET;
if (!projectId || !dataset)
  throw new Error("Set the project ID and dataset in the root .env.");
console.log(
  `${publish ? "Import" : "Dry run"}: ${input.pages.length} pages and site settings -> ${projectId}/${dataset}`,
);
if (!publish) process.exit(0);
if (!process.env.SANITY_API_TOKEN)
  throw new Error(
    "Set a server-only SANITY_API_TOKEN with write access. Do not use NEXT_PUBLIC_ or SANITY_STUDIO_ for tokens.",
  );
const client = createClient({
  projectId,
  dataset,
  apiVersion: "2024-01-01",
  useCdn: false,
  token: process.env.SANITY_API_TOKEN,
  perspective: "raw",
});
const existing = await client.fetch(
  '*[_type in ["schoolPage","schoolSettings"]]',
);
await mkdir(new URL("../.tmp/backups/", import.meta.url), { recursive: true });
await writeFile(
  new URL(`../.tmp/backups/elementary-${Date.now()}.json`, import.meta.url),
  JSON.stringify(existing, null, 2),
);
let created = 0,
  updated = 0,
  skipped = 0;
for (const doc of [input.settings, ...input.pages]) {
  const matches = existing.filter(
    (d) =>
      !d._id.startsWith("drafts.") &&
      (doc._type === "schoolSettings"
        ? d._id === doc._id
        : d._type === doc._type && d.slug?.current === doc.slug.current),
  );
  if (matches.length > 1)
    throw new Error(
      `Duplicate URL: ${doc.slug.current}. Resolve it in Studio before importing.`,
    );
  const current = matches[0];
  if (current) {
    if (!replace) {
      skipped++;
      continue;
    }
    if (existing.some((d) => d._id === `drafts.${current._id}`))
      throw new Error(
        `Unpublished edits exist for ${current._id}. Publish or discard them before replacing.`,
      );
    const { _id, ...fields } = doc;
    await client
      .patch(current._id)
      .ifRevisionId(current._rev)
      .set(fields)
      .commit();
    updated++;
  } else {
    if (
      existing.some(
        (d) =>
          d._id.startsWith("drafts.") &&
          d._type === doc._type &&
          (doc._type === "schoolSettings" ||
            d.slug?.current === doc.slug.current),
      )
    )
      throw new Error(
        `A draft already exists for ${doc.title}. Review it in Studio first.`,
      );
    await client.create(doc);
    created++;
  }
}
console.log(
  `Created ${created}; updated ${updated}; preserved ${skipped} existing documents.`,
);
