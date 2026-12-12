/** Standard layout components: Stack, Card, Tabs, Accordion, Steps, Carousel, Separator, Modal. */
import { html, nothing } from "lit";
import { classMap } from "lit/directives/class-map.js";
import { ref } from "lit/directives/ref.js";
import { styleMap } from "lit/directives/style-map.js";
import { stateField, type ComponentRenderer } from "../../card/surface";
import { cls, elements, flexStyle, list, text, type R } from "../util";

const Stack: ComponentRenderer = (ctx) => {
  const p = ctx.props as R;
  return html`<div class=${cls(ctx, "stack")} style=${styleMap(flexStyle(p, { direction: "column", gap: "m" }))}>
    ${ctx.renderNode(p.children)}
  </div>`;
};

const Card: ComponentRenderer = (ctx) => {
  const p = ctx.props as R;
  const variant = p.variant === "sunk" || p.variant === "clear" ? p.variant : "card";
  return html`<div class=${cls(ctx, `std-card ${variant}`)} style=${styleMap(flexStyle(p, { direction: "column", gap: "m" }))}>
    ${ctx.renderNode(p.children)}
  </div>`;
};

const CardHeader: ComponentRenderer = (ctx) => {
  const p = ctx.props as R;
  return html`<header class=${cls(ctx, "card-header")}>
    ${p.title ? html`<h3>${p.title}</h3>` : nothing} ${p.subtitle ? html`<p>${p.subtitle}</p>` : nothing}
  </header>`;
};

/** Tabs keep the open tab in local UI state; the first tab is open at the start. */
const Tabs: ComponentRenderer = (ctx) => {
  const items = elements((ctx.props as R).items, "TabItem");
  const [active, setActive] = ctx.local<string | null>("tab", null);
  const current = items.find((i) => i.props.value === active) ?? items[0];
  const keydown = (e: KeyboardEvent) => {
    const at = items.indexOf(current);
    const next = e.key === "ArrowRight" ? at + 1 : e.key === "ArrowLeft" ? at - 1 : null;
    if (next === null || !items.length) return;
    const item = items[(next + items.length) % items.length];
    setActive(String(item.props.value));
    const buttons = (e.currentTarget as HTMLElement).querySelectorAll<HTMLButtonElement>("[role=tab]");
    requestAnimationFrame(() => buttons[(next + items.length) % items.length]?.focus());
  };
  return html`<div class=${cls(ctx, "tabs")}>
    <div class="tab-list" role="tablist" @keydown=${keydown}>
      ${items.map((item) => {
        const selected = item === current;
        return html`<button
          type="button"
          role="tab"
          class=${classMap({ tab: true, selected })}
          aria-selected=${selected ? "true" : "false"}
          tabindex=${selected ? 0 : -1}
          @click=${() => setActive(String(item.props.value))}
        >
          ${text(item.props.trigger)}
        </button>`;
      })}
    </div>
    <div class="tab-panel" role="tabpanel">${current ? ctx.renderNode(current) : nothing}</div>
  </div>`;
};

const TabItem: ComponentRenderer = (ctx) =>
  html`<div class="tab-content">${ctx.renderNode((ctx.props as R).content)}</div>`;

/** Native <details>: open and close need no state. */
const Accordion: ComponentRenderer = (ctx) =>
  html`<div class=${cls(ctx, "accordion")}>${ctx.renderNode((ctx.props as R).items)}</div>`;

const AccordionItem: ComponentRenderer = (ctx) => {
  const p = ctx.props as R;
  return html`<details class="accordion-item">
    <summary>${text(p.trigger)}</summary>
    <div class="accordion-body">${ctx.renderNode(p.content)}</div>
  </details>`;
};

const Steps: ComponentRenderer = (ctx) =>
  html`<ol class=${cls(ctx, "steps")}>${ctx.renderNode((ctx.props as R).items)}</ol>`;

const StepsItem: ComponentRenderer = (ctx) => {
  const p = ctx.props as R;
  return html`<li class="step"><strong>${text(p.title)}</strong><span>${text(p.details)}</span></li>`;
};

/** Slides side by side with scroll snapping, plus previous and next buttons. */
const Carousel: ComponentRenderer = (ctx) => {
  const slides = list((ctx.props as R).children);
  let track: HTMLElement | undefined;
  const move = (dir: number) => track?.scrollBy({ left: dir * track.clientWidth * 0.8, behavior: "smooth" });
  return html`<div class=${cls(ctx, "carousel")}>
    <div class="carousel-track" ${ref((el) => (track = el as HTMLElement | undefined))}>
      ${slides.map((slide) => html`<div class="carousel-slide">${ctx.renderNode(slide)}</div>`)}
    </div>
    ${slides.length > 1
      ? html`<div class="carousel-nav">
          <button type="button" class="icon-btn" aria-label="Previous" @click=${() => move(-1)}>‹</button>
          <button type="button" class="icon-btn" aria-label="Next" @click=${() => move(1)}>›</button>
        </div>`
      : nothing}
  </div>`;
};

const Separator: ComponentRenderer = (ctx) => {
  const p = ctx.props as R;
  const vertical = p.orientation === "vertical";
  return html`<div
    class=${cls(ctx, vertical ? "separator vertical" : "separator")}
    role=${p.decorative === false ? "separator" : "none"}
    aria-orientation=${vertical ? "vertical" : "horizontal"}
  ></div>`;
};

/** A native <dialog> in the top layer: open follows the bound $variable, X and Escape close it. */
const Modal: ComponentRenderer = (ctx) => {
  const p = ctx.props as R;
  const field = stateField<boolean>(ctx, "open", p.open, "modal");
  const open = Boolean(field.value);
  const sync = (el: Element | undefined) => {
    const dialog = el as HTMLDialogElement | undefined;
    if (!dialog || typeof dialog.showModal !== "function") return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  };
  const size = p.size === "sm" || p.size === "lg" ? p.size : "md";
  return html`<dialog
    class=${`modal ${size}`}
    aria-label=${text(p.title)}
    ${ref(sync)}
    @close=${() => open && field.setValue(false)}
    @cancel=${() => field.setValue(false)}
  >
    <header>
      <h3>${text(p.title)}</h3>
      <button type="button" class="icon-btn" aria-label="Close" @click=${() => field.setValue(false)}>×</button>
    </header>
    <div class="modal-body">${open ? ctx.renderNode(p.children) : nothing}</div>
  </dialog>`;
};

export const LAYOUT = {
  Stack,
  Card,
  CardHeader,
  Tabs,
  TabItem,
  Accordion,
  AccordionItem,
  Steps,
  StepsItem,
  Carousel,
  Separator,
  Modal,
};
