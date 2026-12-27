# AGENTS.md

This file provides guidance to AI coding agents (Claude Code, Mistral, etc.) when working with code in this repository.

## What this is

"Middag" (Swedish for "dinner") is a self-hostable SvelteKit app: a recipe collection, weekly dinner planner, and grocery shopping list generator. There is no backend or database — the weekly menu and all recipes are hardcoded/checked into the repo. Live version: https://alexanderczigler.github.io/recept/ (deployed from `gh-pages`).

## Commands

```shell
fnm use && npm install       # node version pinned in .nvmrc (26, read by fnm), engine-strict in .npmrc
npm run dev -- --open        # dev server
npm run build                # production build (adapter-static) -> ./build
npm run preview              # preview the production build
npm run check                # svelte-kit sync + svelte-check (type checking)
npm run check:watch          # same, in watch mode
npm run lint                 # prettier --check . && eslint .
npm run format                # prettier --write .
npm run test                 # vitest run (single run)
npm run test:unit            # vitest (watch mode)
npm run generate             # regenerate src/lib/types/recipes.ts from src/lib/recipes/*.json
npm run smoke-test           # lint + build + test
```

If `node`/`npm`/`npx` aren't found in a non-interactive shell, fnm isn't loaded: prefix commands with `eval "$(fnm env)" && fnm use &&`.

Run a single test file with `npx vitest run path/to/file.test.ts`. Test files live alongside source, matched by `src/**/*.{test,spec}.{js,ts}` (vite.config.ts), e.g. `src/lib/getStaples.test.ts`.

CI (`.github/workflows/smoke-test.yaml`) runs `npm run lint`, `npm run build` and `npm run test` on every PR. Pushes to `main` (`.github/workflows/deploy.yaml`) run `npm run generate`, `npm run lint` and `npm run build`, then force-push the `build/` output to the `gh-pages` branch. That keeps the deployed site correct, but the regenerated `recipes.ts` is never committed back to `main` — so whenever a recipe is added, renamed or removed, run `npm run generate` and commit the updated `src/lib/types/recipes.ts` together with the recipe. Otherwise the checked-in slug union goes stale and `npm run check` fails as soon as `getMenu.ts` references the new slug.

## Commit messages

Commit after each logical change (one commit per change, don't batch unrelated changes). Push recipe and menu changes (the two common tasks below) when they're done; push other changes when it makes sense. Every push to `main` deploys the live site.

Use context-based commits, not conventional commits (`feat:`/`fix:`/`chore:`). Prefix with the area touched, e.g.:

```
recipes: add wallenbergare
menu: plan week
shoppingList: fix pantry dedupe
```

## Common task: add a recipe from a URL

A frequent request is "add this recipe" with a link (typically ica.se or koket.se). Workflow:

1. Fetch the page and adapt its recipe to this repo's schema (see the recipe JSON schema below) — translate/normalize units to the `Unit` union in `src/lib/types/unit.ts`, split staple items (salt, oil, spices) into `pantry` rather than `ingredients`, and write instructions in Swedish (translate if the source isn't).
   Use these ingredient names and units so the shopping list can add up quantities across recipes:
   - Onion is always `Lök` (never `Gul lök`).
   - Passerade and krossade tomater are always `förp`, never grams: they're sold in 390 g packs, so 390–400 g = 1 förp (round larger amounts up, e.g. 500 g = 2 förp).
   - Dried spices (gurkmeja, spiskummin, cayennepeppar, mald koriander, senapsfrön, ...) go in `pantry`, never `ingredients`, even when the source gives an amount. Put the amount in the instruction step instead, e.g. "Tillsätt 1 tsk gurkmeja och 1 krm cayennepeppar".
   - Buljongtärningar (e.g. `Grönsaksbuljongtärning`, `Fiskbuljongtärning`) go in `sides`, not `ingredients` or `pantry`, so the shopping list shows them without a unit. Put the amount in the instruction step instead, e.g. "Smula ner 1 grönsaksbuljongtärning".
   - Within one recipe, `pantry` and `sides` items must each be unique: the recipe page keys its `{#each}` blocks on those values, and a duplicate breaks the prerender in `npm run build`.
2. Pick a slug (lowercase kebab-case from the Swedish title, keeping å/ä/ö, e.g. `färdiga-köttbullar-med-mos`) and check it's not already taken — list `src/lib/recipes/` and make sure no file of that name (or an obvious near-duplicate recipe) already exists. Slugs almost never change once added, so this is a quick sanity check, not a big deal either way.
3. Create `src/lib/recipes/<slug>.json`, then run `npm run generate` and include the updated `src/lib/types/recipes.ts` in the same commit (see Commands above). If you can't run shell commands, say so in your reply so the user can run it — don't hand-edit `recipes.ts`.
4. If you can run shell commands, run `npm run format` (Prettier checks the recipe JSON too), then `npm run lint` and `npm run test`. If not, skip — CI will catch issues on push.
5. Commit with a context-based message, e.g. `recipes: add wallenbergare`, and push.

## Common task: plan the menu

Requests like "planera in X på söndag" edit `MENU` in `src/lib/getMenu.ts`:

1. Keep the previous 10 days (today minus 10 through yesterday) plus today and all future dates; remove anything older. Then add the new ones. The past days show up under "Tidigare" on the menu page; the shopping list ignores them.
2. Match the request to an existing slug in `src/lib/recipes/`. If several recipes fit (e.g. two curry dishes), pick the closest and mention the alternatives in your reply.
   To cook a double batch (e.g. for leftovers), list the same slug twice on that day, e.g. `['palak-paneer', 'palak-paneer']`. The shopping list counts every listed recipe, so the quantities double, and the start page shows the recipe once with a count.
3. Run `npm run check` (it validates the slugs against `recipes.ts`), commit as `menu: plan week`, and push.

## Architecture

- **Data model, not a CMS.** All content lives in source:
  - `src/lib/getMenu.ts` — the weekly plan, a hardcoded `Menu` object (`{ [isoDate: string]: slug[] }`, one or more recipe slugs per day).
  - `src/lib/getStaples.ts` — a fixed list of household items (fruit, nuts, dairy, detergent, ...) that's always shown last on the shopping list under "Alltid hemma", regardless of the menu. Keep `STAPLES` in alphabetical order (Swedish collation, so Å, Ä, Ö come last).
  - `src/lib/recipes/<slug>.json` — one file per recipe, slug = filename without `.json`. Instructions are written in Swedish, matching the rest of the UI text. Schema:
    ```json
    {
      "title": "Human-readable title",
      "ingredients": [{ "name": "Ingredient name", "quantity": 1, "unit": "dl" }],
      "instructions": ["Step 1 in Swedish.", "Step 2 in Swedish."],
      "sides": ["pasta"],
      "pantry": ["Salt", "Olivolja"]
    }
    ```
    `ingredients` are measured items (quantity + unit); `pantry` is staples used but not measured (salt, oil, spices); `sides` are optional serving suggestions.
  - `docs/recipe-instruction-fixes.md` is a checklist of known errors in recipe instructions. When fixing one, tick its box in the same commit. Some items are marked **Decision needed**: ask the user about those instead of guessing.
  - `src/lib/getRecipes.ts` loads every recipe JSON via `import.meta.glob`; the slug is `module.default.slug` or falls back to the filename.
- **Two different `Recipe` types — do not confuse them:**
  - `src/lib/types/recipe.ts` — the recipe **object** shape (ingredients, instructions, slug, title, ...).
  - `src/lib/types/recipes.ts` — an **auto-generated** union of every recipe slug string (e.g. `'daal' | 'pokebowl' | ...`), used by `Menu` in `src/lib/types/menu.ts` so editors get slug typeahead/validation in `getMenu.ts`.
  - After adding/renaming/removing a recipe JSON file, run `npm run generate` (regenerates `recipes.ts` via `scripts/generateRecipeTypes.js`) — never hand-edit that file.
- **Routes** (SvelteKit, fully prerendered — `prerender = true` and `trailingSlash = 'always'` set globally in `src/routes/+layout.ts`, static adapter with `404.html` fallback):
  - `/` — weekly menu: today's dinner ("Ikväll"), upcoming days, and past days folded under "Tidigare", split by comparing `Menu` dates with the current date.
  - `/recipe` — full recipe index; `/recipe/[slug]` — single recipe detail (`entries()` in `+page.ts` enumerates all slugs for prerendering).
  - `/shoppingList` — derived view: walks every slug in `Menu` dated today or later (unknown slugs are silently skipped; "today" is the build date, since the page is prerendered), sums ingredient quantities across recipes (matched by lowercased name + unit — same name with a different unit shows up as two lines), dedupes `pantry`/`sides` lists across recipes, and appends the `getStaples()` list. Section headings: Ingredienser, Från skafferiet (`pantry`), Valfria tillbehör (`sides`), Alltid hemma (staples).
  - `/menu.ics` — prerendered iCalendar feed of `Menu` (one event per day, 16:30–18:00 Europe/Stockholm, linking to each recipe). It overrides `trailingSlash = 'never'` so the file keeps its name, and builds recipe links from a hardcoded `CANONICAL_BASE_URL` rather than `BASE_PATH` — update that constant if you deploy elsewhere.
- **Styling**: Tailwind CSS v4 via `@tailwindcss/vite` plus the daisyUI 5 plugin, all configured in `src/app.css`; `tailwind.config.ts` and `postcss.config.js` are unused leftovers.
  - Two daisyUI themes, `middag` (light) and `middag-dark` (picked automatically from `prefers-color-scheme`), built only from Tailwind's `sky` and `slate` shades. Use daisyUI components (`card`, `list`, `btn`, `badge`, `checkbox`, ...) and theme colours (`text-primary`, `bg-base-200`, ...) rather than hex values. `--color-heading-2` and `--color-link-hover` are extra per-theme variables.
  - Element defaults (`h1`–`h3`, `ul`, `p` margins, link colours) live in `@layer base`, so utilities and daisyUI classes override them; keep new global element rules in that layer.
  - Component `<style>` blocks that use Tailwind utilities need `@reference "<path-to>/app.css";` at the top (Svelte scoped styles don't see Tailwind by default); prefer utility classes in markup instead.
- **SvelteKit 3**: there is no `svelte.config.js`; the adapter, `preprocess` and `paths` are options of the `sveltekit()` plugin in `vite.config.ts`. `$lib` and `$app/stores` no longer exist: import from `#lib/...` with the file extension (e.g. `#lib/getMenu.ts`, declared under `imports` in `package.json`) and use `page` from `$app/state`. Training data and older docs mostly show SvelteKit 2, so check https://svelte.dev/docs/kit/migrating-to-sveltekit-3 when something looks off.
- **Base path**: `vite.config.ts` reads `BASE_PATH` from the environment for `paths.base` (empty or starting with `/`), so deploys under a subpath are supported. Use `resolve()` from `$app/paths` for internal links rather than hardcoding hrefs, and pass route IDs, e.g. `resolve('/recipe/[slug]', { slug })`; bare pathnames like `resolve('recipe')` must match `trailingSlash = 'always'` and fail the type check.
