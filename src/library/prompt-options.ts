/** Prompt options for the Home Assistant library (used by scripts/build-prompt.ts). */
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
];

const MOVIE = `Example — "movie night in the living room":

root = Panel("Movie night", [scene, lights, screen], "Living Room")
scene = Section("One tap", [summary, dimmer, startBtn], "mdi:movie-open")
living = Query("ha_states", {area: "living_room", domain: "light"}, {rows: []})
summary = Text(@Count(@Filter(living.rows, "state", "==", "on")) + " lights on", "secondary")
$dim = 15
dimmer = Slider("dim", 0, 100, 5, "Movie brightness", "%", $dim)
startBtn = Button("Start movie", Action([@Run(dimLights), @Run(ceilingOff), @Notify("Enjoy the movie")]), "primary")
lights = Section("Lights", [Tile("light.living_room_lamp"), Tile("light.ceiling")], "mdi:lightbulb-group")
screen = Section("Screen", [MediaPlayer("media_player.tv")], "mdi:television")
dimLights = Mutation("ha_call_service", {domain: "light", service: "turn_on", entity_id: "light.living_room_lamp", data: {brightness_pct: $dim}})
ceilingOff = Mutation("ha_call_service", {domain: "light", service: "turn_off", entity_id: "light.ceiling"})`;

const CLIMATE = `Example — "how warm is it?":

root = Panel("Temperature", [stats, dials, trend])
outside = Query("ha_state", {entity_id: "sensor.outside"}, {value: 0})
history = Query("ha_history", {entity_id: "sensor.outside", hours: 24}, {labels: [], values: [], avg: 0})
stats = Grid([Stat("Outside now", outside.value, "°C"), Stat("24 h average", history.avg, "°C")], 2)
dials = Grid([Thermostat("climate.living_room"), Thermostat("climate.bedroom")], 2)
trend = Section("Last 24 hours", [LineChart(history.labels, [Series("Outside", history.values)], "°C")], "mdi:chart-line")`;

const LIST = `Example — "which lights are on?":

root = Panel("Lights on", [status, list, offBtn])
on = Query("ha_states", {domain: "light", state: "on"}, {rows: []})
status = Callout(@Count(on.rows) > 0 ? "warning" : "success", @Count(on.rows) + " lights on")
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
