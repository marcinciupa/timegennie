# TimeGennie: what to do after `new-app.mjs`

Made from the skeleton on 2026-11-29.

**Done on 29.11.2026:** step 2 as a first proposal for Marcin (TimeGennie's tokens, the three fonts in both layouts,
`npm run sync`), the product's research and era data (`docs/`, `apps/app/src/lib/eras/`), `CLAUDE.md`, the `apps.json`
entry (`theme`, `specific`), `lessons.mjs --check timegennie` (42 hits come from the skeleton itself). Still open:
everything else below, and Marcin's look at the design system, the name of the currency and the mascot.

Delete this file once the list is done. Not sure how to do something? Look at how the siblings did it first (../CLAUDE.md), then do it TimeGennie's own way.

1. The product: rewrite `apps/app/src/lib/product.ts` (picks → the edit prompt, names, tabs, sample) and add the
   product's own pages and modules; list them in ../apps.json `specific`.
2. The look (Marcin): TimeGennie's own palette, fonts and page pattern in `design-system/tokens` (the skeleton's are a
   neutral starter), the title and text fonts in both layouts (`--font-title`, `--font-text`), then
   `cd design-system && npm ci && npm run sync`.
3. Brand: logo and icon in `brand/` (no mascot: the dot speaks, Marcin 03.12.2026); replace the gray placeholders in `apps/*/public` (icons,
   `og.png`), `apps/*/src/app/{icon,apple-icon}.png`, `favicon.ico` and the email mark (`lib/email/mark.ts`).
4. Words: the landing (`apps/web/src/app/page.tsx`, the layout's metadata, `about`), the looks catalog
   (`apps/app/src/lib/effects.ts` and its copy `apps/web/src/effects.ts`, `apps/web/src/seo.ts`), legal texts.
5. Copy `.env.example` to `.env` and fill it (new NEXTAUTH_SECRET, Stripe, deAPI key, EMAIL_*). Never commit `.env`.
6. Ports: web 3701, app 3702, db 5493, dev 3208/3218 (docker-compose.yml).
7. `docker compose up --build`, sign in with the dev magic link, make one picture.
8. Run the checks (`npx tsc --noEmit` in apps/app and apps/web), make the first commit, create the GitHub repo, set
   `repo` in ../apps.json.
9. Family: `eventFiles` and `catalogs` in ../apps.json, then `node scripts/install-hooks.mjs` and
   `node scripts/catalog.mjs`. Ideas for the first looks: ../core/CATALOG.md and the retros in ../drops/, translated
   into TimeGennie's world (../METODA.md, "Odpowiedniki").
10. Mobile: first version in `apps/mobile` (01.12.2026, see its README): the five tabs, the Timeline, data from
    `api/mobile/timeline`. Still open there: the real Develop pipeline, magic-link sign-in, the review round.
11. First version running: `node scripts/lessons.mjs --check timegennie` (the family's known mistakes), then the five
    review agents (reviews/briefs/, ../CLAUDE.md "A new app"); every finding goes to reviews/lessons.json.
