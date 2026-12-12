/**
 * Lit renderers for the Home Assistant components, plus the standard ones from ./standard.
 * Entity components become Home Assistant's own cards (<openui-ha-card>); layout, text and
 * controls are plain HTML styled with the user's theme variables, so the panel looks like the rest
 * of the dashboard in light and dark themes.
 */
import { html, nothing } from "lit";
import { styleMap } from "lit/directives/style-map.js";
import { stateField, type ComponentRenderer } from "../card/surface";
import { native } from "./native";
import { missingEntities, nativeConfigs, tileConfig } from "./native-configs";
import { CARDS } from "./standard/cards";
import { CONTENT } from "./standard/content";
import { DATA } from "./standard/data";
import { FORMS } from "./standard/forms";
import { LAYOUT } from "./standard/layout";
import { cls, strings, type R } from "./util";

export { isNarrow } from "./util";

// ─── Layout and text ───

const Panel: ComponentRenderer = (ctx) => {
  const p = ctx.props as R;
  return html`<section class="panel oui">
    <header class="panel-head">
      <h2>${p.title}</h2>
      ${p.subtitle ? html`<p>${p.subtitle}</p>` : nothing}
    </header>
    <div class="panel-grid">${ctx.renderNode(p.children)}</div>
  </section>`;
};

const Section: ComponentRenderer = (ctx) => {
  const p = ctx.props as R;
  return html`<section class=${cls(ctx, "section")}>
    <openui-ha-card
      class="section-head"
      .config=${nativeConfigs.heading({ text: p.title, icon: p.icon ?? undefined })}
      .hass=${ctx.hass}
    ></openui-ha-card>
    <div class="section-grid">${ctx.renderNode(p.children)}</div>
  </section>`;
};

const Grid: ComponentRenderer = (ctx) => {
  const p = ctx.props as R;
  const cols = Math.min(Math.max(Math.round(Number(p.columns) || 0), 0), 4);
  const style = cols ? { "--cols": String(cols) } : {};
  return html`<div class=${cls(ctx, cols ? "grid fixed" : "grid")} style=${styleMap(style)}>
    ${ctx.renderNode(p.children)}
  </div>`;
};

const Heading: ComponentRenderer = (ctx) => {
  const p = ctx.props as R;
  return html`<div class=${cls(ctx, "heading")}>
    <openui-ha-card .config=${nativeConfigs.heading({ text: p.text, icon: p.icon ?? undefined })} .hass=${ctx.hass}></openui-ha-card>
    ${p.subtitle ? html`<p class="muted">${p.subtitle}</p>` : nothing}
  </div>`;
};

// ─── Native entity cards ───

const Tile: ComponentRenderer = (ctx) => {
  const p = ctx.props as R;
  return native(ctx, tileConfig(p as any, ctx.hass), [p.entity]);
};
const Entities: ComponentRenderer = (ctx) => {
  const p = ctx.props as R;
  return native(ctx, nativeConfigs.entities({ entities: strings(p.entities), title: p.title }), strings(p.entities));
};
const Glance: ComponentRenderer = (ctx) => {
  const p = ctx.props as R;
  return native(ctx, nativeConfigs.glance({ entities: strings(p.entities), title: p.title }), strings(p.entities));
};
const Badges: ComponentRenderer = (ctx) => {
  const ids = strings((ctx.props as R).entities);
  return html`<div class=${cls(ctx, "badges")}>
    ${ids.map(
      (id) => html`<openui-ha-card
        kind="badge"
        .config=${nativeConfigs.badge(id)}
        .hass=${ctx.hass}
        .pending=${ctx.streaming && missingEntities([id], ctx.hass).length > 0}
      ></openui-ha-card>`,
    )}
  </div>`;
};
const Gauge: ComponentRenderer = (ctx) => native(ctx, nativeConfigs.gauge(ctx.props as any), [ctx.props.entity]);
const Thermostat: ComponentRenderer = (ctx) =>
  native(ctx, nativeConfigs.thermostat(ctx.props as any), [ctx.props.entity]);
const MediaPlayer: ComponentRenderer = (ctx) => native(ctx, nativeConfigs.media(ctx.props as any), [ctx.props.entity]);
const LightControl: ComponentRenderer = (ctx) => native(ctx, nativeConfigs.light(ctx.props as any), [ctx.props.entity]);
const History: ComponentRenderer = (ctx) => {
  const p = ctx.props as R;
  const ids = strings(p.entities);
  return native(ctx, nativeConfigs.history({ entities: ids, hours: p.hours ?? undefined, title: p.title }), ids);
};
const SensorGraph: ComponentRenderer = (ctx) => native(ctx, nativeConfigs.sensor(ctx.props as any), [ctx.props.entity]);
const EntityButton: ComponentRenderer = (ctx) =>
  native(ctx, nativeConfigs.button(ctx.props as any), [ctx.props.entity]);
const Weather: ComponentRenderer = (ctx) => native(ctx, nativeConfigs.weather(ctx.props as any), [ctx.props.entity]);
const Area: ComponentRenderer = (ctx) => {
  const p = ctx.props as R;
  const pending = ctx.pending || (ctx.streaming && (ctx.hass?.areas ? !ctx.hass.areas[p.area] : false));
  return html`<openui-ha-card
    class=${cls(ctx, "native")}
    data-type="Area"
    .config=${nativeConfigs.area(p as any)}
    .hass=${ctx.hass}
    .pending=${pending}
  ></openui-ha-card>`;
};

// ─── Controls and data ───

const Toggle: ComponentRenderer = (ctx) => {
  const p = ctx.props as R;
  const field = stateField<boolean>(ctx, p.name, p.value, "switch");
  const checked = Boolean(field.value);
  return html`<label class=${cls(ctx, "toggle")}>
    <span>${p.label}</span>
    <input
      type="checkbox"
      role="switch"
      name=${p.name}
      .checked=${checked}
      ?disabled=${ctx.streaming}
      @change=${(e: Event) => field.setValue((e.target as HTMLInputElement).checked)}
    />
  </label>`;
};

const Stat: ComponentRenderer = (ctx) => {
  const p = ctx.props as R;
  const v = p.value;
  const shown = typeof v === "number" ? (Number.isInteger(v) ? v : Math.round(v * 10) / 10) : v ?? "–";
  return html`<div class=${cls(ctx, `stat ${p.tone ?? "neutral"}`)}>
    <span class="stat-label">${p.label}</span>
    <span class="stat-value">${typeof shown === "object" ? ctx.renderNode(shown) : shown}${p.unit ? html`<small>${p.unit}</small>` : nothing}</span>
  </div>`;
};

/** The Home Assistant components. */
const HOME = {
  Panel,
  Section,
  Grid,
  Heading,
  Stat,
  Toggle,
  Tile,
  Entities,
  Glance,
  Badges,
  Gauge,
  Thermostat,
  MediaPlayer,
  LightControl,
  History,
  SensorGraph,
  EntityButton,
  Weather,
  Area,
};

/** Every renderer: the Home Assistant components and the 82 standard ones. */
export const RENDERERS: Record<string, ComponentRenderer> = {
  ...LAYOUT,
  ...CONTENT,
  ...DATA,
  ...FORMS,
  ...CARDS,
  ...HOME,
};
