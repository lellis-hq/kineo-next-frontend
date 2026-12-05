# Component architecture audit — Atomic Design and SOLID

[Documentation index](../README.md) - [Project structure](project-structure.md)

An audit of the component tree against the Atomic Design layering this repo
commits to (enforced by `src/components/architecture.spec.ts`) and the SOLID
principles, run against `main` after the review-fixes PR. Tool conventions were
checked against the bundled Next.js 16 documentation (server and client
components, composition patterns, `cacheComponents`) before judging the code.

## Verdict

The architecture holds. No layering violation exists anywhere in the tree, the
server/client boundary is drawn exactly where the Next.js documentation draws
it, and dependency inversion is applied consistently. The findings below are
refinement candidates, not structural defects: two views worth splitting, one
prop-surface worth grouping, one accessibility gap, and two small consistency
items.

## Method

- Layering was checked mechanically: import graph per layer (the repo's own
  architecture spec covers upward imports; this audit also looked at what each
  layer imports from `lib`), `"use client"` placement per layer, and
  server-only module reachability from client files.
- SOLID was checked by reading the seven largest components and every template
  container, mapping prop interfaces, and looking for duplicated logic,
  injected dependencies, and extension points.
- Sizes: 154 components (17 atoms, 61 molecules, 43 organisms, 33 templates),
  ~13.6k lines under `src/components`.

## What is respected

**Layering (Atomic Design).** The import test passes by construction, and the
audit found no semantic circumvention: atoms hold no state and no logic beyond
their props; molecules compose atoms; organisms are the data-driven sections;
templates orchestrate without fetching. The pyramid is inverted relative to the
textbook (17 atoms vs 61 molecules), but that is the documented consequence of
Tailwind supplying the styling primitives — atoms exist only where a component
boundary is real.

**Server/client boundary (Next.js 16).** Components never fetch: `grep fetch(`
over `src/components` is empty, matching the docs' rule that data resolution
belongs to the server. Server-only modules (`server-auth`,
`api-transport.server`) are reachable only from `lib` and from
`app-header-loader.tsx` — a server loader that streams a client header inside
Suspense, exactly the composition pattern the Next.js docs recommend. The one
apparent crossing, `AppHeader` importing `ServerAuthState`, is `import type`
and erased at build time.

**Dependency inversion.** Every service takes an `ApiTransport` parameter
(browser transport by default, server transport injected from RSCs); every
resource hook takes its loader as an argument. Nothing in `src/components`
constructs a dependency; they receive it.

**Open/closed.** Domain variation is expressed as data, not conditionals:
`LISTING_STATUS_META`, the error-mapping `overrides` tables, `FIGURE_ICONS`.
Adding a status or an error code extends a table rather than editing a branch.

**What NOT to abstract.** The three console tables
(`listings-table`, `received-applications-table`, `my-listings-table`) share a
row idiom but have different columns and domains; folding them into a generic
table would buy duplication of markup at the price of a config-object API.
Same for the four auth containers: their flows differ at every step (stages,
specific failures), and the genuinely shared part — outage vs network vs
field-error wording — is already centralized in `lib/auth-errors`. These are
correct non-abstractations.

## Findings, in priority order

### 1. `listing-detail-view.tsx` (285 lines, 19 props) — split it

The owner's listing page renders five distinct jobs in one file: the title
header with take-down actions, the photo rail, the received-candidates panel
(filter chips, table, phone cards, empty state, pagination), the selected-
candidate panel, and the feedback wiring. The candidates panel alone accounts
for roughly half the file and is a coherent unit with its own state
interaction (filter → table/cards → pagination).

**Suggested cut:** extract an `organisms/received-applications-panel.tsx`
taking `(received, filter, onFilterChange, onPageChange, selection props,
loading)` and a small header component for the title/badges/actions block. The
view drops to ~120 lines and its prop interface to ~10, and the panel becomes
reusable by the review flow planned in the roadmap.

### 2. `listings-results-panel.tsx` (22 props) — group the prop surface

No hidden responsibility: the file is a pure presentational facade (no state,
no effects) that wires the horizon control, filter chips, table/cards switch,
and pager. The 22 props are the container's orchestration flowing through a
single slot, and every prop is consumed — this is an Interface Segregation
issue, not an SRP one.

**Suggested cut:** group the props into the three concerns they already form —
`paging` (`page, totalPages, onPageChange, onPrefetchPage, pageSize,
onPageSizeChange, pageHighlight`), `selection` (`selectedListingId,
onListingSelect, onHoveredChange, spotlight, tableRef`), and `filtering`
(`filters, onFiltersChange, onResetFilters, filtered, horizon,
onHorizonChange`). The interface shrinks to a handful of objects and prop
drilling through the toolbar becomes mechanical.

### 3. `received-applications-table.tsx` — keyboard access to row selection

Rows select on `onClick` only, with no `tabIndex`, no `onKeyDown`, and no
accessible alternative inside the table. `listings-table.tsx` documents the
same trade-off and points at the accessible paths (title link, map button);
here no such path exists — the row *is* the selection control, and the phone
fallback (cards) does carry the decision buttons. This is the one finding that
is a defect rather than a taste question.

**Suggested fix:** make the row a real control (`tabIndex={0}`,
`onKeyDown` for Enter/Space, `aria-selected`), or wrap the candidate name in a
button that selects.

### 4. Two error idioms coexist in the templates

All 8 organisms that submit use `useAsyncSubmit`; 0 of 33 templates do — the
six auth/profile containers each hand-roll `setError` + try/catch. Both funnel
into the same centralized wording, so nothing is wrong today, but the next
container author will copy whichever idiom they open first.

**Suggested cut:** migrate the templates to `useAsyncSubmit`, or state in
`project-structure.md` that containers own their error state and organisms use
the hook. One idiom, chosen on purpose.

### 5. Small horizontal couplings

- `dashboard-rail.tsx` imports `STATUS_MARKS` from `my-listings-rail.tsx` —
  organism-to-organism, same layer so legal, but a domain constant living in a
  consumer. Move it to `lib/listings`.
- `use-scroll-to-row` is a generic "scroll a row into view when it renders"
  hook typed against `ListingsTableHandle` — the handle interface belongs next
  to the hook (or the hook under `lib/listings`), so the dependency points the
  right way.

### Not a problem (checked, deliberately left alone)

- `atoms/icons.tsx` (410 lines): a token set, tree-shaken per icon; splitting
  it would add files without reducing anything.
- `lib/listings/adapters.ts` (454 lines): pure mapping functions, fully
  tested; cohesive around one API's shapes.
- The two-table-idiom and auth-container shapes discussed above.

## Tool-convention cross-check

Against the bundled Next.js 16 docs: client components are used only where
state, effects, or browser APIs require them (1 of 17 atoms; 49 of 154
components overall — the rest ships as server-rendered HTML); the
`AppHeaderLoader` + Suspense composition matches the documented interleaving
pattern; search-param pages (`/verify-email`, `/signin`) read params inside a
Suspense boundary as `cacheComponents` requires; `proxy.ts` is the Next 16
replacement for middleware, used for the optimistic cookie guard with the
authoritative check left to the page — matching the guide's "guard and truth"
separation.
