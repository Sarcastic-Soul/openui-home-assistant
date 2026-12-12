# Agent notes: OpenUI for Home Assistant

A Lovelace card (`custom:openui-card`, Lit + TypeScript) that renders streamed OpenUI Lang as
native Home Assistant UI, and a custom integration (`custom_components/openui`, Python) that
streams model answers or saved replays to it over HA's websocket. See README.md for the user view.

## Layout

- `src/library/schemas.ts`: the Home Assistant components (zod schemas, descriptions, functions,
  actions). Prop order is the positional order in programs: only add props at the end.
- `src/standard/schemas.generated.ts`: the 82 standard `openuiLibrary` schemas, generated from
  `@openuidev/react-ui` by `npm run vendor:standard` (do not edit by hand; `tests/standard.test.ts`
  checks it still equals upstream). Renderers for them are in `src/render/standard/`.
- `src/library/build.ts`, `prompt.ts`, `prompt-options.ts`: library assembly and system prompt.
- `src/render/`: Lit renderers (`components.ts` for HA, `standard/*.ts` for the standard library), HA card configs (`native-configs.ts`), SVG charts,
  styles (HA theme variables only).
- `src/card/surface.ts`: `<openui-surface>`, the Lit wiring of `createRendererRuntime`
  (willUpdate=render, first updated=subscribe+mount, later updated=commit, disconnect=unmount).
- `src/card/native-card.ts`: `<openui-ha-card>`, creates HA cards with `loadCardHelpers()`.
- `src/card/openui-card.ts`: the dashboard card. `src/card/transport.ts`: websocket and local replay.
- `src/tools/`: Query/Mutation tools over `hass` (`ha_states`, `ha_state`, `ha_history`, `ha_call_service`).
- `custom_components/openui/`: integration. `frontend/openui-card.js` and `prompt/*.txt` are build
  output and are committed (HACS installs from the repo). `replays/*.oui` are saved programs.
- `tests/`: Vitest (happy-dom). `tests/conformance.test.ts` runs the copied spec fixtures through
  `<openui-surface>`. `tests_py/`: pytest for the HA-free Python modules. `tests_ha/`: config flow
  and websocket tests in Home Assistant's own test harness (`npm run test:ha:setup` once, then
  `npm run test:ha`; uses `.venv/`, gitignored). `e2e/`: Playwright.

## Commands

- `npm run build` (prompt + bundle; commit both), `npm run typecheck`, `npm test`, `npm run test:py`.
- `npm run ha:up` / `ha:onboard` / `ha:down`: local HA in Docker, container
  `openui-home-assistant-ha`, port 8124, config in `.ha-config/` (gitignored). `ha-dev/` holds the
  committed configuration and dashboard that `ha:up` copies in.
- `npm run e2e` needs that HA. `OPENUI_LIVE=1` (container and test) makes one real model call;
  `DEMO=1 npx playwright test e2e/demo.spec.ts` records the demo video into `demo-video/`.
- `npx tsx scripts/shot.ts <path> <out.png> [waitMs]` screenshots a dashboard path (DARK=1, CODE=1).

## Rules

- Never print, copy or commit API keys. The Gateway key lives in the HA config entry, or comes
  from the `THESYS_API_KEY` env var in the container (`ha:up` reads it from the environment or the
  gitignored `.env`, see `.env.example`). Scripts never read anything outside this repo. `.ha-test/credentials.json` is a throwaway
  local login; it is gitignored and must stay so.
- Model calls are rationed: build and test with replays and hand-written programs.
- Use the official runtime (`@openuidev/lang-core/runtime`); do not reimplement the language.
- Styles use HA theme variables only. Icons in the card chrome are Phosphor; entity icons are HA's.
- Playwright uses its bundled Chromium (`npx playwright install chromium`); set
  `PLAYWRIGHT_CHROME_PATH` to use another Chrome binary.
- Scratch files go in `.scratch/` (gitignored).
- Plain English in docs. No CLAUDE.md files.
