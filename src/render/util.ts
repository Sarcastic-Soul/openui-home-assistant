/** Small helpers shared by the renderers. */
import { isElementNode, type ElementNode } from "@openuidev/lang-core";
import type { RenderContext } from "../card/surface";

export type R = Record<string, any>;

/** Grid cells that fit in one column of a Panel next to each other; the rest take the full row. */
const NARROW = new Set([
  "Tile",
  "EntityButton",
  "Gauge",
  "Stat",
  "Area",
  "Section",
  "LightControl",
  "Thermostat",
  "Card",
]);
export const isNarrow = (typeName: string) => NARROW.has(typeName);

export const cls = (ctx: RenderContext, extra = "") =>
  `oui ${isNarrow(ctx.node.typeName) ? "narrow" : "wide"} ${extra}`.trim();

export const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : v == null ? [] : [v]);
export const strings = (v: unknown) => list(v).filter((x): x is string => typeof x === "string");
export const numbers = (v: unknown) => list(v).map((x) => Number(x));

/** The element children of a slot (sub-components like SelectItem, Series, TabItem). */
export const elements = (v: unknown, type?: string): ElementNode[] =>
  list(v).filter((x): x is ElementNode => isElementNode(x) && (!type || x.typeName === type));

/** Text of a value that may be a string, a number or null. */
export const text = (v: unknown): string => (v == null ? "" : typeof v === "object" ? "" : String(v));

/** Stack and Card gap names in pixels. */
export const GAP: Record<string, number> = { none: 0, xs: 4, s: 8, m: 12, l: 16, xl: 24, "2xl": 32 };

export const JUSTIFY: Record<string, string> = {
  start: "flex-start",
  center: "center",
  end: "flex-end",
  between: "space-between",
  around: "space-around",
  evenly: "space-evenly",
};
export const ALIGN: Record<string, string> = {
  start: "flex-start",
  center: "center",
  end: "flex-end",
  stretch: "stretch",
  baseline: "baseline",
};

/** Inline style for the flex props of Stack and Card. */
export function flexStyle(p: R, defaults: { direction: string; gap: string }) {
  const direction = p.direction === "row" ? "row" : p.direction === "column" ? "column" : defaults.direction;
  return {
    "flex-direction": direction,
    gap: `${GAP[p.gap as string] ?? GAP[defaults.gap]}px`,
    "align-items": ALIGN[p.align as string] ?? (direction === "row" ? "center" : "stretch"),
    "justify-content": JUSTIFY[p.justify as string] ?? "flex-start",
    "flex-wrap": p.wrap ? "wrap" : "nowrap",
  };
}
