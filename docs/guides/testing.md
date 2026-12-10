# Testing

[Documentation index](../README.md) - [Architecture overview](../architecture/overview.md)

Four layers, each with one tool:

| Layer | Tool | Command |
|---|---|---|
| Unit and component | Bun test + happy-dom + React Testing Library | `bun run test` |
| Coverage floor | `scripts/coverage-gate.ts` | `bun run test:coverage` |
| End-to-end | Playwright | `bun run e2e` |

## Unit and component

`bun run test` runs every `*.spec.ts(x)` under `src`, each file isolated (`--isolate`) so a `mock.module()` in one spec cannot leak into the next. Use the script rather than a bare `bun test`: without isolation, a mocked module stays mocked for the files that follow. The DOM comes from `happydom.ts` and the matchers from `test-setup.ts`, both preloaded through `bunfig.toml`.

Component tests live beside their component (`*.spec.tsx`). Hooks are tested with `renderHook`; `next/navigation` is replaced through `test-mocks/next-navigation.ts` because the App Router runtime does not run in a DOM test.

## End-to-end

Playwright drives a real browser against a running app. `e2e/auth.setup.ts` signs in once and stores the session, every other spec reuses it. Locally, `bun run e2e` reuses a dev server on port 3001 if one is running; in CI it builds and starts the app, or targets `E2E_BASE_URL`.

Credentials come from `E2E_EMAIL` / `E2E_PASSWORD`, defaulting to the seeded account. The API and its database must be running beside the frontend.

The candidate journey signs in with `E2E_CANDIDATE_EMAIL` / `E2E_CANDIDATE_PASSWORD` and works on the application named by `E2E_APPLICATION_ID`; it skips, with a clear reason, when those are not set or the application cannot be withdrawn.
