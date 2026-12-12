# OpenUI for Home Assistant

**Ask your home in plain words, and a live panel of Home Assistant's own tiles, toggles, sliders and graphs builds up on your dashboard while the answer streams in. Tapping them really controls your devices.**

A [Renderer-track](https://www.openui.com) entry for the Burn The Chat OpenUI buildathon: OpenUI Lang rendered as native Home Assistant dashboard UI.

![Movie night: the panel builds up while the OpenUI Lang streams in](screenshots/movie-night-code.png)

| Done streaming | Dark theme | Every component |
| --- | --- | --- |
| ![](screenshots/movie-night.png) | ![](screenshots/movie-night-dark.png) | ![](screenshots/showcase.png) |

## How it works

```
"movie night in the living room"
        │  (dashboard card, Home Assistant websocket)
        ▼
custom integration (Python, on your HA server)
  system prompt from the card's component library + your entities and rooms
        │  OpenUI Gateway, streamed (the key never leaves the server)
        ▼
custom:openui-card (Lit) ── lang-core renderer runtime ── Home Assistant's own cards
  Query  ─► hass.states / history      Mutation ─► hass.callService
```

- **The card** (`custom:openui-card`) runs `createRendererRuntime` from `@openuidev/lang-core/runtime` and draws the tree with Lit. Entity components become Home Assistant's own cards, created with `window.loadCardHelpers().createCardElement(...)` exactly as a dashboard creates them (tile with features, thermostat, media control, history graph, gauge, entities, glance, badges, area, weather, markdown, heading...). They get every `hass` update, so they stay live and do their own tapping, toggling and sliding. Layout, text, stats, charts, tables and form controls are plain HTML styled only with your theme's variables, so light, dark and custom themes all apply.
- **The integration** (`custom_components/openui`) stores the OpenUI Gateway key in Home Assistant's config entry, builds the system prompt (generated from the same library the card renders with, plus a compact list of your entities, rooms and states) and streams the answer to the card over Home Assistant's websocket as a subscription (`openui/generate`). Unsubscribing cancels the model call. It also streams saved programs (replays) the same way, with no model call. It serves the card itself and adds it to every page, so there is no dashboard resource to add.
- **Streaming**: the card renders after every chunk. A tile appears as soon as its entity id is complete; one still being written shows a short placeholder. Queries and mutations wait for the end of the stream, as the spec says. A follow-up ("add the kitchen for snacks") is answered as an edit patch that merges into the panel statement by statement while it streams.

## Install

Requires Home Assistant 2025.1 or newer.

### HACS (custom repository)

1. HACS > the three dots > **Custom repositories**. Add `https://github.com/Sarcastic-Soul/openui-home-assistant`, category **Integration**.
2. Search for **OpenUI**, download it, and restart Home Assistant.
3. **Settings > Devices & services > Add integration > OpenUI**. Paste an OpenUI Gateway secret key (`sk-th-...`) to ask live questions, or leave it empty to use replays only. Get a key in the [Thesys Console](https://console.thesys.dev/keys) or with `npx @openuidev/cli@latest generate-api-key`.
4. Add the card to any dashboard (edit dashboard > add card > **OpenUI**, or YAML below). A **panel** view gives it the whole page.

### Manual

1. Copy `custom_components/openui` into your Home Assistant `config/custom_components/` folder.
2. Restart Home Assistant, then do steps 3 and 4 above.

The built card is committed at `custom_components/openui/frontend/openui-card.js`, so no build step is needed to install.

## Use it

```yaml
type: custom:openui-card
title: Ask your home
suggestions:
  - Movie night in the living room
  - How warm is the house?
  - Turn everything off for bedtime
```

| Option | Meaning |
| --- | --- |
| `title` | Card title. |
| `suggestions` | Chips that ask a question in one tap. |
| `replay` | Stream a saved program from `custom_components/openui/replays/<name>.oui` on load (no model call). |
| `program` | An inline OpenUI Lang program, streamed by the card itself (works even without the integration). |
| `prompt` | The question shown next to a replay or program. |
| `followups` | `message: replay-name`: asking that message (or a button's `@ToAssistant` with it) streams that saved patch into the panel. |
| `speed` | Replay speed (default 1). |
| `show_code` | Show the OpenUI Lang next to the panel while it streams. |
| `persist` | Keep the last panel and its state across page loads (default `true`). |

The panel keeps itself up to date: native cards follow `hass`, and queries over entity state (`ha_states`, `ha_state`) fetch again when those entities change, with the old result shown meanwhile. With **Change this panel** ticked, a new question is sent with the current program and the answer is merged in as a patch (spec section 7); untick it for a fresh panel.

A program the model might write:

```
root = Panel("Movie night", [scene, lights, screen], "Living Room")
scene = Section("One tap", [summary, dimmer, startBtn], "mdi:movie-open")
living = Query("ha_states", {area: "living_room", domain: "light"}, {rows: []})
summary = Text(@Count(@Filter(living.rows, "state", "==", "on")) + " lights on", "secondary")
$dim = 15
dimmer = Slider("dim", 0, 100, 5, "Movie brightness", "%", $dim)
startBtn = Button("Start movie", Action([@Run(dimLights), @Run(ceilingOff), @Notify("Enjoy the movie")]), "primary")
lights = Section("Lights", [Tile("light.living_room_rgbww_lights"), Tile("light.ceiling_lights")], "mdi:lightbulb-group")
screen = Section("Screen", [MediaPlayer("media_player.living_room")], "mdi:television")
dimLights = Mutation("ha_call_service", {domain: "light", service: "turn_on", entity_id: "light.living_room_rgbww_lights", data: {brightness_pct: $dim}})
ceilingOff = Mutation("ha_call_service", {domain: "light", service: "turn_off", entity_id: "light.ceiling_lights"})
```

`custom_components/openui/replays/model-movie-night.oui` is a real answer from `google/gemini-4-hydrogen-free` through Gateway, rendered in [screenshots/live-movie-night-in-the-living-room.png](screenshots/live-movie-night-in-the-living-room.png). Asked "Also add the kitchen lights and the kitchen speaker" next, the model answered with a three-statement patch that the card merged in ([screenshots/live-edit.png](screenshots/live-edit.png)).

## The component library

The standard web library (`openuiLibrary`) is built for chat answers: cards of text, charts and forms. A Home Assistant panel is mostly devices, and Home Assistant already has the best UI for each device. So this card has its own library of 37 components that maps straight onto Home Assistant's cards, plus the layout, data and form pieces a panel needs. The prop schemas follow the standard library's shapes where they overlap (`Button(label, action, variant)`, `Input(name, placeholder, type, rules, value)`, `Select(name, items, ...)`, `BarChart(labels, series)`, `Series(name, values)`), so the model writes what it already knows. The system prompt is generated from this library with `generateSystemPrompt` (`npm run build:prompt`), and a test fails if the committed prompt is out of date.

| Group | Component | Drawn as |
| --- | --- | --- |
| Layout and text | `Panel(title, children, subtitle?)` (root) | Title and a responsive grid |
| | `Section(title, children, icon?)` | Native `heading` card plus a two-column grid, like a sections view |
| | `Grid(children, columns?)`, `Stack(children, direction?)` | CSS grid / flex |
| | `Heading(text, subtitle?, icon?)` | Native `heading` card |
| | `Text(text, variant?)`, `Divider()`, `Chip(text, tone?)`, `Callout(variant, text, title?)` | Themed HTML |
| | `Markdown(content)` | Native `markdown` card |
| Entity cards | `Tile(entity, name?, features?, icon?)` | Native `tile` card with [card features](https://www.home-assistant.io/dashboards/features/); a good default feature per domain |
| | `Entities(entities, title?)`, `Glance(entities, title?)`, `Badges(entities)` | Native `entities`, `glance` cards, entity badges |
| | `Gauge`, `Thermostat`, `MediaPlayer`, `LightControl`, `SensorGraph`, `History`, `EntityButton`, `Weather`, `Area` | Native `gauge`, `thermostat`, `media-control`, `light`, `sensor`, `history-graph`, `button`, `weather-forecast`, `area` cards |
| Controls, data, forms | `Button(label, action?, variant?)`, `Buttons(buttons)` | Themed buttons that run any action |
| | `Toggle(name, label, value?)`, `Slider(name, min, max, step?, label?, unit?, value?)` | Switch and slider, `value` is `$binding` |
| | `Input(name, placeholder?, type?, rules?, value?)`, `Select(name, items, placeholder?, rules?, value?)`, `SelectItem(value, label)` | Text field and dropdown with validation |
| | `Form(name, fields, buttons?)`, `FormControl(label, input, hint?)` | Form scope: values grouped under its name, primary buttons validate first |
| | `Stat(label, value, unit?, tone?)`, `Table(columns, rows)` | Big number, table (cells may be components) |
| | `BarChart(labels, series, unit?)`, `LineChart(labels, series, unit?)`, `Series(name, values)` | SVG charts in theme colours |

**Tools** (the card's `toolProvider`, a plain function map):

| Tool | Use | Does |
| --- | --- | --- |
| `ha_states` | `Query` | Entities with live state, filtered by `domain`, `area` (id or name), `state`, `search`. Refreshes when they change. |
| `ha_state` | `Query` | One entity's state, numeric `value`, unit and attributes. Refreshes when it changes. |
| `ha_history` | `Query` | A numeric entity's recorded history as evenly spaced `labels` and `values`, with `min`, `max`, `avg` (`history/history_during_period`). |
| `ha_call_service` | `Mutation` | `hass.callService(domain, service, data, {entity_id})`; `entity_id` may be a list (for example a plucked `lights.rows.entity_id`). |

**Functions**: `@Percent(part, total, decimals?)`, `@BrightnessPct(brightness)`, `@Label(value)` ("heat_cool" to "Heat cool").
**Actions**: `@MoreInfo(entity)` opens Home Assistant's own detail dialog, `@Navigate(path)` moves to another HA page, `@Notify(message)` shows HA's toast. `@ToAssistant` asks a follow-up (merged as a patch), `@OpenUrl` opens a tab.

## Spec coverage

| OpenUI Lang feature | Works | Where it is checked |
| --- | --- | --- |
| Statements, hoisting, `root` entry and fallback entry | yes | conformance `grammar/`, `entry/` |
| Streaming: render per chunk, pending tail, streaming equals batch | yes | conformance `streaming/`; replays test checks a valid render after every chunk; e2e |
| Expressions, operators, member access and pluck, ternaries | yes | conformance `evaluation/`; replays use `lights.rows.entity_id`, ternary callouts |
| Built-ins (`@Count`, `@Filter`, `@Sort`, `@Each`, `@Round`, ...) | yes | conformance; climate, bedtime and showcase replays |
| Custom functions | yes | `@Percent`, `@BrightnessPct`, `@Label`; conformance `@Upper` |
| `$state`, two-way binding, `@Set`, `@Reset` | yes | conformance `state/`; e2e: slider to `$dim` to a mutation, `@Reset` |
| Forms, form scope, validation rules | yes | conformance `state/*-form-*`, validation; e2e bedtime form |
| `Query` (with refresh on `$` change and on HA state change), `Mutation`, `@Run` | yes | conformance `actions/`; e2e: buttons call real services |
| `@ToAssistant`, `@OpenUrl`, custom actions, `Action([...])` | yes | conformance `actions/`; e2e `@Notify`, `@MoreInfo` |
| Incremental editing (patch merge) | yes | conformance `editing/`; e2e follow-up patch |
| Error recovery and reporting (drop the smallest piece) | yes | conformance `errors/`; unit tests for unknown component, bad enum, a renderer that throws (last good render kept) |

### Conformance results

All OpenUI 1.0 fixtures (`spec/fixtures/1.0`, copied to `tests/fixtures/1.0`) run through the card's real `<openui-surface>` element, in `tests/conformance.test.ts`: every program is streamed into the element chunk by chunk and ended, then the evaluated tree, errors, unresolved names, orphans, `incomplete` and state are compared; streaming cases also compare a batch render. Interaction cases click and type into the DOM the element draws.

**71 / 71 pass**: 59 / 59 program cases (including the validation case) and 12 / 12 interaction cases.

## Tests

| Suite | Command | Result |
| --- | --- | --- |
| Unit and conformance (Vitest, happy-dom) | `npm test` | 99 passed |
| Integration helpers (pytest) | `npm run test:py` | 10 passed |
| End to end in a real Home Assistant (Playwright, Docker) | `npm run e2e` | 6 passed; the live test (`OPENUI_LIVE=1`) and the demo recording (`DEMO=1`) are skipped by default |
| Types | `npm run typecheck` | clean |

The end-to-end tests drive a real Home Assistant with the `demo` integration: tap a tile's icon and check the light turned off through the REST API, the tile shows "Off" and the query-driven text changed; move the slider and press "Start movie" and check the brightness, the blinds and HA's toast; merge a follow-up patch; turn all lights off from a `@Each` list; open HA's more-info dialog from `@MoreInfo`; and check that every native card type in the showcase renders with no reported issues.

## Run it locally (live and replay demo)

Needs Docker, Node 22+ and Google Chrome at `/usr/bin/google-chrome`.

```bash
npm install
npm run build              # prompt + card bundle
npm run ha:up              # Home Assistant on http://localhost:8124 (container openui-home-assistant-ha)
npm run ha:onboard         # test user, token, OpenUI entry, demo devices put in rooms
npm test && npm run e2e
```

`ha:onboard` writes a throwaway login for this local instance to `.ha-test/credentials.json` (gitignored). Open http://localhost:8124/openui-demo/replay and sign in with the username and password from that file.

- **Replay mode** (no model call): the **Movie night**, **Climate**, **Bedtime** and **Showcase** tabs of the OpenUI dashboard stream saved programs from `custom_components/openui/replays/`. The play-again button in the card streams it again.
- **Live mode**: `OPENUI_LIVE=1 npm run ha:up` passes `THESYS_API_KEY` from an env file (`OPENUI_ENV_FILE`, default `../app/.env`) into the container (read by the script, never printed), and the integration uses it when the config entry has no key. Then ask on the **Ask** tab, or run `OPENUI_LIVE=1 npx playwright test e2e/live.spec.ts` (two tests, one model call each: a new panel, and a follow-up patch).
- `npx tsx scripts/ha-context.ts` prints the home description the model gets.
- `npm run ha:down` stops the container.

## Demo scenario (about a minute)

`DEMO=1 npx playwright test e2e/demo.spec.ts` plays this in Chrome and records `demo-video/**/video.webm` (1280x800). Replays only, no model call.

1. **Movie night** tab, code view on: the panel builds up section by section while the OpenUI Lang types out beside it. Native tiles, a media card, a slider and buttons.
2. Tap the **Ceiling** tile's icon: the light goes off, the tile says Off, and "2 of 2 living room lights are on" becomes "1 of 2" (a `Query` following Home Assistant).
3. Drag **Movie brightness** to 40 % and press **Start movie**: the ambient light dims to 40 %, the ceiling is already off, the blinds close, the TV plays, and Home Assistant's toast says "Movie mode on". Four service calls from one OpenUI `Action`.
4. Tap the **Add the kitchen for snacks** chip: a patch streams in and a "Snack run" section joins the panel; everything else stays.
5. **Climate** tab: stats and a line chart from `ha_history`, two native thermostats, a table built with `@Each`.
6. **Bedtime** tab: a warning lists the lights still on; **Turn all off** sends one service call with every id, and the callout turns green.
7. **Showcase** tab in the dark theme: one of every component, scrolling.

Live variant for the opening shot: with a key set, type "Movie night in the living room" on the **Ask** tab.

## Manual steps that need you

- To ask live questions in your own Home Assistant, add your Gateway key in **Settings > Devices & services > OpenUI > Configure** (or when adding the integration). Replays work without it.
- To list it in the HACS default store (optional), submit the repository to HACS; custom-repository install works now.

## Development

- `src/library/schemas.ts`: components, functions and actions (schemas only, used for the prompt in Node).
- `src/render/`: Lit renderers, native card configs, charts, styles.
- `src/card/surface.ts`: `<openui-surface>`, the Lit glue for the lang-core renderer runtime (render, mount, commit, subscribe, error containment, form scopes).
- `src/card/openui-card.ts`: the dashboard card (asking, streaming, edits, actions, persistence).
- `src/tools/`: the Query/Mutation tools over `hass`.
- `custom_components/openui/`: the integration (config flow, websocket commands, Gateway streaming, home context, prompts, replays, built card).
- `npm run build` regenerates the prompts and the bundle. Commit both.

## License

MIT. The conformance fixtures in `tests/fixtures/1.0` are from [thesysdev/openui](https://github.com/thesysdev/openui) (MIT).
