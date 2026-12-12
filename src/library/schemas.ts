/**
 * The Home Assistant component library: names, prop schemas (positional order = key order),
 * descriptions, functions and actions. No renderers here, so the system prompt is generated from
 * this file in Node (scripts/build-prompt.ts) and the card attaches its Lit renderers to the same
 * definitions (src/library/index.ts).
 */
import { action, defineAction, defineFunction } from "@openuidev/lang-core";
import { reactive } from "@openuidev/lang-core/runtime";
import { z } from "zod/v4";

// ─── Shared prop pieces ───

const entityId = z.string().describe("Entity id, e.g. light.kitchen_lights");
const children = z.array(z.any());

/** Validation rules for form inputs (spec section 5.4). */
export const rulesSchema = z
  .object({
    required: z.boolean().optional(),
    email: z.boolean().optional(),
    url: z.boolean().optional(),
    numeric: z.boolean().optional(),
    min: z.number().optional(),
    max: z.number().optional(),
    minLength: z.number().optional(),
    maxLength: z.number().optional(),
    pattern: z.string().optional(),
  })
  .optional();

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

export const SelectItemDef = def(
  "SelectItem",
  z.object({ value: z.string(), label: z.string() }),
  "One option of a Select.",
);
export const SeriesDef = def(
  "Series",
  z.object({ name: z.string(), values: z.array(z.number()) }),
  "One named data series for BarChart or LineChart.",
);

// Placeholder refs are created by defineComponent; these schemas are reused there, so a slot
// that takes only SelectItem or Series refers to the same schema objects.
const selectItemRef = SelectItemDef.props;
const seriesRef = SeriesDef.props;

export const FormControlDef = def(
  "FormControl",
  z.object({ label: z.string(), input: z.any(), hint: z.string().optional() }),
  "A labelled form field: wraps one Input, Select, Toggle or Slider.",
);

export const COMPONENT_DEFS: ComponentDef[] = [
  // Layout and text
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
    "Stack",
    z.object({ children, direction: z.enum(["vertical", "horizontal"]).optional() }),
    "Children in one column (default) or one row.",
  ),
  def(
    "Heading",
    z.object({ text: z.string(), subtitle: z.string().optional(), icon: z.string().optional() }),
    "A native Home Assistant heading.",
  ),
  def(
    "Text",
    z.object({
      text: z.string(),
      variant: z.enum(["body", "secondary", "title", "caption"]).optional(),
    }),
    "Plain text. Numbers and expressions are fine: Text(\"Average \" + @Round(avg, 1)).",
  ),
  def("Markdown", z.object({ content: z.string() }), "Markdown text (native markdown card)."),
  def(
    "Callout",
    z.object({
      variant: z.enum(["info", "success", "warning", "error"]),
      text: z.string(),
      title: z.string().optional(),
    }),
    "A highlighted note, tip or warning.",
  ),
  def("Divider", z.object({}), "A thin separator line."),
  def(
    "Chip",
    z.object({ text: z.string(), tone: z.enum(["neutral", "good", "warn", "bad"]).optional() }),
    "A small status label.",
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
  // Controls bound to OpenUI state, queries and mutations
  def(
    "Button",
    z.object({
      label: z.string(),
      action: action().optional(),
      variant: z.enum(["primary", "secondary", "danger"]).optional(),
    }),
    "A button that runs an action: @Run(mutation), @Set, @Reset, @ToAssistant, @OpenUrl, " +
      "@MoreInfo, @Navigate, @Notify, or Action([...]) for several. Without an action it asks " +
      "the assistant with its label. Inside a Form, primary buttons check the fields first.",
  ),
  def("Buttons", z.object({ buttons: z.array(z.any()) }), "Buttons in a row."),
  def(
    "Toggle",
    z.object({
      name: z.string(),
      label: z.string(),
      value: reactive(z.boolean().optional()),
    }),
    "An on/off switch. Bind value to a $variable to use it in expressions or mutations.",
  ),
  def(
    "Slider",
    z.object({
      name: z.string(),
      min: z.number(),
      max: z.number(),
      step: z.number().optional(),
      label: z.string().optional(),
      unit: z.string().optional(),
      value: reactive(z.number().optional()),
    }),
    "A slider. Bind value to a $variable, e.g. a brightness for a Mutation.",
  ),
  def(
    "Input",
    z.object({
      name: z.string(),
      placeholder: z.string().optional(),
      type: z.enum(["text", "number", "email", "url", "password"]).optional(),
      rules: rulesSchema,
      value: reactive(z.string().optional()),
    }),
    "A text field with optional validation rules.",
  ),
  def(
    "Select",
    z.object({
      name: z.string(),
      items: z.array(selectItemRef),
      placeholder: z.string().optional(),
      rules: rulesSchema,
      value: reactive(z.string().optional()),
    }),
    "A dropdown of SelectItem options.",
  ),
  SelectItemDef,
  def(
    "Form",
    z.object({ name: z.string(), fields: z.array(FormControlDef.props), buttons: z.any().optional() }),
    "A form: FormControl fields and a Buttons row. Values are validated and sent with actions.",
  ),
  FormControlDef,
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
    "BarChart",
    z.object({ labels: z.array(z.string()), series: z.array(seriesRef), unit: z.string().optional() }),
    "A bar chart of numbers you computed or got from a Query.",
  ),
  def(
    "LineChart",
    z.object({ labels: z.array(z.string()), series: z.array(seriesRef), unit: z.string().optional() }),
    "A line chart of numbers you computed or got from a Query.",
  ),
  SeriesDef,
  def(
    "Table",
    z.object({ columns: z.array(z.string()), rows: z.array(z.array(z.any())) }),
    "A table: column titles and rows (lists of cells; a cell may be a component).",
  ),
];

export const ROOT = "Panel";

export const COMPONENT_GROUPS = [
  {
    name: "Layout and text",
    components: ["Panel", "Section", "Grid", "Stack", "Heading", "Text", "Markdown", "Callout", "Divider", "Chip"],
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
  {
    name: "Controls, data and forms",
    components: [
      "Button",
      "Buttons",
      "Toggle",
      "Slider",
      "Input",
      "Select",
      "SelectItem",
      "Form",
      "FormControl",
      "Stat",
      "BarChart",
      "LineChart",
      "Series",
      "Table",
    ],
    notes: [
      "Use these with $variables, Query and Mutation for things no entity card does, like a scene button that sets several devices at once.",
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
    name: "Label",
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
