/**
 * SVG charts for the standard chart components (BarChart, LineChart, AreaChart,
 * HorizontalBarChart, RadarChart, PieChart, RadialChart, SingleStackedBarChart, ScatterChart).
 *
 * Series colours come from --oui-series-1..8 (a fixed order, checked for colour-blind
 * separation; dark mode has its own steps, see styles.ts). Text uses the theme's text colours.
 * Every mark has a <title> tooltip, and charts with two or more series get a legend.
 */
import { html, nothing, svg, type TemplateResult } from "lit";

export interface ChartSeries {
  name: string;
  values: number[];
}

export const SERIES_COUNT = 8;
export const seriesColor = (i: number) => `var(--oui-series-${(i % SERIES_COUNT) + 1})`;

/**
 * Width of the chart being drawn, in CSS pixels. The SVG viewBox uses it 1:1, so text and lines
 * keep their CSS size at any width. The renderer measures its box and sets it before drawing.
 */
let W = 360;
export function setChartWidth(px: number): void {
  W = Math.round(Math.min(Math.max(px || 360, 200), 1600));
}

/** Round axis bounds and 3-6 tick values that read well. */
export function niceTicks(values: number[], opts: { zero?: boolean } = {}): { min: number; max: number; ticks: number[] } {
  const finite = values.filter(Number.isFinite);
  if (!finite.length) return { min: 0, max: 1, ticks: [0, 0.5, 1] };
  let lo = Math.min(...finite);
  let hi = Math.max(...finite);
  // Bars start at zero; lines of e.g. temperatures read better close to their data
  if (opts.zero) {
    lo = Math.min(lo, 0);
    hi = Math.max(hi, 0);
  } else if (lo > 0 && lo < hi * 0.4) {
    lo = 0;
  }
  if (lo === hi) {
    const pad = Math.abs(lo) * 0.1 || 1;
    lo -= pad;
    hi += pad;
  }
  const rough = (hi - lo) / 4;
  const mag = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= rough) ?? 10 * mag;
  const min = Math.floor(lo / step) * step;
  const max = Math.ceil(hi / step) * step;
  const ticks: number[] = [];
  for (let t = min; t <= max + step / 2; t += step) ticks.push(Math.round(t / step) * step);
  return { min, max, ticks };
}

/** 1234 -> "1.2k", 0.5 -> "0.5", 21.25 -> "21.3". */
export function fmt(n: number): string {
  const a = Math.abs(n);
  if (a >= 1e6) return `${trim(n / 1e6)}M`;
  if (a >= 1e4) return `${trim(n / 1e3)}k`;
  if (a >= 100) return String(Math.round(n));
  return trim(n);
}
const trim = (n: number) => String(Math.round(n * 10) / 10);

const tip = (label: string, value: number, unit?: string) => `${label ? `${label}: ` : ""}${fmt(value)}${unit ? ` ${unit}` : ""}`;

function legend(names: string[], values?: string[]) {
  if (names.length < 2) return nothing;
  return html`<div class="legend">
    ${names.map(
      (n, i) => html`<span><i style="background:${seriesColor(i)}"></i>${n}${values ? html` <b>${values[i]}</b>` : nothing}</span>`,
    )}
  </div>`;
}

function figure(label: string, h: number, body: unknown, legendPart: unknown) {
  return html`<figure class="chart">
    <svg viewBox="0 0 ${W} ${h}" role="img" aria-label=${label}>${body}</svg>
    ${legendPart}
  </figure>`;
}

/** Label every nth x tick so the labels never overlap. */
function xTicks(labels: string[], x: (i: number) => number, y: number, plotW: number) {
  const n = labels.length;
  if (!n) return nothing;
  const longest = Math.max(...labels.map((l) => l.length), 1);
  const fit = Math.max(1, Math.floor(plotW / (Math.min(longest, 10) * 7 + 8)));
  const every = Math.max(1, Math.ceil(n / fit));
  const maxChars = Math.max(4, Math.floor((plotW / Math.ceil(n / every)) / 7));
  const short = (l: string) => (l.length > maxChars ? `${l.slice(0, maxChars - 1)}…` : l);
  return labels.map((l, i) =>
    i % every === 0
      ? svg`<text class="tick" x=${x(i)} y=${y} text-anchor="middle">${short(l)}<title>${l}</title></text>`
      : nothing,
  );
}

export interface CartesianOptions {
  kind: "bar" | "line" | "area";
  variant?: string;
  xLabel?: string;
  yLabel?: string;
  height?: number;
}

/** Vertical bar, line and area charts: one y axis with gridlines, labels under the x axis. */
export function cartesianChart(labels: string[], series: ChartSeries[], o: CartesianOptions): TemplateResult {
  const H = Math.min(Math.max(Number(o.height) || 220, 140), 480);
  const n = Math.max(labels.length, ...series.map((s) => s.values.length), 1);
  const stacked = o.variant === "stacked" && o.kind === "bar";
  const totals = stacked
    ? Array.from({ length: n }, (_, i) => series.reduce((sum, s) => sum + Math.max(s.values[i] ?? 0, 0), 0))
    : [];
  const all = stacked ? totals : series.flatMap((s) => s.values);
  const { min, max, ticks } = niceTicks(all, { zero: o.kind !== "line" });
  const tickW = Math.max(...ticks.map((t) => fmt(t).length)) * 7.2 + 10;
  const pad = { top: 10, right: 10, bottom: o.xLabel ? 40 : 24, left: tickW + (o.yLabel ? 16 : 0) };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;
  const band = plotW / n;
  const x = (i: number) => pad.left + band * (i + 0.5);
  const y = (v: number) => pad.top + plotH * (1 - (v - min) / (max - min || 1));
  const unit = o.yLabel;

  const grid = svg`${ticks.map(
    (t) => svg`<line class=${t === 0 ? "axis" : "grid"} x1=${pad.left} x2=${W - pad.right} y1=${y(t)} y2=${y(t)}></line>
      <text class="tick" x=${pad.left - 6} y=${y(t) + 4} text-anchor="end">${fmt(t)}</text>`,
  )}
  ${o.yLabel ? svg`<text class="axis-title" transform="translate(11 ${pad.top + plotH / 2}) rotate(-90)" text-anchor="middle">${o.yLabel}</text>` : nothing}
  ${o.xLabel ? svg`<text class="axis-title" x=${pad.left + plotW / 2} y=${H - 4} text-anchor="middle">${o.xLabel}</text>` : nothing}
  ${xTicks(labels, x, H - pad.bottom + 16, plotW)}`;

  let marks: unknown;
  if (o.kind === "bar") {
    const inner = band * 0.72;
    const barW = stacked ? inner : Math.max(2, inner / Math.max(series.length, 1) - 2);
    const base = new Array(n).fill(0);
    marks = series.map((s, si) =>
      s.values.map((v, i) => {
        if (!Number.isFinite(v)) return nothing;
        const left = stacked ? x(i) - inner / 2 : x(i) - inner / 2 + si * (barW + 2);
        const from = stacked ? base[i] : 0;
        const to = stacked ? from + Math.max(v, 0) : v;
        if (stacked) base[i] = to;
        const top = Math.min(y(from), y(to));
        const h = Math.max(Math.abs(y(to) - y(from)) - (stacked ? 2 : 0), 0.5);
        return svg`<rect class="bar" x=${left} y=${top} width=${barW} height=${h} rx="3" style="fill:${seriesColor(si)}"><title>${s.name ? `${s.name} · ` : ""}${tip(labels[i] ?? "", v, unit)}</title></rect>`;
      }),
    );
  } else {
    const path = (vals: number[]) => {
      const pts = vals.map((v, i) => [x(i), y(v)] as const).filter(([, py]) => Number.isFinite(py));
      if (!pts.length) return "";
      if (o.variant === "step") {
        return pts.map(([px, py], i) => (i ? `H${(px + pts[i - 1][0]) / 2}V${py}H${px}` : `M${px},${py}`)).join("");
      }
      if (o.variant === "natural" && pts.length > 2) {
        // Monotone-ish smoothing: control points a third of the way along each segment
        let d = `M${pts[0][0]},${pts[0][1]}`;
        for (let i = 1; i < pts.length; i++) {
          const [x0, y0] = pts[i - 1];
          const [x1, y1] = pts[i];
          const dx = (x1 - x0) / 3;
          d += `C${x0 + dx},${y0} ${x1 - dx},${y1} ${x1},${y1}`;
        }
        return d;
      }
      return pts.map(([px, py], i) => `${i ? "L" : "M"}${px},${py}`).join("");
    };
    marks = series.map((s, si) => {
      const d = path(s.values);
      if (!d) return nothing;
      const color = seriesColor(si);
      const last = s.values.length - 1;
      const area =
        o.kind === "area"
          ? svg`<path class="area" d=${`${d}L${x(last)},${y(Math.max(min, 0))}L${x(0)},${y(Math.max(min, 0))}Z`} style="fill:${color}"></path>`
          : nothing;
      return svg`${area}<path class="line" d=${d} style="stroke:${color}"></path>
        ${s.values.length <= 24 ? s.values.map((v, i) => (Number.isFinite(v) ? svg`<circle class="dot" cx=${x(i)} cy=${y(v)} r="3.5" style="fill:${color}"></circle>` : nothing)) : nothing}`;
    });
    // One hover column per x position with every series' value
    marks = svg`${marks}${Array.from({ length: n }, (_, i) => svg`<rect class="hit" x=${x(i) - band / 2} y=${pad.top} width=${band} height=${plotH}><title>${labels[i] ?? ""}
${series.map((s) => `${s.name}: ${Number.isFinite(s.values[i]) ? fmt(s.values[i]) : "–"}${unit ? ` ${unit}` : ""}`).join("\n")}</title></rect>`)}`;
  }
  return figure(`${o.kind} chart`, H, svg`${grid}${marks}`, legend(series.map((s) => s.name)));
}

/** Horizontal bars: categories down the left, values along the bottom. */
export function horizontalBarChart(
  labels: string[],
  series: ChartSeries[],
  o: { variant?: string; xLabel?: string; yLabel?: string },
): TemplateResult {
  const n = Math.max(labels.length, ...series.map((s) => s.values.length), 1);
  const stacked = o.variant === "stacked";
  const rowH = stacked || series.length < 2 ? 26 : 14 * series.length + 10;
  const totals = Array.from({ length: n }, (_, i) => series.reduce((sum, s) => sum + Math.max(s.values[i] ?? 0, 0), 0));
  const { min, max, ticks } = niceTicks(stacked ? totals : series.flatMap((s) => s.values), { zero: true });
  const labelW = Math.min(Math.max(...labels.map((l) => l.length), 3) * 7.2 + 10, 130);
  const pad = { top: 6, right: 16, bottom: o.xLabel ? 38 : 22, left: labelW };
  const H = pad.top + pad.bottom + rowH * n;
  const plotW = W - pad.left - pad.right;
  const xv = (v: number) => pad.left + plotW * ((v - min) / (max - min || 1));
  const maxChars = Math.floor((labelW - 10) / 7.2);
  const body = svg`
    ${ticks.map((t) => svg`<line class=${t === 0 ? "axis" : "grid"} x1=${xv(t)} x2=${xv(t)} y1=${pad.top} y2=${H - pad.bottom}></line>
      <text class="tick" x=${xv(t)} y=${H - pad.bottom + 14} text-anchor="middle">${fmt(t)}</text>`)}
    ${o.xLabel ? svg`<text class="axis-title" x=${pad.left + plotW / 2} y=${H - 4} text-anchor="middle">${o.xLabel}</text>` : nothing}
    ${labels.map((l, i) => svg`<text class="tick" x=${pad.left - 8} y=${pad.top + rowH * i + rowH / 2 + 4} text-anchor="end">${l.length > maxChars ? `${l.slice(0, maxChars - 1)}…` : l}<title>${l}</title></text>`)}
    ${(() => {
      const base = new Array(n).fill(0);
      return series.map((s, si) =>
        s.values.map((v, i) => {
          if (!Number.isFinite(v)) return nothing;
          const barH = stacked || series.length < 2 ? rowH - 8 : 12;
          const top = pad.top + rowH * i + (stacked || series.length < 2 ? 4 : 5 + si * 14);
          const from = stacked ? base[i] : 0;
          const to = stacked ? from + Math.max(v, 0) : v;
          if (stacked) base[i] = to;
          const left = Math.min(xv(from), xv(to));
          const w = Math.max(Math.abs(xv(to) - xv(from)) - (stacked ? 2 : 0), 0.5);
          return svg`<rect class="bar" x=${left} y=${top} width=${w} height=${barH} rx="3" style="fill:${seriesColor(si)}"><title>${s.name ? `${s.name} · ` : ""}${tip(labels[i] ?? "", v, o.yLabel)}</title></rect>`;
        }),
      );
    })()}`;
  return figure("Horizontal bar chart", H, body, legend(series.map((s) => s.name)));
}

/** Radar: one spoke per label, one polygon per series. */
export function radarChart(labels: string[], series: ChartSeries[]): TemplateResult {
  const H = 280;
  const cx = W / 2;
  const cy = H / 2;
  // Room for the spoke labels on the sides; 116% of r is where they sit
  const r = Math.max(40, Math.min(100, (W / 2 - 80) / 1.16));
  const n = Math.max(labels.length, 3);
  const { max, ticks } = niceTicks(series.flatMap((s) => s.values), { zero: true });
  const at = (i: number, v: number) => {
    const a = -Math.PI / 2 + (2 * Math.PI * i) / n;
    const k = Math.max(v, 0) / (max || 1);
    return [cx + Math.cos(a) * r * k, cy + Math.sin(a) * r * k] as const;
  };
  const ring = (k: number) => Array.from({ length: n }, (_, i) => at(i, k * max).join(",")).join(" ");
  const body = svg`
    ${ticks.slice(1).map((t) => svg`<polygon class="grid" points=${ring(t / (max || 1))}></polygon>`)}
    ${Array.from({ length: n }, (_, i) => {
      const [ex, ey] = at(i, max);
      const [lx, ly] = at(i, max * 1.16);
      return svg`<line class="grid" x1=${cx} y1=${cy} x2=${ex} y2=${ey}></line>
        <text class="tick" x=${lx} y=${ly + 4} text-anchor=${Math.abs(lx - cx) < 4 ? "middle" : lx > cx ? "start" : "end"}>${labels[i] ?? ""}</text>`;
    })}
    ${series.map((s, si) => {
      const pts = Array.from({ length: n }, (_, i) => at(i, s.values[i] ?? 0).join(",")).join(" ");
      return svg`<polygon class="radar" points=${pts} style="stroke:${seriesColor(si)};fill:${seriesColor(si)}"><title>${s.name}\n${labels.map((l, i) => `${l}: ${fmt(s.values[i] ?? 0)}`).join("\n")}</title></polygon>`;
    })}`;
  return figure("Radar chart", H, body, legend(series.map((s) => s.name)));
}

const arc = (cx: number, cy: number, r: number, a0: number, a1: number) => {
  const large = a1 - a0 > Math.PI ? 1 : 0;
  return `M${cx + r * Math.cos(a0)},${cy + r * Math.sin(a0)}A${r},${r} 0 ${large} 1 ${cx + r * Math.cos(a1)},${cy + r * Math.sin(a1)}`;
};

/** Pie or donut, full circle or half. Values are shares of the total. */
export function pieChart(labels: string[], values: number[], o: { variant?: string; appearance?: string }): TemplateResult {
  const semi = o.appearance === "semiCircular";
  const donut = o.variant === "donut";
  const H = semi ? 160 : 240;
  const cx = W / 2;
  const cy = semi ? 140 : H / 2;
  const r = semi ? 120 : 105;
  const vals = values.map((v) => (Number.isFinite(v) && v > 0 ? v : 0));
  const total = vals.reduce((a, b) => a + b, 0) || 1;
  const span = semi ? Math.PI : 2 * Math.PI;
  let a = semi ? Math.PI : -Math.PI / 2;
  const slices = vals.map((v, i) => {
    const a0 = a;
    const a1 = a + (span * v) / total;
    a = a1;
    if (!v) return nothing;
    const pct = Math.round((v / total) * 100);
    const label = `${labels[i] ?? ""}: ${fmt(v)} (${pct}%)`;
    if (donut) {
      return svg`<path class="slice" d=${arc(cx, cy, r * 0.8, a0, Math.max(a1 - 0.02, a0 + 0.001))} style="stroke:${seriesColor(i)};stroke-width:${r * 0.36}px;fill:none"><title>${label}</title></path>`;
    }
    const full = v === total && !semi;
    const d = full
      ? `M${cx - r},${cy}a${r},${r} 0 1 0 ${2 * r},0a${r},${r} 0 1 0 ${-2 * r},0`
      : `M${cx},${cy}L${cx + r * Math.cos(a0)},${cy + r * Math.sin(a0)}${arc(cx, cy, r, a0, a1).replace(/^M[^A]+/, "")}Z`;
    return svg`<path class="slice solid" d=${d} style="fill:${seriesColor(i)}"><title>${label}</title></path>`;
  });
  const shares = vals.map((v) => `${Math.round((v / total) * 100)}%`);
  return figure(donut ? "Donut chart" : "Pie chart", H, svg`${slices}`, legend(labels, shares));
}

/** Radial bars: one ring per label, the arc length shows its share of the largest value. */
export function radialChart(labels: string[], values: number[]): TemplateResult {
  const H = 240;
  const cx = W / 2;
  const cy = H / 2;
  const n = Math.max(values.length, 1);
  const max = Math.max(...values.filter(Number.isFinite), 1);
  const ringW = Math.min(16, 90 / n);
  const rings = values.map((v, i) => {
    const r = 105 - i * (ringW + 4);
    const a1 = -Math.PI / 2 + Math.max(0.001, (Math.max(v, 0) / max) * 2 * Math.PI * 0.999);
    return svg`<circle class="track" cx=${cx} cy=${cy} r=${r} style="stroke-width:${ringW}px"></circle>
      <path class="slice" d=${arc(cx, cy, r, -Math.PI / 2, a1)} style="stroke:${seriesColor(i)};stroke-width:${ringW}px;fill:none;stroke-linecap:round"><title>${labels[i] ?? ""}: ${fmt(v)}</title></path>`;
  });
  return figure("Radial chart", H, svg`${rings}`, legend(labels, values.map(fmt)));
}

/** One bar split into shares. */
export function singleStackedBar(labels: string[], values: number[]): TemplateResult {
  const vals = values.map((v) => (Number.isFinite(v) && v > 0 ? v : 0));
  const total = vals.reduce((a, b) => a + b, 0) || 1;
  return html`<figure class="chart">
    <div class="stacked-bar" role="img" aria-label="Shares">
      ${vals.map((v, i) =>
        v
          ? html`<span style="flex:${v};background:${seriesColor(i)}" title="${labels[i] ?? ""}: ${fmt(v)} (${Math.round((v / total) * 100)}%)"></span>`
          : nothing,
      )}
    </div>
    ${legend(labels.length >= 2 ? labels : [...labels, ""].slice(0, 2), vals.map((v) => `${Math.round((v / total) * 100)}%`))}
  </figure>`;
}

export interface ScatterSet {
  name: string;
  points: { x: number; y: number; z?: number }[];
}

/** Scatter: x and y axes with ticks; z (when given) sets the dot size. */
export function scatterChart(sets: ScatterSet[], o: { xLabel?: string; yLabel?: string }): TemplateResult {
  const H = 240;
  const xs = niceTicks(sets.flatMap((s) => s.points.map((p) => p.x)));
  const ys = niceTicks(sets.flatMap((s) => s.points.map((p) => p.y)));
  const zs = sets.flatMap((s) => s.points.map((p) => p.z ?? 0));
  const zMax = Math.max(...zs, 0);
  const tickW = Math.max(...ys.ticks.map((t) => fmt(t).length)) * 7.2 + 10;
  const pad = { top: 10, right: 12, bottom: o.xLabel ? 40 : 24, left: tickW + (o.yLabel ? 16 : 0) };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;
  const x = (v: number) => pad.left + plotW * ((v - xs.min) / (xs.max - xs.min || 1));
  const y = (v: number) => pad.top + plotH * (1 - (v - ys.min) / (ys.max - ys.min || 1));
  const body = svg`
    ${ys.ticks.map((t) => svg`<line class="grid" x1=${pad.left} x2=${W - pad.right} y1=${y(t)} y2=${y(t)}></line>
      <text class="tick" x=${pad.left - 6} y=${y(t) + 4} text-anchor="end">${fmt(t)}</text>`)}
    ${xs.ticks.map((t) => svg`<text class="tick" x=${x(t)} y=${H - pad.bottom + 16} text-anchor="middle">${fmt(t)}</text>`)}
    <line class="axis" x1=${pad.left} x2=${W - pad.right} y1=${H - pad.bottom} y2=${H - pad.bottom}></line>
    ${o.yLabel ? svg`<text class="axis-title" transform="translate(11 ${pad.top + plotH / 2}) rotate(-90)" text-anchor="middle">${o.yLabel}</text>` : nothing}
    ${o.xLabel ? svg`<text class="axis-title" x=${pad.left + plotW / 2} y=${H - 4} text-anchor="middle">${o.xLabel}</text>` : nothing}
    ${sets.map((s, si) =>
      s.points.map((p) => {
        const r = zMax > 0 && p.z != null ? 4 + 8 * Math.sqrt(Math.max(p.z, 0) / zMax) : 4.5;
        return svg`<circle class="dot ring" cx=${x(p.x)} cy=${y(p.y)} r=${r} style="fill:${seriesColor(si)}"><title>${s.name}: (${fmt(p.x)}, ${fmt(p.y)}${p.z != null ? `, ${fmt(p.z)}` : ""})</title></circle>`;
      }),
    )}`;
  return figure("Scatter chart", H, body, legend(sets.map((s) => s.name)));
}
