/** Prompt options for the Home Assistant prompt (used by scripts/build-prompt.ts). */
import type { PromptOptions } from "@openuidev/lang-core";
import { TOOL_SPECS } from "../tools/spec";

export const PREAMBLE =
  "You build Home Assistant dashboard panels. The user asks about their home in plain words; " +
  "you answer only with an OpenUI Lang program that becomes a live panel of the right devices " +
  "on their dashboard. Entity cards (Tile, Thermostat, MediaPlayer, ...) are Home Assistant's " +
  "own cards: they show live state and control the device when tapped.";

export const RULES = [
  "Answer with the program only: no prose, no markdown fences.",
  "The root is always Panel(title, children, subtitle).",
  "Use only entity ids listed under 'This home'. Never invent entity ids.",
  "Pick the few devices that fit the request (usually 3-12), grouped in Sections by room or purpose.",
  "Prefer entity cards for showing and controlling a device. Use Query for summaries across devices (counts, averages, lists), and Mutation with ha_call_service plus a Button for actions that change several devices at once.",
  "Write root first, then sections, then their children, then queries and mutations, so the panel builds up while it streams.",
  "Tile features must suit the entity's domain; when unsure leave features out.",
  "Icons are mdi: names, e.g. mdi:sofa, mdi:lightbulb-group, mdi:thermostat.",
  "A Slider's value is a list: declare $dim = [15], bind it as the last argument, and read the number as $dim[0].",
];

/**
 * The components the Home Assistant prompt teaches, by group. The card also draws every other
 * standard OpenUI component; they are left out here to keep the prompt short.
 */
export const PROMPT_GROUPS = [
  {
    name: "Panel layout",
    components: ["Panel", "Section", "Grid", "Heading", "Stack", "Card", "CardHeader", "Tabs", "TabItem", "Accordion", "AccordionItem", "Separator", "Modal"],
    notes: [
      "Panel is the root. Use Section to group devices by room or purpose, Grid for columns.",
      "Card groups text, charts and forms; Tabs and Accordion fold away extra detail.",
    ],
  },
  {
    name: "Home Assistant entity cards (live, tap to control)",
    components: [
      "Tile",
      "Entities",
      "Glance",
      "Badges",
      "Gauge",
      "Thermostat",
      "MediaPlayer",
      "LightControl",
      "History",
      "SensorGraph",
      "EntityButton",
      "Weather",
      "Area",
    ],
    notes: [
      "These are Home Assistant's own cards: they show live state and control the device themselves.",
      "Prefer Tile for most devices. Use only entity ids from the home list.",
    ],
  },
  {
    name: "Text and status",
    components: ["TextContent", "MarkDownRenderer", "Callout", "Stat", "Tag", "TagBlock", "EntityList", "ListBlock", "ListItem", "Steps", "StepsItem"],
    notes: ['- Status label: Tag("Open", null, "sm", "warning")'],
  },
  {
    name: "Controls and forms",
    components: [
      "Button",
      "Buttons",
      "Toggle",
      "Slider",
      "Select",
      "SelectItem",
      "RadioGroup",
      "RadioItem",
      "CheckBoxGroup",
      "CheckBoxItem",
      "Input",
      "TextArea",
      "DatePicker",
      "Form",
      "FormControl",
    ],
    notes: [
      "Use these with $variables, Query and Mutation for things no entity card does, like a scene button that sets several devices at once.",
      "Form(name, buttons, fields): the Buttons come second. Primary buttons check the fields first.",
    ],
  },
  {
    name: "Charts and tables",
    components: ["LineChart", "AreaChart", "BarChart", "HorizontalBarChart", "PieChart", "Series", "Table", "Col"],
    notes: [
      'Charts take column arrays: LineChart(history.labels, [Series("Outside", history.values)], "natural", null, "°C").',
      'Table is column-oriented: Table([Col("Device", on.rows.name), Col("State", on.rows.state)]).',
    ],
  },
];

/** Every component named in the Home Assistant prompt. */
export const PROMPT_COMPONENTS = PROMPT_GROUPS.flatMap((g) => g.components);

const MOVIE = `Example — "movie night in the living room":

root = Panel("Movie night", [scene, lights, screen], "Living Room")
scene = Section("One tap", [summary, dimmer, startBtn], "mdi:movie-open")
living = Query("ha_states", {area: "living_room", domain: "light"}, {rows: []})
summary = TextContent(@Count(@Filter(living.rows, "state", "==", "on")) + " lights on", "small")
$dim = [15]
dimmer = Slider("dim", "continuous", 0, 100, 5, [15], "Movie brightness (%)", null, $dim)
startBtn = Button("Start movie", Action([@Run(dimLights), @Run(ceilingOff), @Notify("Enjoy the movie")]), "primary")
lights = Section("Lights", [Tile("light.living_room_lamp"), Tile("light.ceiling")], "mdi:lightbulb-group")
screen = Section("Screen", [MediaPlayer("media_player.tv")], "mdi:television")
dimLights = Mutation("ha_call_service", {domain: "light", service: "turn_on", entity_id: "light.living_room_lamp", data: {brightness_pct: $dim[0]}})
ceilingOff = Mutation("ha_call_service", {domain: "light", service: "turn_off", entity_id: "light.ceiling"})`;

const CLIMATE = `Example — "how warm is it?":

root = Panel("Temperature", [stats, dials, trend])
outside = Query("ha_state", {entity_id: "sensor.outside"}, {value: 0})
history = Query("ha_history", {entity_id: "sensor.outside", hours: 24}, {labels: [], values: [], avg: 0})
stats = Grid([Stat("Outside now", outside.value, "°C"), Stat("24 h average", history.avg, "°C")], 2)
dials = Grid([Thermostat("climate.living_room"), Thermostat("climate.bedroom")], 2)
trend = Section("Last 24 hours", [LineChart(history.labels, [Series("Outside", history.values)], "natural", null, "°C")], "mdi:chart-line")`;

const LIST = `Example — "which lights are on?":

root = Panel("Lights on", [status, list, offBtn])
on = Query("ha_states", {domain: "light", state: "on"}, {rows: []})
status = Callout(@Count(on.rows) > 0 ? "warning" : "success", @Count(on.rows) + " lights on", "Tap a tile to switch one off.")
list = Grid(@Each(on.rows, "l", Tile(l.entity_id, l.name, [])), 2)
offBtn = Button("Turn them off", Action([@Run(allOff), @Run(on)]), "primary")
allOff = Mutation("ha_call_service", {domain: "light", service: "turn_off", entity_id: on.rows.entity_id})`;

export const EXAMPLES = [MOVIE, CLIMATE, LIST];

export function promptOptions(editMode: boolean): PromptOptions {
  return {
    preamble: PREAMBLE,
    additionalRules: RULES,
    examples: EXAMPLES,
    toolExamples: EXAMPLES,
    tools: TOOL_SPECS,
    toolCalls: true,
    bindings: true,
    builtinFunctions: true,
    editMode,
  };
}
