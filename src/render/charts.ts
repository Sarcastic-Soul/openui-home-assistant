/** Small SVG bar and line charts drawn in the Home Assistant theme colours. */
import { html, svg } from "lit";

export interface ChartSeries {
  name: string;
  values: number[];
}

const PALETTE = [
  "var(--primary-color)",
  "var(--accent-color, #ff9800)",
  "var(--success-color, #43a047)",
  "var(--error-color, #db4437)",
  "var(--info-color, #039be5)",
];

const W = 420;
const H = 200;
const PAD = { top: 12, right: 10, bottom: 26, left: 40 };

export function niceRange(values: number[]): { min: number; max: number } {
  const finite = values.filter(Number.isFinite);
  if (!finite.length) return { min: 0, max: 1 };
  let min = Math.min(0, ...finite);
  let max = Math.max(...finite);
  if (min === max) max = min + 1;
  // Line charts of e.g. temperatures read better without forcing zero
  if (min === 0 && Math.min(...finite) > 0 && Math.min(...finite) > max * 0.5) min = Math.floor(Math.min(...finite) - 1);
  return { min, max };
}

const fmt = (n: number) => (Math.abs(n) >= 100 ? Math.round(n).toString() : (Math.round(n * 10) / 10).toString());

function axes(labels: string[], min: number, max: number, unit?: string) {
  const plotW = W - PAD.left - PAD.right;
  const step = Math.max(1, Math.ceil(labels.length / 5));
  const maxChars = Math.max(4, Math.floor(plotW / Math.ceil(labels.length / step) / 6.5));
  const short = (l: string) => (l.length > maxChars ? `${l.slice(0, maxChars - 1)}…` : l);
  return svg`
    <line class="axis" x1=${PAD.left} y1=${H - PAD.bottom} x2=${W - PAD.right} y2=${H - PAD.bottom}></line>
    <text class="tick" x=${PAD.left - 6} y=${PAD.top + 4} text-anchor="end">${fmt(max)}${unit ? ` ${unit}` : ""}</text>
    <text class="tick" x=${PAD.left - 6} y=${H - PAD.bottom} text-anchor="end">${fmt(min)}</text>
    ${labels.map((l, i) =>
      i % step === 0
        ? svg`<text class="tick" x=${PAD.left + (plotW * (i + 0.5)) / labels.length} y=${H - 8} text-anchor="middle">${short(l)}<title>${l}</title></text>`
        : null,
    )}`;
}

function legend(series: ChartSeries[]) {
  if (series.length < 2) return null;
  return html`<div class="legend">
    ${series.map(
      (s, i) => html`<span><i style="background:${PALETTE[i % PALETTE.length]}"></i>${s.name}</span>`,
    )}
  </div>`;
}

export function barChart(labels: string[], series: ChartSeries[], unit?: string) {
  const n = Math.max(labels.length, ...series.map((s) => s.values.length), 1);
  const { min, max } = niceRange(series.flatMap((s) => s.values));
  const plotW = W - PAD.left - PAD.right;
  const plotH = H - PAD.top - PAD.bottom;
  const groupW = plotW / n;
  const barW = Math.max(2, (groupW * 0.7) / Math.max(series.length, 1));
  const y = (v: number) => PAD.top + plotH * (1 - (v - min) / (max - min));
  return html`<figure class="chart">
    <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Bar chart">
      ${axes(labels, min, max, unit)}
      ${series.map((s, si) =>
        s.values.map((v, i) => {
          const x = PAD.left + groupW * i + groupW * 0.15 + barW * si;
          const top = y(Math.max(v, 0));
          const h = Math.abs(y(v) - y(0));
          return svg`<rect class="bar" x=${x} y=${top} width=${barW} height=${Math.max(h, 0.5)} rx="3"
            style="fill:${PALETTE[si % PALETTE.length]}"><title>${labels[i] ?? ""}: ${v}${unit ? ` ${unit}` : ""}</title></rect>`;
        }),
      )}
    </svg>
    ${legend(series)}
  </figure>`;
}

export function lineChart(labels: string[], series: ChartSeries[], unit?: string) {
  const n = Math.max(labels.length, ...series.map((s) => s.values.length), 1);
  const { min, max } = niceRange(series.flatMap((s) => s.values));
  const plotW = W - PAD.left - PAD.right;
  const plotH = H - PAD.top - PAD.bottom;
  const x = (i: number) => PAD.left + (plotW * (i + 0.5)) / n;
  const y = (v: number) => PAD.top + plotH * (1 - (v - min) / (max - min));
  return html`<figure class="chart">
    <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Line chart">
      ${axes(labels, min, max, unit)}
      ${series.map((s, si) => {
        const color = PALETTE[si % PALETTE.length];
        const pts = s.values.map((v, i) => `${x(i)},${y(v)}`).join(" ");
        return svg`<polyline class="line" points=${pts} style="stroke:${color}"></polyline>
          ${s.values.map(
            (v, i) => svg`<circle cx=${x(i)} cy=${y(v)} r="3" style="fill:${color}"><title>${labels[i] ?? ""}: ${v}${unit ? ` ${unit}` : ""}</title></circle>`,
          )}`;
      })}
    </svg>
    ${legend(series)}
  </figure>`;
}
