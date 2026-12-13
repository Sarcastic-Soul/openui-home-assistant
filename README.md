# OpenUI for Home Assistant

Demo video (1 min): https://youtu.be/Swa_9PRmSKc

**Ask your home in plain words, and a live panel of Home Assistant's own tiles, toggles, sliders and graphs builds up on your dashboard while the answer streams in. Tapping them really controls your devices.**

A [Renderer-track](https://www.openui.com) entry for the Burn The Chat OpenUI buildathon: OpenUI Lang rendered as native Home Assistant dashboard UI.

![Movie night: the panel builds up while the OpenUI Lang streams in](screenshots/movie-night-code.png)

| Done streaming | Dark theme | All 82 standard components |
| --- | --- | --- |
| ![](screenshots/movie-night.png) | ![](screenshots/movie-night-dark.png) | ![](screenshots/standard.png) |

**Coverage: 101 components drawn.** All 82 components of the standard `openuiLibrary` (same names, same prop schemas as `@openuidev/react-ui` 0.20.3), plus 19 Home Assistant components that become Home Assistant's own cards. Conformance: 71 / 71.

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

- **The card** (`custom:openui-card`) runs `createRendererRuntime` from `@openuidev/lang-core/runtime` and draws the tree with Lit. Entity components become Home Assistant's own cards, created with `window.loadCardHelpers().createCardElement(...)` exactly as a dashboard creates them (tile with features, thermostat, media control, history graph, gauge, entities, glance, badges, area, weather, markdown, heading...). They get every `hass` update, so they stay live and do their own tapping, toggling and sliding. Everything else (the 82 standard components: layout, text, charts, tables, forms, cards) is plain HTML and SVG styled only with your theme's variables, so light, dark and custom themes all apply.
- **The integration** (`custom_components/openui`) stores the OpenUI Gateway key in Home Assistant's config entry, builds the system prompt (generated from the same library the card renders with, plus a compact list of your entities, rooms and states) and streams the answer to the card over Home Assistant's websocket as a subscription (`openui/generate`). Unsubscribing cancels the model call. It also streams saved programs (replays) the same way, with no model call. It serves the card itself and adds it to every page, so there is no dashboard resource to add.
- **Streaming**: the card renders after every chunk. A tile appears as soon as its entity id is complete; one still being written shows a placeholder the size of the card it will become, so nothing below it jumps. Queries and mutations wait for the end of the stream, as the spec says, and anything that reads a Query (text, stats, charts) shows a skeleton until the real data is in, never the default ("0 of 0 lights"). A Query that fails says "Couldn't load this data" instead of showing its default as if it were real. A follow-up ("add the kitchen for snacks") is answered as an edit patch that merges into the panel statement by statement while it streams.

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
| `speed` | Replay speed (default 1). Add `?openui_speed=0.5` to the page URL to slow every replay on the page, for recording. |
| `offline_replays` | `question: replay-name`: with no Gateway key, asking that question (or tapping that suggestion) plays the saved answer instead. Other questions get a short note on how to add a key. |
| `show_code` | Show the OpenUI Lang next to the panel while it streams. |
| `persist` | Keep the last panel and its state across page loads (default `true`). |

The panel keeps itself up to date: native cards follow `hass`, and queries over entity state (`ha_states`, `ha_state`) fetch again when those entities change, with the old result shown meanwhile. With **Change this panel** ticked, a new question is sent with the current program and the answer is merged in as a patch (spec section 7); untick it for a fresh panel.

A program the model might write:

```
root = Panel("Movie night", [scene, lights, screen], "Living Room")
scene = Section("One tap", [summary, dimmer, startBtn], "mdi:movie-open")
living = Query("ha_states", {area: "living_room", domain: "light"}, {rows: []})
summary = TextContent(@Count(@Filter(living.rows, "state", "==", "on")) + " lights on", "small")
$dim = [15]
dimmer = Slider("dim", "continuous", 0, 100, 5, [15], "Movie brightness (%)", null, $dim)
startBtn = Button("Start movie", Action([@Run(dimLights), @Run(ceilingOff), @Notify("Enjoy the movie")]), "primary")
lights = Section("Lights", [Tile("light.living_room_rgbww_lights"), Tile("light.ceiling_lights")], "mdi:lightbulb-group")
screen = Section("Screen", [MediaPlayer("media_player.living_room")], "mdi:television")
dimLights = Mutation("ha_call_service", {domain: "light", service: "turn_on", entity_id: "light.living_room_rgbww_lights", data: {brightness_pct: $dim[0]}})
ceilingOff = Mutation("ha_call_service", {domain: "light", service: "turn_off", entity_id: "light.ceiling_lights"})
```

`custom_components/openui/replays/model-movie-night.oui` is a real answer from `google/gemini-4-hydrogen-free` through Gateway with the current prompt (standard `Slider`, `TextContent`), rendered in [screenshots/live-movie-night-in-the-living-room.png](screenshots/live-movie-night-in-the-living-room.png). Asked "Also add the kitchen lights and the kitchen speaker" next, the model answered with a patch that the card merged in ([screenshots/live-edit.png](screenshots/live-edit.png)).

## The component library

The library has two parts, and the card draws all of both:

1. **The standard `openuiLibrary`, all 82 components.** The schemas are generated from `@openuidev/react-ui` 0.20.3 by `npm run vendor:standard` into `src/standard/schemas.generated.ts`, and a test checks that names, order, JSON schema, groups and the generated prompt are identical to upstream. So a program written for the standard library (root `Stack`) renders here unchanged. The renderers in `src/render/standard/` draw them with Home Assistant theme variables, or with Home Assistant's own elements where one exists.
2. **19 Home Assistant components** that become Home Assistant's own cards, plus `Panel`, `Section`, `Grid`, `Stat` and `Toggle` for laying out a home panel.

### Which prompt to use

| Prompt | File | Use it for |
| --- | --- | --- |
| **Home** (default) | `prompt/system_prompt.txt` | Questions about your home. Root `Panel`; teaches the 19 Home Assistant components and 41 standard ones that fit a panel (layout, text, forms, charts, tables), plus your entities and rooms. |
| **Standard** | `prompt/system_prompt_standard.txt` | General answers with no devices (reports, plans, forms). Byte for byte the prompt `openuiLibrary.prompt(openuiPromptOptions)` makes (a test compares the committed file with it); root `Stack`, all 82 components, no home context. |

Pick it in **Settings > Devices & services > OpenUI > Configure > Prompt**. Either way the card renders every component, so a model (or you, with `program:`) can mix both. The **Standard library** tab of the demo dashboard plays a program written for the standard prompt that uses all 82.

### Standard components and how they are drawn

| Group | Components | Drawn as |
| --- | --- | --- |
| Layout | `Stack`, `Card`, `CardHeader`, `Tabs`, `TabItem`, `Accordion`, `AccordionItem`, `Steps`, `StepsItem`, `Carousel`, `Separator`, `Modal` | Flex and grid in theme colours; Tabs with arrow keys; Accordion as `<details>`; Carousel with scroll snap and arrows; Modal as a native `<dialog>` bound to `$state` |
| Text and content | `TextContent`, `MarkDownRenderer`, `Callout`, `TextCallout`, `Image`, `ImageBlock`, `ImageGallery`, `CodeBlock`, `Label`, `Tag`, `TagBlock`, `EntityList`, `ListBlock`, `ListItem`, `Icon` | Themed HTML; `MarkDownRenderer` is Home Assistant's own `markdown` card; `Icon` is `<ha-icon>` |
| Charts | `BarChart`, `LineChart`, `AreaChart`, `HorizontalBarChart`, `RadarChart`, `PieChart`, `RadialChart`, `SingleStackedBarChart`, `ScatterChart`, `Series`, `ScatterSeries`, `Point`, `Slice` | SVG drawn at the width of its box, so text stays 12 px at any size, with round axis ticks, gridlines, axis titles, a legend for two or more series, hover values, and a fixed colour order checked for colour blindness in light and dark |
| Tables | `Table`, `Col`, `EditableTable` | HTML tables; `EditableTable` keeps edits locally, counts changes, and saves them into the form |
| Forms | `Form`, `FormControl`, `Input`, `TextArea`, `Select`, `SelectItem`, `DatePicker`, `Slider`, `CheckBoxGroup`, `CheckBoxItem`, `RadioGroup`, `RadioItem`, `SwitchGroup`, `SwitchItem`, `Chips`, `ChipItem`, `OptionCards`, `OptionCardItem` | Native inputs in theme colours, with the standard validation rules and form scope; `Slider` keeps its value as a list (two thumbs for a range) |
| Buttons | `Button`, `Buttons`, `IconButton` | Primary, secondary, tertiary and destructive; primary buttons in a form validate first, as in react-ui |
| Card blocks | `Text`, `BoldText`, `IconText`, `ImageText`, `ImageTextLarge`, `MetricIndicatorInline`, `MetricIndicatorWithStrikethrough`, `SnippetCardBlock`, `SnippetCardItem`, `OverviewCardBlock`, `OverviewCardItem`, `ContextCardBlock`, `ContextCardItem`, `CompositeCardBlock`, `CompositeCardItem`, `VisualCardBlock`, `VisualCardItem` | Clickable cards that send the same item context (`itemIndex`, `itemId`, `itemTitle`) as react-ui |

What is not the same as react-ui (all 82 are drawn; these are the approximations):

- `Icon` and other icon props take Lucide names in the standard prompt. They are mapped to the nearest Material Design icon (`mdi:`) because that is the set Home Assistant ships; an `mdi:` name is used as is, and any other name is tried as the same `mdi:` name (many match; one that does not draws no icon).
- `DatePicker` uses the browser's date input (two for a range), not react-ui's calendar popover.
- `MarkDownRenderer` uses Home Assistant's markdown card, so its markdown flavour is Home Assistant's.
- Charts are this card's own SVG, not Recharts: same props and chart kinds, simpler animation.
- Images are shown whole (`contain`), never cropped, and only `http(s)`, `data:image/` and site-relative URLs load.

### Home Assistant components

| Component | Drawn as |
| --- | --- |
| `Panel(title, children, subtitle?)` (root) | Title and a responsive grid |
| `Section(title, children, icon?)` | Native `heading` card plus a two-column grid, like a sections view |
| `Grid(children, columns?)` | CSS grid |
| `Heading(text, subtitle?, icon?)` | Native `heading` card |
| `Tile(entity, name?, features?, icon?)` | Native `tile` card with [card features](https://www.home-assistant.io/dashboards/features/); a good default feature per domain |
| `Entities(entities, title?)`, `Glance(entities, title?)`, `Badges(entities)` | Native `entities`, `glance` cards, entity badges |
| `Gauge`, `Thermostat`, `MediaPlayer`, `LightControl`, `SensorGraph`, `History`, `EntityButton`, `Weather`, `Area` | Native `gauge`, `thermostat`, `media-control`, `light`, `sensor`, `history-graph`, `button`, `weather-forecast`, `area` cards |
| `Stat(label, value, unit?, tone?)` | Big number |
| `Toggle(name, label, value?)` | Switch bound to `$state` |

Both prompts are generated from the library with `generateSystemPrompt` (`npm run build:prompt`), and a test fails if the committed prompts are out of date.

**Tools** (the card's `toolProvider`, a plain function map):

| Tool | Use | Does |
| --- | --- | --- |
| `ha_states` | `Query` | Entities with live state, filtered by `domain`, `area` (id or name), `state`, `search`. Refreshes when they change. |
| `ha_state` | `Query` | One entity's state, numeric `value`, unit and attributes. Refreshes when it changes. |
| `ha_history` | `Query` | A numeric entity's recorded history as evenly spaced `labels` and `values`, with `min`, `max`, `avg` (`history/history_during_period`). |
| `ha_call_service` | `Mutation` | `hass.callService(domain, service, data, {entity_id})`; `entity_id` may be a list (for example a plucked `lights.rows.entity_id`). |

**Functions**: `@Percent(part, total, decimals?)`, `@BrightnessPct(brightness)`, `@Readable(value)` ("heat_cool" to "Heat cool"; renamed from `@Label` because the standard library has a `Label` component).
**Actions**: `@MoreInfo(entity)` opens Home Assistant's own detail dialog, `@Navigate(path)` moves to another HA page, `@Notify(message)` shows HA's toast. `@ToAssistant` asks a follow-up (merged as a patch), `@OpenUrl` opens a tab.

## Spec coverage

| OpenUI Lang feature | Works | Where it is checked |
| --- | --- | --- |
| Statements, hoisting, `root` entry and fallback entry | yes | conformance `grammar/`, `entry/` |
| Streaming: render per chunk, pending tail, streaming equals batch | yes | conformance `streaming/`; replays test checks a valid render after every chunk; e2e |
| Expressions, operators, member access and pluck, ternaries | yes | conformance `evaluation/`; replays use `lights.rows.entity_id`, ternary callouts |
| Built-ins (`@Count`, `@Filter`, `@Sort`, `@Each`, `@Round`, ...) | yes | conformance; climate, bedtime and showcase replays |
| Custom functions | yes | `@Percent`, `@BrightnessPct`, `@Readable`; conformance `@Upper` |
| `$state`, two-way binding, `@Set`, `@Reset` | yes | conformance `state/`; e2e: slider to `$dim` to a mutation, `@Reset` |
| Forms, form scope, validation rules | yes | conformance `state/*-form-*`, validation; e2e bedtime form |
| `Query` (with refresh on `$` change and on HA state change), `Mutation`, `@Run` | yes | conformance `actions/`; e2e: buttons call real services |
| `@ToAssistant`, `@OpenUrl`, custom actions, `Action([...])` | yes | conformance `actions/`; e2e `@Notify`, `@MoreInfo` |
| Incremental editing (patch merge) | yes | conformance `editing/`; e2e follow-up patch |
| Error recovery and reporting (drop the smallest piece) | yes | conformance `errors/`; unit tests for unknown component, bad enum, a renderer that throws (last good render kept) |
| Query loading and failure states | yes | a skeleton while a Query loads (unit test and e2e: never "0 of 0" while streaming), an error box when it fails |
| Standard library (`openuiLibrary`), 82 components | yes | `tests/standard.test.ts` (schemas and prompt equal upstream), `tests/standard-render.test.ts`, e2e Standard library tab |

### Conformance results

All OpenUI 1.0 fixtures (`spec/fixtures/1.0`, copied to `tests/fixtures/1.0`) run through the card's real `<openui-surface>` element, in `tests/conformance.test.ts`: every program is streamed into the element chunk by chunk and ended, then the evaluated tree, errors, unresolved names, orphans, `incomplete` and state are compared; streaming cases also compare a batch render. Interaction cases click and type into the DOM the element draws.

**71 / 71 pass**: 59 / 59 program cases (including the validation case) and 12 / 12 interaction cases.

## Tests

| Suite | Command | Result |
| --- | --- | --- |
| Unit and conformance (Vitest, happy-dom) | `npm test` | 115 passed |
| Integration helpers (pytest, no Home Assistant needed) | `npm run test:py` | 11 passed |
| Config flow and websocket commands in Home Assistant's own test harness | `npm run test:ha:setup` once, then `npm run test:ha` | 16 passed |
| End to end in a real Home Assistant (Playwright, Docker) | `npm run e2e` | 9 passed; the live tests (`OPENUI_LIVE=1`) and the demo recording (`DEMO=1`) are skipped by default |
| Types | `npm run typecheck` | clean |

The end-to-end tests drive a real Home Assistant with the `demo` integration: tap a tile's icon and check the light turned off through the REST API, the tile shows "Off" and the query-driven text changed; move the slider and press "Start movie" and check the brightness, the blinds and HA's toast; merge a follow-up patch; turn all lights off from a `@Each` list; open HA's more-info dialog from `@MoreInfo`; check that every native card type renders with no reported issues; render the all-82 standard program and open its Modal; play saved answers from the Ask chips with no key; and check, for Movie night and Climate, that no section moves once it is on screen and no Query default is ever shown while streaming.

`tests_ha/` uses [pytest-homeassistant-custom-component](https://github.com/MatthewFlamm/pytest-homeassistant-custom-component) (a real Home Assistant core in memory): the config flow (create, single instance, options for key, model and prompt), and the websocket commands (info, replays, a refused replay name, speed limits, no key, a mocked Gateway stream with the home and standard prompts, a Gateway error). `test:ha:setup` installs it into `.venv/` (gitignored, about 650 MB).

## Run it locally (live and replay demo)

Needs Docker and Node 22+. `npm run ha:up` pulls the `ghcr.io/home-assistant/home-assistant:stable` image the first time, about 2.5 GB.

```bash
npm install
npx playwright install chromium   # the browser the end-to-end tests use
npm run build              # prompts + card bundle
npm run ha:up              # Home Assistant on http://localhost:8124 (container openui-home-assistant-ha)
npm run ha:onboard         # test user, token, OpenUI entry, demo devices put in rooms
npm test && npm run e2e
```

- `npm install` may say that install scripts were blocked (for `@openuidev/lang-core` and `esbuild`). That is fine: lang-core's script only prints a notice, and esbuild gets its binary from its platform package, so the build and tests work without them.
- The end-to-end tests use Playwright's bundled Chromium. To use another Chrome, set `PLAYWRIGHT_CHROME_PATH=/path/to/chrome`.
- `ha:onboard` waits until the demo devices exist, puts them in rooms (and stops with an error if it cannot), prints the username and writes a throwaway login for this local instance to `.ha-test/credentials.json` (gitignored). To sign in at http://localhost:8124/openui-demo/replay you only need its `username` and `password`; the token and the other fields are for the scripts and tests.

**Replay mode** (no model call): the **Movie night**, **Climate**, **Bedtime**, **Showcase** and **Standard library** tabs of the OpenUI dashboard stream saved programs from `custom_components/openui/replays/`. On the **Ask** tab with no key, the suggestion chips play saved answers too. The play-again button in the card streams it again.

**Live mode**: copy `.env.example` to `.env` (gitignored) and put your OpenUI Gateway key in `THESYS_API_KEY` (get one in the [Thesys Console](https://console.thesys.dev/keys), API Keys), or export `THESYS_API_KEY` in your shell. Then `OPENUI_LIVE=1 npm run ha:up` passes the key into the container (read by the script, never printed), and the integration uses it when the config entry has no key. Ask on the **Ask** tab, or run `OPENUI_LIVE=1 npx playwright test e2e/live.spec.ts` (two tests, one model call each: a new panel, and a follow-up patch). `OPENUI_ENV_FILE=path/to/file` reads the key from another env file.

- `npx tsx scripts/ha-context.ts` prints the home description the model gets.
- `npm run ha:down` stops the container.

## Demo scenario (about a minute)

`DEMO=1 npx playwright test e2e/demo.spec.ts` plays this in Chromium and records `demo-video/**/video.webm` (1280x800). Replays only, no model call. Movie night streams in about 4 seconds at normal speed; add `DEMO_SPEED=0.5` to play every replay at half speed. Recording by hand instead? Open the views with `?openui_speed=0.5` on the URL, for example http://localhost:8124/openui-demo/replay?openui_speed=0.5.

1. **Movie night** tab, code view on: the panel builds up section by section while the OpenUI Lang types out beside it. Native tiles, a media card, a slider and buttons.
2. Tap the **Ceiling** tile's icon: the light goes off, the tile says Off, and "2 of 2 living room lights are on" becomes "1 of 2" (a `Query` following Home Assistant).
3. Drag **Movie brightness** to 40 % and press **Start movie**: the ambient light dims to 40 %, the ceiling is already off, the blinds close, the TV plays, and Home Assistant's toast says "Movie mode on". Four service calls from one OpenUI `Action`.
4. Tap the **Add the kitchen for snacks** chip: a patch streams in and a "Snack run" section joins the panel; everything else stays.
5. **Climate** tab: stats and a line chart from `ha_history`, two native thermostats, a table built with `@Each`.
6. **Bedtime** tab: a warning lists the lights still on; **Turn all off** sends one service call with every id, and the callout turns green.
7. **Showcase** tab in the dark theme: one of every Home Assistant card, scrolling.
8. **Standard library** tab: a program written for the standard prompt, all 82 standard components drawn in the Home Assistant theme.

Live variant for the opening shot: with a key set, type "Movie night in the living room" on the **Ask** tab.

## Manual steps that need you

- To ask live questions in your own Home Assistant, add your Gateway key in **Settings > Devices & services > OpenUI > Configure** (or when adding the integration). Replays work without it.
- To list it in the HACS default store (optional), submit the repository to HACS; custom-repository install works now.

## Development

- `src/library/schemas.ts`: Home Assistant components, functions and actions (schemas only, used for the prompt in Node).
- `src/standard/schemas.generated.ts`: the 82 standard schemas, made by `npm run vendor:standard` from `@openuidev/react-ui` (a dev dependency, used only by that script and the tests).
- `src/render/`: Lit renderers (`components.ts` for Home Assistant, `standard/` for the standard library), native card configs, charts, styles.
- `src/card/surface.ts`: `<openui-surface>`, the Lit glue for the lang-core renderer runtime (render, mount, commit, subscribe, error containment, form scopes).
- `src/card/openui-card.ts`: the dashboard card (asking, streaming, edits, actions, persistence).
- `src/tools/`: the Query/Mutation tools over `hass`.
- `custom_components/openui/`: the integration (config flow, websocket commands, Gateway streaming, home context, prompts, replays, built card).
- `npm run build` regenerates the prompts and the bundle. Commit both.

## License

MIT. The conformance fixtures in `tests/fixtures/1.0` and the standard component schemas in `src/standard/schemas.generated.ts` are from [thesysdev/openui](https://github.com/thesysdev/openui) (MIT, Copyright (c) Thesys Inc.).
