/**
 * <openui-ha-card>: one of Home Assistant's own cards (tile, thermostat, media-control, ...)
 * created with the card helpers, exactly as a dashboard creates it. When the config changes but
 * the card type stays (markdown text growing while it streams), the element gets the new config
 * with setConfig, like the dashboard editor does; only a new type makes a new element. Every hass
 * update is passed on so it stays live.
 */
import { LitElement, css, html, nothing, type PropertyValues } from "lit";
import type { CardHelpers, Hass } from "../ha/types";

let helpers: Promise<CardHelpers> | null = null;

/** The dashboard's card helpers (loaded once). Tests may replace window.loadCardHelpers. */
export function cardHelpers(): Promise<CardHelpers> {
  if (!helpers) {
    if (!window.loadCardHelpers) return Promise.reject(new Error("Home Assistant card helpers are not available"));
    helpers = window.loadCardHelpers();
  }
  return helpers;
}

/** For tests. */
export function resetCardHelpers() {
  helpers = null;
}

type Kind = "card" | "badge";

export class OpenUIHaCard extends LitElement {
  static properties = {
    config: { attribute: false },
    hass: { attribute: false },
    kind: { type: String },
    pending: { type: Boolean, reflect: true },
  };

  static styles = css`
    :host {
      display: block;
      min-width: 0;
    }
    :host([kind="badge"]) {
      display: inline-block;
    }
    .skeleton {
      height: var(--openui-skeleton-height, 56px);
      border-radius: var(--ha-card-border-radius, 12px);
      background: var(--secondary-background-color, rgba(127, 127, 127, 0.12));
      opacity: 0.6;
      animation: pulse 1.2s ease-in-out infinite;
    }
    .error {
      padding: 12px 16px;
      border-radius: var(--ha-card-border-radius, 12px);
      color: var(--error-color);
      border: 1px solid var(--error-color);
      font-size: 14px;
    }
    @keyframes pulse {
      50% {
        opacity: 0.3;
      }
    }
  `;

  config: Record<string, unknown> | null = null;
  hass: Hass | undefined;
  kind: Kind = "card";
  /** Waiting for the rest of the config while the answer streams: show a placeholder. */
  pending = false;

  private element: (HTMLElement & { hass?: Hass; setConfig?: (c: unknown) => void }) | null = null;
  private type: unknown = null;
  private key = "";
  private error = "";
  private generation = 0;

  protected willUpdate(changed: PropertyValues) {
    if (changed.has("config") || changed.has("pending")) {
      const key = this.pending || !this.config ? "" : JSON.stringify(this.config);
      if (key !== this.key) {
        this.key = key;
        this.error = "";
        if (!this.reconfigure()) {
          this.element = null;
          if (key) void this.create(key, this.config!);
        }
      }
    }
    if (changed.has("hass") && this.element && this.hass) this.element.hass = this.hass;
  }

  /** Give the existing element the new config, if it is the same card type. */
  private reconfigure(): boolean {
    const el = this.element;
    if (!this.key || !el?.setConfig || this.kind !== "card" || this.type !== this.config?.type) return false;
    try {
      el.setConfig(this.config);
      return true;
    } catch {
      return false;
    }
  }

  private async create(key: string, config: Record<string, unknown>) {
    const gen = ++this.generation;
    try {
      const h = await cardHelpers();
      if (gen !== this.generation || key !== this.key) return;
      const el =
        this.kind === "badge" && h.createBadgeElement ? h.createBadgeElement(config) : h.createCardElement(config);
      if (this.hass) el.hass = this.hass;
      this.element = el;
      this.type = config.type;
    } catch (err) {
      if (gen !== this.generation) return;
      this.error = err instanceof Error ? err.message : String(err);
    }
    this.requestUpdate();
  }

  /** The created HA element (for tests). */
  get card() {
    return this.element;
  }

  render() {
    if (this.error) return html`<div class="error">${this.error}</div>`;
    if (!this.element) return this.kind === "badge" ? nothing : html`<div class="skeleton"></div>`;
    return this.element;
  }
}

if (!customElements.get("openui-ha-card")) customElements.define("openui-ha-card", OpenUIHaCard);

declare global {
  interface HTMLElementTagNameMap {
    "openui-ha-card": OpenUIHaCard;
  }
}
