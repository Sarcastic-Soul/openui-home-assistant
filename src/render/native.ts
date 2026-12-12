/** Draw a Home Assistant card (<openui-ha-card>) for a component. */
import { html } from "lit";
import { styleMap } from "lit/directives/style-map.js";
import type { RenderContext } from "../card/surface";
import { missingEntities } from "./native-configs";
import { cls, type R } from "./util";

/**
 * About how tall Home Assistant draws a card, so its placeholder takes the same room and nothing
 * below it moves when the real card arrives (measured on HA 2026.12 with the default theme).
 */
export function expectedHeight(config: R): number {
  const features = Array.isArray(config.features) ? config.features.length : 0;
  switch (config.type) {
    case "tile":
      return 56 + 54 * features;
    case "media-control":
      return 167;
    case "thermostat":
    case "light":
      return 225;
    case "gauge":
      return 140;
    case "sensor":
      return 167;
    case "history-graph":
      return 200;
    case "weather-forecast":
      return 81;
    case "area":
      return 156;
    case "entities":
      return 67 + 50 * (Array.isArray(config.entities) ? config.entities.length : 1);
    default:
      return 56;
  }
}

/**
 * A native HA card: a placeholder while its statement is still being written or its entities
 * have not arrived yet. `progressive` cards (markdown) show their text while it streams.
 */
export function native(
  ctx: RenderContext,
  config: R,
  entities: unknown[],
  opts: { kind?: "card" | "badge"; progressive?: boolean; extra?: string } = {},
) {
  const pending = opts.progressive
    ? false
    : ctx.pending || (ctx.streaming && missingEntities(entities, ctx.hass).length > 0);
  return html`<openui-ha-card
    class=${cls(ctx, `native ${opts.extra ?? ""}`)}
    data-type=${ctx.node.typeName}
    kind=${opts.kind ?? "card"}
    .config=${config}
    .hass=${ctx.hass}
    .pending=${pending}
    style=${styleMap({ "--openui-skeleton-height": `${expectedHeight(config)}px` })}
  ></openui-ha-card>`;
}
