/**
 * Standard content and data display components: text, markdown (Home Assistant's own markdown
 * card), callouts, images, code, icons (Home Assistant's mdi icons), tags and lists.
 */
import type { ActionPlan } from "@openuidev/lang-core";
import { html, nothing } from "lit";
import { classMap } from "lit/directives/class-map.js";
import { stateField, type ComponentRenderer, type RenderContext } from "../../card/surface";
import { nativeConfigs } from "../native-configs";
import { native } from "../native";
import { cls, elements, list, strings, text, type R } from "../util";

const TextContent: ComponentRenderer = (ctx) => {
  const p = ctx.props as R;
  const size = ["small", "large", "small-heavy", "large-heavy"].includes(p.size) ? p.size : "default";
  return html`<p class=${cls(ctx, `text-content ${size}`)}>${text(p.text)}</p>`;
};

/** Home Assistant's markdown card, so tables, lists and links look like the rest of the dashboard. */
const MarkDownRenderer: ComponentRenderer = (ctx) => {
  const p = ctx.props as R;
  const variant = p.variant === "card" || p.variant === "sunk" ? p.variant : "clear";
  return native(ctx, nativeConfigs.markdown({ content: text(p.textMarkdown) }), [], {
    progressive: true,
    extra: `markdown ${variant}`,
  });
};

const TONE: Record<string, string> = {
  info: "info",
  warning: "warning",
  error: "error",
  danger: "error",
  success: "success",
  neutral: "neutral",
};

/** Toast timers by surface and component id. */
const timers = new WeakMap<object, Set<string>>();

/**
 * Callout(variant, title, description, visible). With a bound `visible` it is a toast:
 * shown while true and set back to false after 3 s (react-ui's behaviour).
 */
const Callout: ComponentRenderer = (ctx) => {
  const p = ctx.props as R;
  const bound = p.visible !== undefined;
  const field = stateField<boolean>(ctx, "visible", p.visible, "callout");
  if (bound && !field.value) return nothing;
  if (bound && field.value && !ctx.streaming) {
    const id = ctx.node.componentId ?? ctx.node.statementId ?? "callout";
    const running = timers.get(ctx.surface) ?? new Set<string>();
    timers.set(ctx.surface, running);
    if (!running.has(id)) {
      running.add(id);
      window.setTimeout(() => {
        running.delete(id);
        field.setValue(false);
      }, 3000);
    }
  }
  const tone = TONE[p.variant] ?? "info";
  return html`<div class=${cls(ctx, `callout ${tone}`)} role=${tone === "error" || tone === "warning" ? "alert" : "status"}>
    ${p.title ? html`<strong>${text(p.title)}</strong>` : nothing}
    ${p.description ? html`<span>${text(p.description)}</span>` : nothing}
  </div>`;
};

const TextCallout: ComponentRenderer = (ctx) => {
  const p = ctx.props as R;
  const tone = TONE[p.variant] ?? "neutral";
  return html`<div class=${cls(ctx, `callout text-callout ${tone}`)}>
    ${p.title ? html`<strong>${text(p.title)}</strong>` : nothing}
    ${p.description ? html`<span>${text(p.description)}</span>` : nothing}
  </div>`;
};

const safeSrc = (src: unknown) => {
  const s = text(src);
  return /^(https?:|data:image\/|\/)/i.test(s) ? s : "";
};

/**
 * An image, or a placeholder while its statement is still being written: a half-written src
 * ("/stati") must never be fetched.
 */
const img = (src: unknown, alt: unknown, extra = "", writing = false) => {
  if (writing) return html`<div class=${`img-missing loading ${extra}`} aria-busy="true"></div>`;
  const s = safeSrc(src);
  return s
    ? html`<img class=${extra} src=${s} alt=${text(alt)} loading="lazy" referrerpolicy="no-referrer" />`
    : html`<div class=${`img-missing ${extra}`} role="img" aria-label=${text(alt)}>${text(alt)}</div>`;
};

const Image: ComponentRenderer = (ctx) => {
  const p = ctx.props as R;
  return html`<figure class=${cls(ctx, "image")}>${img(p.src, p.alt, "", ctx.pending)}</figure>`;
};

const ImageBlock: ComponentRenderer = (ctx) => {
  const p = ctx.props as R;
  return html`<figure class=${cls(ctx, "image block")}>${img(p.src, p.alt, "", ctx.pending)}</figure>`;
};

const ImageGallery: ComponentRenderer = (ctx) => {
  const images = list((ctx.props as R).images).filter((i): i is R => !!i && typeof i === "object");
  return html`<div class=${cls(ctx, "gallery")}>
    ${images.map(
      (i) => html`<figure>
        ${img(i.src, i.alt, "", ctx.pending)} ${i.details ? html`<figcaption>${text(i.details)}</figcaption>` : nothing}
      </figure>`,
    )}
  </div>`;
};

const CodeBlock: ComponentRenderer = (ctx) => {
  const p = ctx.props as R;
  const code = text(p.codeString);
  const [copied, setCopied] = ctx.local("copied", false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard needs a secure context; nothing to do without it
    }
  };
  return html`<div class=${cls(ctx, "code-block")}>
    <div class="code-head">
      <span>${text(p.language)}</span>
      <button type="button" class="link-btn" @click=${copy}>${copied ? "Copied" : "Copy"}</button>
    </div>
    <pre><code>${code}</code></pre>
  </div>`;
};

const InlineHeader: ComponentRenderer = (ctx) => {
  const p = ctx.props as R;
  return html`<div class=${cls(ctx, "inline-header")}>
    <strong>${text(p.heading)}</strong>${p.description ? html`<span>${text(p.description)}</span>` : nothing}
  </div>`;
};

const Label: ComponentRenderer = (ctx) => html`<span class=${cls(ctx, "label")}>${text((ctx.props as R).text)}</span>`;

/** Icon names in the standard prompt are lucide-style; Home Assistant ships mdi. Common renames. */
const ICON_ALIASES: Record<string, string> = {
  user: "account",
  users: "account-group",
  settings: "cog",
  search: "magnify",
  mail: "email",
  "trash-2": "delete",
  trash: "delete",
  x: "close",
  "x-circle": "close-circle",
  "check-circle": "check-circle",
  "alert-triangle": "alert",
  "triangle-alert": "alert",
  "alert-circle": "alert-circle",
  info: "information",
  "map-pin": "map-marker",
  clock: "clock-outline",
  zap: "lightning-bolt",
  sun: "white-balance-sunny",
  moon: "weather-night",
  "cloud-rain": "weather-rainy",
  cloud: "weather-cloudy",
  wind: "weather-windy",
  droplet: "water",
  droplets: "water",
  tv: "television",
  film: "filmstrip",
  "shopping-cart": "cart",
  "dollar-sign": "currency-usd",
  "credit-card": "credit-card-outline",
  edit: "pencil",
  "edit-2": "pencil",
  "refresh-cw": "refresh",
  "rotate-cw": "rotate-right",
  "external-link": "open-in-new",
  "log-out": "logout",
  "log-in": "login",
  "bar-chart": "chart-bar",
  "bar-chart-2": "chart-bar",
  "line-chart": "chart-line",
  "pie-chart": "chart-pie",
  activity: "pulse",
  "trending-up": "trending-up",
  "trending-down": "trending-down",
  globe: "web",
  "message-circle": "message-outline",
  "message-square": "message-outline",
  image: "image-outline",
  file: "file-outline",
  "file-text": "file-document-outline",
  folder: "folder-outline",
  package: "package-variant",
  truck: "truck-outline",
  gift: "gift-outline",
  award: "trophy-outline",
  "thumbs-up": "thumb-up-outline",
  smile: "emoticon-happy-outline",
  sparkles: "creation",
  "lightbulb-off": "lightbulb-off-outline",
  plug: "power-plug",
  power: "power",
  thermometer: "thermometer",
  fan: "fan",
  "chevron-right": "chevron-right",
  "chevron-down": "chevron-down",
  "arrow-right": "arrow-right",
  "arrow-left": "arrow-left",
};

/** mdi icon name for an Icon name: "mdi:x" is kept, other names go through the aliases. */
export function mdiName(name: unknown): string {
  const n = text(name).trim().toLowerCase();
  if (!n) return "mdi:circle-small";
  if (n.includes(":")) return n;
  return `mdi:${ICON_ALIASES[n] ?? n}`;
}

export const iconOf = (node: unknown, extra = "") => {
  const el = elements(node, "Icon")[0];
  if (!el) return nothing;
  return html`<ha-icon class=${`icon ${extra}`} .icon=${mdiName(el.props.name)}></ha-icon>`;
};

const Icon: ComponentRenderer = (ctx) =>
  html`<ha-icon class=${cls(ctx, "icon")} .icon=${mdiName((ctx.props as R).name)}></ha-icon>`;

const TAG_TONES = new Set(["neutral", "info", "success", "warning", "danger"]);
const tag = (label: unknown, opts: { icon?: unknown; size?: unknown; variant?: unknown } = {}) =>
  html`<span
    class=${classMap({
      tag: true,
      [TAG_TONES.has(String(opts.variant)) ? String(opts.variant) : "neutral"]: true,
      [["sm", "lg"].includes(String(opts.size)) ? String(opts.size) : "md"]: true,
    })}
    >${iconOf(opts.icon)}${text(label)}</span
  >`;

const Tag: ComponentRenderer = (ctx) => {
  const p = ctx.props as R;
  return html`<span class=${cls(ctx, "tag-wrap")}>${tag(p.text, p)}</span>`;
};

const TagBlock: ComponentRenderer = (ctx) => {
  const p = ctx.props as R;
  return html`<div class=${cls(ctx, "tag-block")}>${strings(p.tags).map((t) => tag(t, { size: p.size }))}</div>`;
};

const row = (r: unknown, head = false) => {
  if (!r || typeof r !== "object") return nothing;
  const v = r as R;
  return html`<div class=${classMap({ "entity-row": true, head })}>
    <span>${text(v.left)}</span><span class=${v.rightVariant === "number" ? "num" : ""}>${text(v.right)}</span>
  </div>`;
};

const EntityList: ComponentRenderer = (ctx) => {
  const p = ctx.props as R;
  const small = p.size === "small";
  return html`<div class=${cls(ctx, `entity-list ${small ? "small" : ""}`)}>
    ${small ? nothing : row(p.header, true)} ${list(p.rows).map((r) => row(r))} ${small ? nothing : row(p.footer, true)}
  </div>`;
};

const ListBlock: ComponentRenderer = (ctx) => {
  const p = ctx.props as R;
  const variant = p.variant === "image" ? "image" : "number";
  const items = elements(p.items, "ListItem");
  return html`<ol class=${cls(ctx, `list-block ${variant} ${p.size === "small" ? "small" : ""}`)}>
    ${items.map((item, i) => listItem(ctx, item.props as R, i, variant, ctx.pending || ctx.surface.isWriting(item)))}
  </ol>`;
};

function listItem(ctx: RenderContext, p: R, index: number, variant: string, writing: boolean) {
  const act = () => void ctx.view.triggerAction(text(p.title), ctx.form?.name, p.action as ActionPlan | undefined);
  const lead =
    variant === "image" && p.image && typeof p.image === "object"
      ? img((p.image as R).src, (p.image as R).alt, "thumb", writing)
      : html`<span class="index">${index + 1}</span>`;
  return html`<li class="list-item">
    ${lead}
    <span class="list-text"><strong>${text(p.title)}</strong>${p.subtitle ? html`<span>${text(p.subtitle)}</span>` : nothing}</span>
    ${p.action || p.actionLabel
      ? html`<button type="button" class="btn secondary small" ?disabled=${ctx.streaming} @click=${act}>
          ${text(p.actionLabel) || "Open"}
        </button>`
      : nothing}
  </li>`;
}

/** A ListItem on its own (outside a ListBlock). */
const ListItem: ComponentRenderer = (ctx) =>
  html`<ol class=${cls(ctx, "list-block number")}>${listItem(ctx, ctx.props as R, 0, "number", ctx.pending)}</ol>`;

export const CONTENT = {
  TextContent,
  MarkDownRenderer,
  Callout,
  TextCallout,
  Image,
  ImageBlock,
  ImageGallery,
  CodeBlock,
  InlineHeader,
  Label,
  Icon,
  Tag,
  TagBlock,
  EntityList,
  ListBlock,
  ListItem,
};
