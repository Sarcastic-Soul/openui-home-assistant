/**
 * Library props -> Home Assistant card configs. Pure functions, unit tested; the renderers pass
 * the result to <openui-ha-card>.
 */
import type { Hass } from "../ha/types";

type Config = Record<string, unknown>;
const domainOf = (id: string) => String(id).split(".", 1)[0];

/** A good default tile feature for each domain (none when the entity does not support one). */
export function defaultFeatures(entity: string, hass?: Hass): string[] {
  const attrs = hass?.states[entity]?.attributes ?? {};
  switch (domainOf(entity)) {
    case "light":
      return attrs.supported_color_modes?.some((m: string) => m !== "onoff") === false ? [] : ["light-brightness"];
    case "climate":
      return ["target-temperature"];
    case "water_heater":
      return ["target-temperature"];
    case "media_player":
      return ["media-player-volume-slider"];
    case "cover":
      return ["cover-open-close"];
    case "fan":
      return attrs.percentage_step ? ["fan-speed"] : [];
    case "switch":
    case "input_boolean":
      return ["toggle"];
    case "lock":
      return ["lock-commands"];
    case "valve":
      return ["valve-open-close"];
    case "humidifier":
      return ["target-humidity"];
    case "scene":
    case "script":
    case "button":
    case "input_button":
      return ["button"];
    case "select":
    case "input_select":
      return ["select-options"];
    case "number":
    case "input_number":
      return ["numeric-input"];
    case "sensor":
      return Number.isFinite(Number.parseFloat(hass?.states[entity]?.state ?? "")) ? ["trend-graph"] : [];
    default:
      return [];
  }
}

/** One tile feature config, with the options HA needs filled from the entity. */
export function featureConfig(type: string, entity: string, hass?: Hass): Config {
  const attrs = hass?.states[entity]?.attributes ?? {};
  switch (type) {
    case "climate-hvac-modes":
      return { type, hvac_modes: attrs.hvac_modes ?? [], style: "icons" };
    case "climate-preset-modes":
      return { type, preset_modes: attrs.preset_modes ?? [], style: "dropdown" };
    case "climate-fan-modes":
      return { type, fan_modes: attrs.fan_modes ?? [], style: "dropdown" };
    case "media-player-playback":
      return { type, controls: ["media_previous_track", "media_play_pause", "media_next_track"] };
    case "vacuum-commands":
      return { type, commands: ["start_pause", "stop", "return_home"] };
    case "alarm-modes":
      return { type, modes: ["armed_home", "armed_away", "disarmed"] };
    case "select-options":
      return { type, options: attrs.options ?? [] };
    case "media-player-source":
      return { type, sources: attrs.source_list ?? [] };
    default:
      return { type };
  }
}

export function tileConfig(
  props: { entity: string; name?: string; features?: string[] | null; icon?: string },
  hass?: Hass,
): Config {
  const features = props.features ?? defaultFeatures(props.entity, hass);
  const config: Config = { type: "tile", entity: props.entity, features_position: "bottom", vertical: false };
  if (props.name) config.name = props.name;
  if (props.icon) config.icon = props.icon;
  if (features.length) config.features = features.map((f) => featureConfig(f, props.entity, hass));
  return config;
}

const named = (config: Config, name?: string | null) => (name ? { ...config, name } : config);

export const nativeConfigs = {
  entities: (p: { entities: string[]; title?: string }): Config => ({
    type: "entities",
    entities: p.entities,
    ...(p.title ? { title: p.title } : {}),
  }),
  glance: (p: { entities: string[]; title?: string }): Config => ({
    type: "glance",
    entities: p.entities,
    ...(p.title ? { title: p.title } : {}),
  }),
  badge: (entity: string): Config => ({ type: "entity", entity }),
  gauge: (p: { entity: string; name?: string; min?: number; max?: number }): Config =>
    named(
      {
        type: "gauge",
        entity: p.entity,
        ...(p.min != null ? { min: p.min } : {}),
        ...(p.max != null ? { max: p.max } : {}),
        needle: false,
      },
      p.name,
    ),
  thermostat: (p: { entity: string; name?: string }): Config => named({ type: "thermostat", entity: p.entity }, p.name),
  media: (p: { entity: string }): Config => ({ type: "media-control", entity: p.entity }),
  light: (p: { entity: string; name?: string }): Config => named({ type: "light", entity: p.entity }, p.name),
  history: (p: { entities: string[]; hours?: number; title?: string }): Config => ({
    type: "history-graph",
    entities: p.entities,
    hours_to_show: p.hours ?? 24,
    ...(p.title ? { title: p.title } : {}),
  }),
  sensor: (p: { entity: string; hours?: number; name?: string }): Config =>
    named({ type: "sensor", entity: p.entity, graph: "line", hours_to_show: p.hours ?? 24, detail: 1 }, p.name),
  button: (p: { entity: string; name?: string; icon?: string }): Config =>
    named(
      {
        type: "button",
        entity: p.entity,
        // Scenes and scripts have no useful state to show
        show_state: !["scene", "script", "button", "input_button"].includes(domainOf(p.entity)),
        tap_action: { action: "toggle" },
        ...(p.icon ? { icon: p.icon } : {}),
      },
      p.name,
    ),
  weather: (p: { entity: string }): Config => ({ type: "weather-forecast", entity: p.entity, show_forecast: true }),
  area: (p: { area: string }): Config => ({ type: "area", area: p.area }),
  heading: (p: { text: string; icon?: string }, style: "title" | "subtitle" = "title"): Config => ({
    type: "heading",
    heading: p.text,
    heading_style: style,
    ...(p.icon ? { icon: p.icon } : {}),
  }),
  markdown: (p: { content: string }): Config => ({ type: "markdown", content: p.content, text_only: true }),
};

/** An entity id that is not (yet) in the home: a streamed id still arriving, or a wrong one. */
export function missingEntities(ids: unknown[], hass?: Hass): string[] {
  if (!hass) return [];
  return ids.filter((id): id is string => typeof id === "string").filter((id) => !hass.states[id]);
}
