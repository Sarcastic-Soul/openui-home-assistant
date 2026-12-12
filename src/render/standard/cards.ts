/**
 * Standard card building blocks (Text, BoldText, IconText, ImageText, MetricIndicator*) and the
 * card blocks that lay their items out in a grid or a scrolling row (Snippet, Overview, Context,
 * Composite and Visual cards).
 */
import { ACTION_STEPS, BuiltinActionType, type ActionPlan, type ElementNode } from "@openuidev/lang-core";
import { html, nothing } from "lit";
import { styleMap } from "lit/directives/style-map.js";
import type { ComponentRenderer, RenderContext } from "../../card/surface";
import { cls, elements, list, text, type R } from "../util";
import { iconOf } from "./content";

const SIZE = new Set(["xs", "sm", "md", "lg"]);

const textBlock =
  (bold: boolean): ComponentRenderer =>
  (ctx) => {
    const p = ctx.props as R;
    const size = SIZE.has(p.size) ? p.size : "md";
    return html`<span class=${cls(ctx, `cb-text ${size} ${bold ? "bold" : ""} ${p.variant === "number" ? "num" : ""}`)}>
      <span class="value">${text(p.value)}</span>
      ${p.subtext ? html`<span class=${`subtext ${p.subtextVariant ?? "text"}`}>${text(p.subtext)}</span>` : nothing}
    </span>`;
  };

const IconText: ComponentRenderer = (ctx) => {
  const p = ctx.props as R;
  const variant = String(p.iconVariant ?? "neutral");
  return html`<span class=${cls(ctx, `icon-text ${p.layout === "vertical" ? "vertical" : ""} ${p.bold ? "bold" : ""}`)}>
    <span class=${`icon-badge ${variant} ${String(p.iconSize ?? "m")}`}>${iconOf(p.icon)}</span>
    <span class="it-text"><span class="title">${text(p.title)}</span>${p.subtitle ? html`<span class="subtitle">${text(p.subtitle)}</span>` : nothing}</span>
  </span>`;
};

/** A loadable image URL, or "" (also while the statement is still being written: never fetch "/stati"). */
const safe = (src: unknown, writing = false) =>
  !writing && /^(https?:|data:image\/|\/)/i.test(text(src)) ? text(src) : "";

const ImageText: ComponentRenderer = (ctx) => {
  const p = ctx.props as R;
  const size = Math.min(Math.max(Number(p.imageSize) || 40, 16), 120);
  return html`<span class=${cls(ctx, `icon-text ${p.layout === "vertical" ? "vertical" : ""} ${p.bold ? "bold" : ""}`)}>
    ${safe(p.src, ctx.pending)
      ? html`<img class="thumb" src=${safe(p.src)} alt=${text(p.alt)} style=${styleMap({ width: `${size}px`, height: `${size}px` })} />`
      : nothing}
    <span class="it-text"><span class="title">${text(p.title)}</span>${p.subtitle ? html`<span class="subtitle">${text(p.subtitle)}</span>` : nothing}</span>
  </span>`;
};

const ImageTextLarge: ComponentRenderer = (ctx) => {
  const p = ctx.props as R;
  return html`<span class=${cls(ctx, "image-text-large")}>
    ${safe(p.src, ctx.pending) ? html`<img src=${safe(p.src)} alt=${text(p.alt)} />` : nothing}
    <span class="title ${p.bold ? "bold" : ""}">${text(p.title)}</span>
    ${p.subtitle ? html`<span class="subtitle">${text(p.subtitle)}</span>` : nothing}
  </span>`;
};

const trend = (t: unknown) => {
  if (!t || typeof t !== "object") return nothing;
  const v = t as R;
  const up = v.direction === "up";
  return html`<span class=${`trend ${up ? "up" : "down"}`}>
    <span aria-hidden="true">${up ? "▲" : "▼"}</span>${text(v.value)}%<span class="sr">${up ? " up" : " down"}</span>
  </span>`;
};

const MetricIndicatorInline: ComponentRenderer = (ctx) => {
  const p = ctx.props as R;
  return html`<span class=${cls(ctx, "metric")}>
    <span class="value">${text(p.value)}</span>${trend(p.trend)}${p.subtext ? html`<span class="subtext">${text(p.subtext)}</span>` : nothing}
  </span>`;
};

const MetricIndicatorWithStrikethrough: ComponentRenderer = (ctx) => {
  const p = ctx.props as R;
  return html`<span class=${cls(ctx, "metric")}>
    <span class="value">${text(p.value)}</span>
    ${p.previousValue ? html`<s class="previous">${text(p.previousValue)}</s>` : nothing}${trend(p.trend)}
    ${p.subtext ? html`<span class="subtext">${text(p.subtext)}</span>` : nothing}
  </span>`;
};

// ─── Card items and blocks ───

/** The first readable title inside an item (for the click context). */
function titleOf(value: unknown): string | undefined {
  for (const v of list(value)) {
    if (typeof v === "string") return v;
    if (v && typeof v === "object" && "props" in (v as R)) {
      const p = (v as ElementNode).props as R;
      for (const key of ["title", "value", "text"]) if (typeof p[key] === "string") return p[key];
    }
  }
  return undefined;
}

/** react-ui's withItemContext: the clicked item goes along with the block's action. */
export function withItemContext(action: unknown, context: R): ActionPlan | { type: string; params: R } {
  const ctx = Object.fromEntries(Object.entries(context).filter(([, v]) => v !== undefined));
  if (action == null) return { type: BuiltinActionType.ContinueConversation, params: ctx };
  const plan = action as ActionPlan;
  if (Array.isArray(plan.steps)) {
    if (!Object.keys(ctx).length) return plan;
    const suffix = `Selected item: ${JSON.stringify(ctx)}`;
    return {
      ...plan,
      steps: plan.steps.map((step) => {
        if (step.type !== ACTION_STEPS.ToAssistant) return step;
        const s = step as typeof step & { context?: unknown };
        if (s.context == null) return { ...s, context: suffix };
        return { ...s, context: `${typeof s.context === "string" ? s.context : JSON.stringify(s.context)}\n${suffix}` };
      }),
    } as ActionPlan;
  }
  const legacy = action as R;
  return {
    type: legacy.type ?? BuiltinActionType.ContinueConversation,
    params: { ...(legacy.params ?? {}), ...ctx },
  };
}

/** A block of items: grid or scrolling row; each item is clickable (a button role, so inner buttons stay valid). */
function block(ctx: RenderContext, itemType: string, draw: (item: ElementNode) => unknown, titleKey: string) {
  const p = ctx.props as R;
  const items = elements(p.items, itemType);
  const gap = typeof p.gap === "number" ? `${p.gap}px` : typeof p.gap === "string" ? p.gap : "8px";
  const carousel = p.layout === "carousel";
  const click = (item: ElementNode, index: number) => {
    const title = titleOf(item.props[titleKey]);
    void ctx.view.triggerAction(
      title ?? `Item ${index + 1}`,
      ctx.form?.name,
      withItemContext(p.action, { itemIndex: index, itemId: item.props.id, itemTitle: title }) as ActionPlan,
    );
  };
  return html`<div class=${cls(ctx, `card-block ${carousel ? "carousel-row" : "grid-row"}`)} style=${styleMap({ gap })}>
    ${items.map(
      (item, i) => html`<div
        role="button"
        tabindex=${ctx.streaming ? -1 : 0}
        aria-disabled=${ctx.streaming ? "true" : "false"}
        class=${`card-item ${itemType}`}
        @click=${() => !ctx.streaming && click(item, i)}
        @keydown=${(e: KeyboardEvent) => {
          if ((e.key === "Enter" || e.key === " ") && e.target === e.currentTarget && !ctx.streaming) {
            e.preventDefault();
            click(item, i);
          }
        }}
      >
        ${draw(item)}
      </div>`,
    )}
  </div>`;
}

const SnippetCardBlock: ComponentRenderer = (ctx) =>
  block(
    ctx,
    "SnippetCardItem",
    (i) => html`<span class="snippet">${ctx.renderNode(i.props.lhs)}${ctx.renderNode(i.props.rhs)}</span>`,
    "lhs",
  );

const OverviewCardBlock: ComponentRenderer = (ctx) =>
  block(ctx, "OverviewCardItem", (i) => html`${ctx.renderNode(i.props.top)}${ctx.renderNode(i.props.bottom)}`, "top");

const ContextCardBlock: ComponentRenderer = (ctx) =>
  block(
    ctx,
    "ContextCardItem",
    (i) => {
      const p = i.props as R;
      const bg = safe(p.bgImageSrc, ctx.pending || ctx.surface.isWriting(i));
      return html`<span class=${`context-card ${bg ? "has-bg" : ""} ${p.bgColor === "gray" ? "gray" : ""}`} style=${styleMap(bg ? { "background-image": `url("${bg}")` } : {})}>
        <span class="title">${typeof p.title === "string" ? p.title : ctx.renderNode(p.title)}</span>
        ${p.body ? html`<span class="body">${text(p.body)}</span>` : nothing}
      </span>`;
    },
    "title",
  );

const CompositeCardBlock: ComponentRenderer = (ctx) =>
  block(
    ctx,
    "CompositeCardItem",
    (i) => {
      const p = i.props as R;
      const footer = (p.footer && typeof p.footer === "object" ? p.footer : {}) as R;
      return html`<span class="composite">
        ${ctx.renderNode(p.header)}
        <span class="composite-body">${ctx.renderNode(p.body)}</span>
        ${footer.price || footer.button
          ? html`<span class="composite-foot" @click=${(e: Event) => footer.button && e.stopPropagation()}>
              ${ctx.renderNode(footer.price)}${ctx.renderNode(footer.button)}
            </span>`
          : nothing}
      </span>`;
    },
    "header",
  );

const VisualCardBlock: ComponentRenderer = (ctx) =>
  block(
    ctx,
    "VisualCardItem",
    (i) => {
      const p = i.props as R;
      const bg = safe(p.bgImageSrc, ctx.pending || ctx.surface.isWriting(i));
      return html`<span class="visual-card" role=${bg ? "img" : nothing} aria-label=${text(p.bgImageAlt) || nothing}
        style=${styleMap(bg ? { "background-image": `url("${bg}")` } : {})}>
        ${p.tag ? html`<span class="visual-tag">${ctx.renderNode(p.tag)}</span>` : nothing}
        <span class="visual-body">${ctx.renderNode(p.body)}</span>
      </span>`;
    },
    "body",
  );

/** A card item on its own: drawn like a block of one. */
const single =
  (blockRenderer: ComponentRenderer, itemType: string): ComponentRenderer =>
  (ctx) =>
    blockRenderer({ ...ctx, props: { items: [{ ...ctx.node, typeName: itemType }] } });

export const CARDS = {
  Text: textBlock(false),
  BoldText: textBlock(true),
  IconText,
  ImageText,
  ImageTextLarge,
  MetricIndicatorInline,
  MetricIndicatorWithStrikethrough,
  SnippetCardBlock,
  SnippetCardItem: single(SnippetCardBlock, "SnippetCardItem"),
  OverviewCardBlock,
  OverviewCardItem: single(OverviewCardBlock, "OverviewCardItem"),
  ContextCardBlock,
  ContextCardItem: single(ContextCardBlock, "ContextCardItem"),
  CompositeCardBlock,
  CompositeCardItem: single(CompositeCardBlock, "CompositeCardItem"),
  VisualCardBlock,
  VisualCardItem: single(VisualCardBlock, "VisualCardItem"),
};
