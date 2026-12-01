# Tarbiyah Elementary migration

The source is `website-content.md`, extracted from tarbiyah.ca on November 17, 2026. The working input in `content/elementary-source.json` contains its relevant page copy and form destinations, with extraction boilerplate removed. `content/elementary.json` is the generated import payload and an explicitly enabled offline validation snapshot. Production reads published content from Sanity.

## Implemented

- Published 45 pages and the site settings singleton to `7yz81etf / production`: 44 relevant source pages plus a Programs index assembled from the source navigation.
- Read back every published page and settings document and confirmed an exact match with the import payload. The published IDs are recorded in `content/published-record.json`.
- Reused the site's colors, typography, backgrounds, title styling, hero styling, testimonial carousel, and Jotform integration. Existing fonts are served locally.
- Added editable page sections, rich text, tables, cards, testimonials, forms, navigation, footer, SEO, logo, favicon, and image fields in Studio.
- Preserved source URLs, including the Unicode article slug. `/about` redirects permanently to `/overview`. Academy-only routes, schemas, hardcoded fallbacks, analytics identifiers, and branding references were removed.
- Published content is revalidated every 60 seconds. Newly published page slugs work without a frontend code change.
- Source-provided Jotform embeds retain their own submission/thank-you flow. Messages are accepted only from the embedded frame and an allowed Jotform origin. No forms were submitted during validation.

## Source omissions and review items

- No Elementary logo, photos, or favicon assets were supplied. CMS image fields are ready; the site currently uses the school name in the header/footer and does not show Academy photos.
- The source has no usable contact-form or mailing-list submission endpoint. Those forms are not fabricated. Contact email and telephone links are available. Site settings include an optional approved mailing-list form field.
- `/k-prep-admission/` and `/policies-procedures` returned 404 in the source crawl. Their broken destinations were removed; K Prep's Register Now wording remains as text. No policy or admission copy was invented. The absent author archive was also unlinked.
- Summer Camp Registration and Open House Registration were explicitly unavailable in the source. Their original notices are shown, and their embeds are disabled in Studio.
- The source uses two school-tour form IDs (`251663874695271` and `260135191797260`) and two volunteer form IDs (`42507484351454` and `260844682444261`). Each original destination is preserved; confirm which should remain current.
- Admission Policy says preschool starts at 2.5 years; the Preschool page says the child must be 3 before December 31. Both are preserved verbatim pending an editorial decision.
- Source dates and pricing, including past summer camps and soccer deadlines, remain unchanged. Review their currency before launching.
- Removed the unrelated casino-link block, repeated Academy redirect notices, empty Practice Page, Academy staff application/resources pages, and Academy contact hours/email. The Summer Camp's explicit sister-school attribution to Tarbiyah Academy is relevant source copy and remains.
- The crawl reported 47 successful pages and 97 failures, mostly malformed index/policy URLs. Image/PDF text was outside its scope. The calendar remains linked to the original PDF; migrate that file before decommissioning the old WordPress uploads host.

## Configuration and editing

The root `.env` is authoritative for `NEXT_PUBLIC_SANITY_PROJECT_ID` and `NEXT_PUBLIC_SANITY_DATASET`. Studio's npm scripts load these same values and reject conflicting Studio variables. Read tokens, if needed for a private dataset, use the server-only `SANITY_READ_TOKEN`. Import tokens use `SANITY_API_TOKEN`; neither belongs in a public environment variable.

Run Studio with `npm --prefix studio run dev`. Edit site-wide content under **Site settings** and page content under **Pages**, then publish. The homepage uses the reserved slug `home`; other slugs become website paths. Navigation destinations can be edited independently, so update links when changing a page URL.

`npm run content:prepare` regenerates the import payload from the extracted source. It does not write to Sanity. `npm run content:import` is a dry run. To import into the configured dataset, supply a server-only write token and run `npm run content:import -- --publish`. Existing documents are preserved unless `--replace` is explicitly added. Replacement uses revision guards and stops for unpublished drafts. A local backup is written before importing.

## Validation

- Exact word-count comparison across all 44 source pages, rich-text annotation integrity, all internal destinations, and the Open House schedule table.
- Frontend TypeScript and ESLint; production build using the verified content snapshot.
- Studio TypeScript, schema validation (zero errors/warnings), schema extraction, and Studio production build.
- Generated HTML checks cover all 45 pages, visible rich-text copy, forms, canonical metadata, sitemap, redirects, and absence of obsolete routes.
- Browser interaction and live HTTP checks remain unverified: the browser preview failed to attach, desktop browser access timed out, and the workspace blocks localhost HTTP requests. External forms were not submitted.

Useful commands:

```text
node scripts/verify-content.mjs
npm run typecheck
npm run lint
npm --prefix studio run schema:validate
npm --prefix studio run build
```

For offline build checks in PowerShell:

```powershell
$env:SANITY_OFFLINE = '1'
$env:NEXT_BUILD_DIR = '.next-validation'
npm run build
node scripts/verify-elementary.mjs --built
```

Do not set `SANITY_OFFLINE` or `NEXT_BUILD_DIR` in production. With a running server and network access, run `npm run verify -- http://localhost:3100` for HTTP checks.

## Deployment still required

1. Deploy the local schema from a machine with access to Sanity: `npm --prefix studio run schema:deploy`. The attempted deployment failed with `getaddrinfo ENOTFOUND api.sanity.io`. Content publication succeeded through the connected account, but remote schema deployment did not.
2. Deploy the Studio with `npm --prefix studio run deploy`, selecting the intended Elementary Studio hostname when prompted. Automatic remote-version updates are disabled so builds use the installed, locked version.
3. Deploy the frontend using the existing Netlify configuration. Set the Elementary project/dataset in the hosting environment, remove inherited Academy variables, and rebuild. No frontend deployment or domain change was performed.
4. Verify the live site, mobile navigation, Jotform submissions, and calendar download after deployment; add approved missing assets/endpoints and resolve the source conflicts above.
