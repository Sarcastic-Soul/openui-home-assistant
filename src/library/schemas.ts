/**
 * The Home Assistant components: names, prop schemas (positional order = key order), descriptions,
 * functions and actions. They sit on top of the 82 standard OpenUI components
 * (src/standard/schemas.generated.ts, same schemas as @openuidev/react-ui). No renderers here, so
 * the system prompts are generated in Node (scripts/build-prompt.ts) and the card attaches its Lit
 * renderers to the same definitions (src/library/index.ts).
 */
import { defineAction, defineFunction } from "@openuidev/lang-core";
import { reactive } from "@openuidev/lang-core/runtime";
import { z } from "zod/v4";

// ─── Shared prop pieces ───

const entityId = z.string().describe("Entity id, e.g. light.kitchen_lights");
const children = z.array(z.any());

/** Tile card feature types (https://www.home-assistant.io/dashboards/features/). */
export const TILE_FEATURES = [
  "light-brightness",
  "light-color-temp",
  "light-color-favorites",
  "target-temperature",
  "climate-hvac-modes",
  "climate-preset-modes",
  "climate-fan-modes",
  "target-humidity",
  "media-player-volume-slider",
  "media-player-playback",
  "media-player-source",
  "cover-open-close",
  "cover-position",
  "fan-speed",
  "fan-oscillate",
  "toggle",
  "lock-commands",
  "vacuum-commands",
  "valve-open-close",
  "button",
  "select-options",
  "numeric-input",
  "trend-graph",
  "bar-gauge",
  "alarm-modes",
] as const;

// ─── Component definitions (schema + description) ───

export interface ComponentDef {
  name: string;
  props: z.ZodObject<any>;
  description: string;
}

const def = (name: string, props: z.ZodObject<any>, description: string): ComponentDef => ({
  name,
  props,
  description,
});

export const COMPONENT_DEFS: ComponentDef[] = [
  // Panel layout
  def(
    "Panel",
    z.object({ title: z.string(), children, subtitle: z.string().optional() }),
    "The root of every answer: a titled dashboard panel. Children flow in a responsive grid.",
  ),
  def(
    "Section",
    z.object({ title: z.string(), children, icon: z.string().optional() }),
    "A titled group (native HA heading) with its children in a grid. icon is an mdi: name.",
  ),
  def(
    "Grid",
    z.object({ children, columns: z.number().optional() }),
    "Children side by side in equal columns (1-4); wraps on narrow screens.",
  ),
  def(
    "Heading",
    z.object({ text: z.string(), subtitle: z.string().optional(), icon: z.string().optional() }),
    "A native Home Assistant heading.",
  ),
  def(
    "Stat",
    z.object({
      label: z.string(),
      value: z.any(),
      unit: z.string().optional(),
      tone: z.enum(["neutral", "good", "warn", "bad"]).optional(),
    }),
    "A big number with a label, for values computed from queries.",
  ),
  def(
    "Toggle",
    z.object({
      name: z.string(),
      label: z.string(),
      value: reactive(z.boolean().optional()),
    }),
    "An on/off switch. Bind value to a $variable to use it in expressions or mutations.",
  ),
  // Native Home Assistant entity cards (live state, tap to control)
  def(
    "Tile",
    z.object({
      entity: entityId,
      name: z.string().optional(),
      features: z.array(z.enum(TILE_FEATURES)).optional(),
      icon: z.string().optional(),
    }),
    "Native HA tile for one entity: live state, tap to toggle, and controls. features picks the " +
      "controls under it; leave it out for a good default per domain (brightness for lights, " +
      "target temperature for climate, volume for media players, open/close for covers), or [] for none.",
  ),
  def(
    "Entities",
    z.object({ entities: z.array(entityId), title: z.string().optional() }),
    "Native entities card: one row per entity with its toggle, slider or state.",
  ),
  def(
    "Glance",
    z.object({ entities: z.array(entityId), title: z.string().optional() }),
    "Native glance card: a compact row of entity icons and states.",
  ),
  def(
    "Badges",
    z.object({ entities: z.array(entityId) }),
    "Native entity badges in a row: tiny state pills for a quick summary.",
  ),
  def(
    "Gauge",
    z.object({
      entity: entityId,
      name: z.string().optional(),
      min: z.number().optional(),
      max: z.number().optional(),
    }),
    "Native gauge for one numeric sensor.",
  ),
  def(
    "Thermostat",
    z.object({ entity: entityId, name: z.string().optional() }),
    "Native thermostat dial for a climate or water_heater entity.",
  ),
  def(
    "MediaPlayer",
    z.object({ entity: entityId }),
    "Native media control card: artwork, title, play/pause, next, volume.",
  ),
  def(
    "LightControl",
    z.object({ entity: entityId, name: z.string().optional() }),
    "Native light card with a large brightness dial.",
  ),
  def(
    "History",
    z.object({
      entities: z.array(entityId),
      hours: z.number().optional(),
      title: z.string().optional(),
    }),
    "Native history graph of entity states over the last hours (default 24).",
  ),
  def(
    "SensorGraph",
    z.object({ entity: entityId, hours: z.number().optional(), name: z.string().optional() }),
    "Native sensor card: current value with a line graph.",
  ),
  def(
    "EntityButton",
    z.object({ entity: entityId, name: z.string().optional(), icon: z.string().optional() }),
    "Native big button for one entity: tap toggles it, runs a scene or script.",
  ),
  def("Weather", z.object({ entity: entityId }), "Native weather forecast card."),
  def(
    "Area",
    z.object({ area: z.string().describe("Area id, e.g. living_room") }),
    "Native area card: a room summary with its sensors and quick toggles.",
  ),
];

export const ROOT = "Panel";

/** Groups of the Home Assistant components (the standard ones keep react-ui's groups). */
export const COMPONENT_GROUPS = [
  {
    name: "Home Assistant layout",
    components: ["Panel", "Section", "Grid", "Heading", "Stat", "Toggle"],
    notes: ["Panel is the root. Use Section to group devices by room or purpose."],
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
];

// ─── Functions (pure, run in the card) ───

export const FUNCTIONS = [
  defineFunction({
    name: "Percent",
    description: "part / total as a percentage, rounded to decimals (default 0). 0 when total is 0.",
    params: z.object({ part: z.number(), total: z.number(), decimals: z.number().optional() }),
    returns: z.number(),
    fn: ({ part, total, decimals }) => {
      if (!total) return 0;
      const f = 10 ** (decimals ?? 0);
      return Math.round((part / total) * 100 * f) / f;
    },
  }),
  defineFunction({
    name: "BrightnessPct",
    description: "A light's brightness attribute (0-255) as a percentage (0-100).",
    params: z.object({ brightness: z.number() }),
    returns: z.number(),
    fn: ({ brightness }) => Math.round((Math.max(0, Math.min(255, brightness)) / 255) * 100),
  }),
  defineFunction({
    name: "Readable",
    description: 'A state value made readable: "heat_cool" -> "Heat cool".',
    params: z.object({ value: z.string() }),
    returns: z.string(),
    fn: ({ value }) => {
      const s = String(value).replace(/_/g, " ").trim();
      return s ? s[0].toUpperCase() + s.slice(1) : s;
    },
  }),
];

// ─── Custom actions (handled by the card) ───

export const ACTIONS = [
  defineAction({
    name: "MoreInfo",
    description: "Open Home Assistant's own detail dialog for an entity.",
    params: z.object({ entity: z.string() }),
  }),
  defineAction({
    name: "Navigate",
    description: "Go to another Home Assistant page, e.g. /config/devices or /lovelace/0.",
    params: z.object({ path: z.string() }),
  }),
  defineAction({
    name: "Notify",
    description: "Show a short toast message at the bottom of the screen.",
    params: z.object({ message: z.string() }),
  }),
];
