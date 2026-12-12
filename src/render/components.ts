/**
 * Lit renderers for the Home Assistant library. Entity components become Home Assistant's own
 * cards (<openui-ha-card>); layout, text and controls are plain HTML styled with the user's
 * theme variables, so the panel looks like the rest of the dashboard in light and dark themes.
 */
import { ACTION_STEPS, type ActionPlan } from "@openuidev/lang-core";
import { html, nothing } from "lit";
import { classMap } from "lit/directives/class-map.js";
import { styleMap } from "lit/directives/style-map.js";
import { fieldValidation, stateField, type ComponentRenderer, type RenderContext } from "../card/surface";
import { barChart, lineChart, type ChartSeries } from "./charts";
import { missingEntities, nativeConfigs, tileConfig } from "./native-configs";

type R = Record<string, any>;

/** Grid cells that fit in one column next to each other; everything else takes the full row. */
const NARROW = new Set(["Tile", "EntityButton", "Gauge", "Stat", "Chip", "Area", "Section", "LightControl", "Thermostat"]);
export const isNarrow = (typeName: string) => NARROW.has(typeName);

const cls = (ctx: RenderContext, extra = "") =>
  `oui ${isNarrow(ctx.node.typeName) ? "narrow" : "wide"} ${extra}`.trim();

/** A native HA card for this element: a placeholder while its entities are still streaming in. */
function native(ctx: RenderContext, config: R, entities: unknown[], kind: "card" | "badge" = "card") {
  const pending = ctx.streaming && (ctx.node.partial || missingEntities(entities, ctx.hass).length > 0);
  return html`<openui-ha-card
    class=${cls(ctx, "native")}
    data-type=${ctx.node.typeName}
    kind=${kind}
    .config=${config}
    .hass=${ctx.hass}
    .pending=${pending}
  ></openui-ha-card>`;
}

const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : v == null ? [] : [v]);
const strings = (v: unknown) => list(v).filter((x): x is string => typeof x === "string");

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

const Stack: ComponentRenderer = (ctx) => {
  const p = ctx.props as R;
  return html`<div class=${cls(ctx, p.direction === "horizontal" ? "stack row" : "stack")}>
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

const Text: ComponentRenderer = (ctx) => {
  const p = ctx.props as R;
  return html`<p class=${cls(ctx, `text ${p.variant ?? "body"}`)}>${p.text}</p>`;
};

const Markdown: ComponentRenderer = (ctx) => native(ctx, nativeConfigs.markdown(ctx.props as any), []);

const Callout: ComponentRenderer = (ctx) => {
  const p = ctx.props as R;
  const type = p.variant ?? "info";
  return html`<div class=${cls(ctx, `callout ${type}`)} role=${type === "error" || type === "warning" ? "alert" : "note"}>
    ${p.title ? html`<strong>${p.title}</strong>` : nothing}
    <span>${p.text}</span>
  </div>`;
};

const Divider: ComponentRenderer = (ctx) => html`<hr class=${cls(ctx, "divider")} />`;

const Chip: ComponentRenderer = (ctx) => {
  const p = ctx.props as R;
  return html`<span class=${cls(ctx, `chip ${p.tone ?? "neutral"}`)}>${p.text}</span>`;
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
  const pending = ctx.streaming && (ctx.node.partial || (ctx.hass?.areas ? !ctx.hass.areas[p.area] : false));
  return html`<openui-ha-card
    class=${cls(ctx, "native")}
    data-type="Area"
    .config=${nativeConfigs.area(p as any)}
    .hass=${ctx.hass}
    .pending=${pending}
  ></openui-ha-card>`;
};

// ─── Controls ───

/** Does this click need the form's fields checked first? (react-ui Button's rule) */
function needsValidation(action: ActionPlan | undefined): boolean {
  if (!action?.steps) return true;
  return action.steps.some(
    (s) =>
      s.type === ACTION_STEPS.ToAssistant ||
      s.type === "custom_action" ||
      (s.type === ACTION_STEPS.Run && (s as { refType?: string }).refType === "mutation"),
  );
}

const busy = new WeakMap<object, Set<string>>();

const Button: ComponentRenderer = (ctx) => {
  const p = ctx.props as R;
  const variant = p.variant ?? "primary";
  const id = ctx.node.componentId ?? ctx.node.statementId ?? p.label;
  const running = busy.get(ctx.surface)?.has(id) ?? false;
  const onClick = async () => {
    const action = p.action as ActionPlan | undefined;
    if (ctx.form && variant === "primary" && needsValidation(action) && !ctx.form.validator.validateForm()) return;
    const set = busy.get(ctx.surface) ?? new Set<string>();
    busy.set(ctx.surface, set);
    set.add(id);
    ctx.surface.requestUpdate();
    try {
      await ctx.view.triggerAction(String(p.label), ctx.form?.name, action);
    } finally {
      set.delete(id);
      ctx.surface.requestUpdate();
    }
  };
  return html`<button
    type="button"
    class=${classMap({ btn: true, [variant]: true, busy: running })}
    ?disabled=${ctx.streaming || running}
    @click=${onClick}
  >
    ${p.label}
  </button>`;
};

const Buttons: ComponentRenderer = (ctx) =>
  html`<div class=${cls(ctx, "buttons")}>${ctx.renderNode((ctx.props as R).buttons)}</div>`;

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

const Slider: ComponentRenderer = (ctx) => {
  const p = ctx.props as R;
  const field = stateField<number>(ctx, p.name, p.value, "slider");
  const min = Number(p.min ?? 0);
  const max = Number(p.max ?? 100);
  const value = field.value ?? min;
  return html`<label class=${cls(ctx, "slider")}>
    <span class="slider-head">
      <span>${p.label ?? p.name}</span>
      <output>${value}${p.unit ? html`<small>${p.unit}</small>` : nothing}</output>
    </span>
    <input
      type="range"
      name=${p.name}
      min=${min}
      max=${max}
      step=${p.step ?? 1}
      .value=${String(value)}
      ?disabled=${ctx.streaming}
      @input=${(e: Event) => field.setValue(Number((e.target as HTMLInputElement).value))}
    />
  </label>`;
};

const Input: ComponentRenderer = (ctx) => {
  const p = ctx.props as R;
  const field = stateField<string>(ctx, p.name, p.value, "input");
  const check = fieldValidation(ctx, p.name, p.rules);
  return html`<div class=${cls(ctx, "field")}>
    <input
      class=${classMap({ invalid: !!check.error })}
      name=${p.name}
      type=${p.type ?? "text"}
      placeholder=${p.placeholder ?? ""}
      .value=${field.value == null ? "" : String(field.value)}
      ?disabled=${ctx.streaming}
      aria-invalid=${check.error ? "true" : "false"}
      @input=${(e: Event) => {
        const v = (e.target as HTMLInputElement).value;
        field.setValue(v);
        if (check.error) check.validate(v);
      }}
      @blur=${(e: Event) => check.validate((e.target as HTMLInputElement).value)}
    />
    ${check.error ? html`<span class="error-text">${check.error}</span>` : nothing}
  </div>`;
};

const Select: ComponentRenderer = (ctx) => {
  const p = ctx.props as R;
  const field = stateField<string>(ctx, p.name, p.value, "select");
  const check = fieldValidation(ctx, p.name, p.rules);
  const items = list(p.items).filter((i): i is { props: R } => !!i && typeof i === "object" && "props" in (i as R));
  const current = field.value == null ? "" : String(field.value);
  return html`<div class=${cls(ctx, "field")}>
    <select
      name=${p.name}
      class=${classMap({ invalid: !!check.error })}
      ?disabled=${ctx.streaming}
      @change=${(e: Event) => {
        const v = (e.target as HTMLSelectElement).value;
        field.setValue(v);
        check.validate(v);
      }}
    >
      <option value="" ?selected=${!current} disabled>${p.placeholder ?? "Choose..."}</option>
      ${items.map(
        (i) => html`<option value=${i.props.value} ?selected=${current === String(i.props.value)}>${i.props.label}</option>`,
      )}
    </select>
    ${check.error ? html`<span class="error-text">${check.error}</span>` : nothing}
  </div>`;
};

const SelectItem: ComponentRenderer = () => nothing;
const Series: ComponentRenderer = () => nothing;

const Form: ComponentRenderer = (ctx) => {
  const p = ctx.props as R;
  return ctx.inForm(
    String(p.name),
    () => html`<form class=${cls(ctx, "form")} @submit=${(e: Event) => e.preventDefault()} novalidate>
      ${ctx.renderNode(p.fields)} ${p.buttons ? html`<div class="form-buttons">${ctx.renderNode(p.buttons)}</div>` : nothing}
    </form>`,
  );
};

const FormControl: ComponentRenderer = (ctx) => {
  const p = ctx.props as R;
  return html`<div class=${cls(ctx, "form-control")}>
    <span class="label">${p.label}</span>
    ${ctx.renderNode(p.input)} ${p.hint ? html`<span class="hint">${p.hint}</span>` : nothing}
  </div>`;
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

function seriesOf(value: unknown): ChartSeries[] {
  return list(value)
    .filter((s): s is { props: R } => !!s && typeof s === "object" && "props" in (s as R))
    .map((s) => ({
      name: String(s.props.name ?? ""),
      values: list(s.props.values).map((v) => Number(v)).filter(Number.isFinite),
    }));
}

const BarChart: ComponentRenderer = (ctx) => {
  const p = ctx.props as R;
  return html`<div class=${cls(ctx, "chart-wrap")}>${barChart(list(p.labels).map(String), seriesOf(p.series), p.unit)}</div>`;
};
const LineChart: ComponentRenderer = (ctx) => {
  const p = ctx.props as R;
  return html`<div class=${cls(ctx, "chart-wrap")}>${lineChart(list(p.labels).map(String), seriesOf(p.series), p.unit)}</div>`;
};

const Table: ComponentRenderer = (ctx) => {
  const p = ctx.props as R;
  const rows = list(p.rows).map(list);
  return html`<div class=${cls(ctx, "table-wrap")}>
    <table>
      <thead>
        <tr>
          ${list(p.columns).map((c) => html`<th>${c}</th>`)}
        </tr>
      </thead>
      <tbody>
        ${rows.map((r) => html`<tr>${r.map((c) => html`<td>${ctx.renderNode(c)}</td>`)}</tr>`)}
      </tbody>
    </table>
  </div>`;
};

export const RENDERERS: Record<string, ComponentRenderer> = {
  Panel,
  Section,
  Grid,
  Stack,
  Heading,
  Text,
  Markdown,
  Callout,
  Divider,
  Chip,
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
  Button,
  Buttons,
  Toggle,
  Slider,
  Input,
  Select,
  SelectItem,
  Form,
  FormControl,
  Stat,
  BarChart,
  LineChart,
  Series,
  Table,
};
