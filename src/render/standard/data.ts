/** Standard tables and charts. */
import { ref } from "lit/directives/ref.js";
import { html, nothing } from "lit";
import { classMap } from "lit/directives/class-map.js";
import type { ComponentRenderer } from "../../card/surface";
import {
  cartesianChart,
  horizontalBarChart,
  pieChart,
  radarChart,
  radialChart,
  scatterChart,
  singleStackedBar,
  type ChartSeries,
  type ScatterSet,
  setChartWidth,
} from "../charts";
import { cls, elements, list, text, type R } from "../util";

/** Table([Col(label, data, type)]): column-oriented, a cell may be a component. */
const Table: ComponentRenderer = (ctx) => {
  const cols = elements((ctx.props as R).columns, "Col").map((c) => ({
    label: text(c.props.label),
    data: list(c.props.data),
    type: c.props.type as string | undefined,
  }));
  const rows = Math.max(0, ...cols.map((c) => c.data.length));
  return html`<div class=${cls(ctx, "table-wrap")}>
    <table>
      <thead>
        <tr>
          ${cols.map((c) => html`<th class=${c.type === "number" ? "num" : ""} scope="col">${c.label}</th>`)}
        </tr>
      </thead>
      <tbody>
        ${Array.from(
          { length: rows },
          (_, r) =>
            html`<tr>
              ${cols.map((c) => html`<td class=${c.type === "number" ? "num" : ""}>${ctx.renderNode(c.data[r])}</td>`)}
            </tr>`,
        )}
      </tbody>
    </table>
  </div>`;
};

const Col: ComponentRenderer = () => nothing;

interface EditColumn {
  type: string;
  key: string;
  header: string;
  options?: { value: string; label: string }[];
}

/**
 * EditableTable(name, columns, data): cells are inputs; "Save changes" stores the rows as the
 * field `name` and triggers the "Save Changes" action, like react-ui.
 */
const EditableTable: ComponentRenderer = (ctx) => {
  const p = ctx.props as R;
  const name = text(p.name) || "table";
  const columns: EditColumn[] = list(p.columns)
    .filter((c): c is R => !!c && typeof c === "object")
    .map((c, i) => ({ type: String(c.type ?? "text"), key: String(c.key ?? `col${i}`), header: text(c.header ?? c.key), options: c.options }));
  const base = list(p.data)
    .filter((r): r is R => !!r && typeof r === "object")
    .map((r) => ({ id: String(r.id), values: list(r.values).map((v) => (v == null ? "" : v)) }));
  const [edits, setEdits] = ctx.local<Record<string, unknown[]>>("edits", {});
  const rows = base.map((r) => ({ id: r.id, values: edits[r.id] ?? r.values }));
  const changed = base.reduce(
    (n, r) => n + (edits[r.id] ? edits[r.id].filter((v, i) => String(v) !== String(r.values[i] ?? "")).length : 0),
    0,
  );
  const set = (id: string, col: number, value: unknown) => {
    const row = rows.find((r) => r.id === id)!;
    const values = [...row.values];
    values[col] = value;
    setEdits({ ...edits, [id]: values });
  };
  const save = () => {
    const out = rows.map((r) => Object.fromEntries([["id", r.id], ...columns.map((c, i) => [c.key, r.values[i]])]));
    ctx.view.setFieldValue(ctx.form?.name, "EditableTable", name, out);
    void ctx.view.triggerAction("Save Changes", name);
  };
  const cell = (r: { id: string; values: unknown[] }, c: EditColumn, i: number) => {
    const v = r.values[i] ?? "";
    const label = `${c.header} ${r.id}`;
    if (c.type === "select") {
      return html`<select aria-label=${label} ?disabled=${ctx.streaming} @change=${(e: Event) => set(r.id, i, (e.target as HTMLSelectElement).value)}>
        ${list(c.options).map((o) => html`<option value=${(o as R).value} ?selected=${String(v) === String((o as R).value)}>${(o as R).label}</option>`)}
      </select>`;
    }
    const type = c.type === "number" ? "number" : c.type === "date-single" ? "date" : c.type === "url" ? "url" : "text";
    return html`<input
      aria-label=${label}
      type=${type}
      .value=${String(v)}
      ?disabled=${ctx.streaming}
      @change=${(e: Event) => {
        const raw = (e.target as HTMLInputElement).value;
        set(r.id, i, type === "number" && raw !== "" ? Number(raw) : raw);
      }}
    />`;
  };
  return html`<div class=${cls(ctx, "table-wrap editable")}>
    <table>
      <thead>
        <tr>
          ${columns.map((c) => html`<th scope="col">${c.header}</th>`)}
        </tr>
      </thead>
      <tbody>
        ${rows.map((r) => html`<tr>${columns.map((c, i) => html`<td>${cell(r, c, i)}</td>`)}</tr>`)}
      </tbody>
    </table>
    <div class=${classMap({ "changes-bar": true, active: changed > 0 })}>
      <span>${changed ? `${changed} change${changed === 1 ? "" : "s"}` : "No changes"}</span>
      <button type="button" class="btn secondary small" ?disabled=${!changed} @click=${() => setEdits({})}>Reset</button>
      <button type="button" class="btn primary small" ?disabled=${!changed || ctx.streaming} @click=${save}>Save changes</button>
    </div>
  </div>`;
};

/** Series(category, values) refs as plain series. */
export function seriesOf(value: unknown): ChartSeries[] {
  return elements(value, "Series").map((s) => ({
    name: text(s.props.category ?? s.props.name),
    values: list(s.props.values).map((v) => (v == null ? Number.NaN : Number(v))),
  }));
}

const labelsOf = (v: unknown) => list(v).map((l) => text(l));
const valuesOf = (v: unknown) =>
  list(v).map((x) => (x && typeof x === "object" && "props" in (x as R) ? Number((x as R).props.value) : Number(x)));

/** Live chart boxes: the observer of each, and the latest width setter for it. */
const watched = new WeakMap<Element, { width: number; set: (w: number) => void }>();
const observer =
  typeof ResizeObserver === "undefined"
    ? null
    : new ResizeObserver((entries) => {
        for (const e of entries) {
          const rec = watched.get(e.target);
          const w = Math.round(e.contentRect.width);
          if (rec && w > 0 && Math.abs(w - rec.width) >= 2) {
            rec.width = w;
            rec.set(w);
          }
        }
      });

/**
 * Draw a chart at the width of its box (measured, then redrawn when it changes), so the SVG is
 * drawn 1:1 and its labels keep a fixed pixel size instead of growing with the panel.
 */
const wrap = (ctx: Parameters<ComponentRenderer>[0], draw: () => unknown) => {
  const [width, setWidth] = ctx.local("chart-width", 0);
  setChartWidth(width);
  const chart = draw();
  const track = (el: Element | undefined) => {
    if (!el || !observer) return;
    const rec = watched.get(el);
    if (!rec) {
      watched.set(el, { width: 0, set: setWidth });
      observer.observe(el);
      return;
    }
    // Lit may reuse this box for another chart (a tab switch): give that chart the known width
    rec.set = setWidth;
    if (rec.width && Math.abs(rec.width - width) >= 2) queueMicrotask(() => setWidth(rec.width));
  };
  return html`<div class=${cls(ctx, "chart-wrap")} data-type=${ctx.node.typeName} ${ref(track)}>${chart}</div>`;
};

const cartesian =
  (kind: "bar" | "line" | "area"): ComponentRenderer =>
  (ctx) => {
    const p = ctx.props as R;
    return wrap(ctx, () =>
      cartesianChart(labelsOf(p.labels), seriesOf(p.series), {
        kind,
        variant: p.variant,
        xLabel: text(p.xLabel) || undefined,
        yLabel: text(p.yLabel) || undefined,
        height: p.height,
      }),
    );
  };

const HorizontalBarChart: ComponentRenderer = (ctx) => {
  const p = ctx.props as R;
  return wrap(ctx, () =>
    horizontalBarChart(labelsOf(p.labels), seriesOf(p.series), {
      variant: p.variant,
      xLabel: text(p.xLabel) || undefined,
      yLabel: text(p.yLabel) || undefined,
    }),
  );
};

const RadarChart: ComponentRenderer = (ctx) => {
  const p = ctx.props as R;
  return wrap(ctx, () => radarChart(labelsOf(p.labels), seriesOf(p.series)));
};

const PieChart: ComponentRenderer = (ctx) => {
  const p = ctx.props as R;
  return wrap(ctx, () => pieChart(labelsOf(p.labels), valuesOf(p.values), { variant: p.variant, appearance: p.appearance }));
};

const RadialChart: ComponentRenderer = (ctx) => {
  const p = ctx.props as R;
  return wrap(ctx, () => radialChart(labelsOf(p.labels), valuesOf(p.values)));
};

const SingleStackedBarChart: ComponentRenderer = (ctx) => {
  const p = ctx.props as R;
  return wrap(ctx, () => singleStackedBar(labelsOf(p.labels), valuesOf(p.values)));
};

const ScatterChart: ComponentRenderer = (ctx) => {
  const p = ctx.props as R;
  const sets: ScatterSet[] = elements(p.datasets, "ScatterSeries").map((s) => ({
    name: text(s.props.name),
    points: elements(s.props.points, "Point")
      .map((pt) => ({
        x: Number(pt.props.x),
        y: Number(pt.props.y),
        ...(pt.props.z != null ? { z: Number(pt.props.z) } : {}),
      }))
      .filter((pt) => Number.isFinite(pt.x) && Number.isFinite(pt.y)),
  }));
  return wrap(ctx, () => scatterChart(sets, { xLabel: text(p.xLabel) || undefined, yLabel: text(p.yLabel) || undefined }));
};

/** Parts of charts: drawn by their chart. */
const part: ComponentRenderer = () => nothing;

/** A Slice on its own: its category and value, like a legend entry. */
const Slice: ComponentRenderer = (ctx) => {
  const p = ctx.props as R;
  return html`<span class=${cls(ctx, "legend slice-item")}><span><i style="background:var(--oui-series-1)"></i>${text(p.category)} <b>${text(p.value)}</b></span></span>`;
};

export const DATA = {
  Table,
  Col,
  EditableTable,
  BarChart: cartesian("bar"),
  LineChart: cartesian("line"),
  AreaChart: cartesian("area"),
  RadarChart,
  HorizontalBarChart,
  Series: part,
  PieChart,
  RadialChart,
  SingleStackedBarChart,
  Slice,
  ScatterChart,
  ScatterSeries: part,
  Point: part,
};
