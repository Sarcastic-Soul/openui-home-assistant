/**
 * custom:openui-card: ask your home in plain words, and a live panel of native Home Assistant
 * cards and controls builds up while the answer streams in.
 *
 *   type: custom:openui-card
 *   title: Ask your home
 *   suggestions: [Movie night in the living room, How warm is the house?]
 *   replay: movie-night        # optional: stream a saved program (no model call) on load
 *   program: |                 # optional: an inline program, streamed locally (no integration)
 *     root = Panel("Hi", [Tile("light.kitchen_lights")])
 *   followups:                 # optional: replay a saved patch when this message is asked
 *     Add the kitchen: movie-night-kitchen
 *   offline_replays:           # optional: without a Gateway key, these questions play a replay
 *     Movie night in the living room: movie-night
 *
 * A `?openui_speed=0.5` query parameter in the page URL slows every replay down (for recordings).
 */
import { mergeStatements, type ActionEvent, type OpenUIError } from "@openuidev/lang-core";
import { LitElement, css, html, nothing, type PropertyValues } from "lit";
import { keyed } from "lit/directives/keyed.js";
import { unsafeSVG } from "lit/directives/unsafe-svg.js";
import codeIcon from "@phosphor-icons/core/assets/regular/code.svg?raw";
import replayIcon from "@phosphor-icons/core/assets/regular/arrow-counter-clockwise.svg?raw";
import sendIcon from "@phosphor-icons/core/assets/regular/paper-plane-right.svg?raw";
import sparkleIcon from "@phosphor-icons/core/assets/regular/sparkle.svg?raw";
import stopIcon from "@phosphor-icons/core/assets/regular/stop.svg?raw";
import trashIcon from "@phosphor-icons/core/assets/regular/trash.svg?raw";
import type { Hass } from "../ha/types";
import { haLibrary } from "../library";
import { createHaTools, type HaTools } from "../tools/ha-tools";
import "./native-card";
import { OpenUISurface } from "./surface";
import { completedPart, streamFromIntegration, streamLocal, type StreamHandlers } from "./transport";

export interface OpenUICardConfig {
  type: string;
  title?: string;
  prompt?: string;
  suggestions?: string[];
  replay?: string;
  program?: string;
  speed?: number;
  show_code?: boolean;
  followups?: Record<string, string>;
  /** Questions that play a saved replay when live answers are not set up (no Gateway key). */
  offline_replays?: Record<string, string>;
  /** Keep the last panel across page loads (default true). */
  persist?: boolean;
}

interface Info {
  live: boolean;
  model?: string;
  replays: string[];
}

const LIVE_TOOLS = new Set(["ha_states", "ha_state"]);

/** The configured replay speed, or ?openui_speed=0.5 from the page URL (slower, for recordings). */
export function replaySpeed(configured: number | undefined): number {
  let fromUrl = Number.NaN;
  try {
    fromUrl = Number(new URLSearchParams(location.search).get("openui_speed") ?? Number.NaN);
  } catch {
    // no location (tests)
  }
  const speed = Number.isFinite(fromUrl) && fromUrl > 0 ? fromUrl : (configured ?? 1);
  return Math.min(Math.max(speed, 0.05), 50);
}

/** Does this card ever show chips under the input? Then that row keeps its height. */
const reservesRow = (c: OpenUICardConfig) =>
  !!(c.suggestions?.length || Object.keys(c.followups ?? {}).length);

function fire(node: EventTarget, type: string, detail: unknown) {
  node.dispatchEvent(new CustomEvent(type, { detail, bubbles: true, composed: true }));
}

export class OpenUICard extends LitElement {
  static properties = {
    _config: { state: true },
    _response: { state: true },
    _streaming: { state: true },
    _error: { state: true },
    _errors: { state: true },
    _showCode: { state: true },
    _info: { state: true },
    _edit: { state: true },
    _asked: { state: true },
    _note: { state: true },
  };

  private _config!: OpenUICardConfig;
  private _hass?: Hass;
  private _response = "";
  private _streaming = false;
  private _error = "";
  private _errors: OpenUIError[] = [];
  private _showCode = false;
  private _info: Info | null = null;
  private _edit = true;
  private _asked = "";
  /** A friendly note (not an error), e.g. live answers need a key. */
  private _note = "";
  private cancel: (() => void) | null = null;
  private tools: HaTools = createHaTools(() => this._hass);
  /** The latest state (saved with the panel). */
  private state: Record<string, unknown> | undefined;
  /** State restored from storage, given to the runtime once. */
  private restored: Record<string, unknown> | undefined;
  /** A new question gets a new runtime (its own state store); a patch keeps it. */
  private message = 0;
  private refreshTimer: ReturnType<typeof setTimeout> | null = null;
  private started = false;

  // ─── Home Assistant card API ───

  static getStubConfig() {
    return {
      title: "Ask your home",
      suggestions: ["Movie night in the living room", "How warm is the house?", "Turn everything off for bedtime"],
    };
  }

  static getConfigForm() {
    return {
      schema: [
        { name: "title", selector: { text: {} } },
        { name: "replay", selector: { text: {} } },
        { name: "show_code", selector: { boolean: {} } },
      ],
      computeLabel: (s: { name: string }) =>
        ({ title: "Title", replay: "Replay on load (saved program name)", show_code: "Show the OpenUI Lang" })[s.name],
    };
  }

  setConfig(config: OpenUICardConfig) {
    if (!config) throw new Error("Invalid configuration");
    if (config.suggestions && !Array.isArray(config.suggestions)) throw new Error("suggestions must be a list");
    this._config = config;
    this._showCode = !!config.show_code;
    if (this._hass) void this.start();
  }

  set hass(hass: Hass) {
    const old = this._hass;
    this._hass = hass;
    if (this.surface) this.surface.hass = hass;
    if (old && old.states !== hass.states) this.refreshLiveQueries(old, hass);
    if (!old) this.start();
  }
  get hass(): Hass | undefined {
    return this._hass;
  }

  getCardSize() {
    return 8;
  }

  getGridOptions() {
    return { columns: "full", rows: "auto" };
  }

  // ─── Lifecycle ───

  private get surface(): OpenUISurface | null {
    return this.renderRoot?.querySelector?.("openui-surface") ?? null;
  }

  private get storageKey() {
    return `openui-card:v1:${location.pathname}:${this._config?.title ?? ""}`;
  }

  /** First hass: load info, then play the configured replay or program, or restore the last panel. */
  private async start() {
    if (this.started || !this._config) return;
    this.started = true;
    const c = this._config;
    if (c.program) {
      this.play({ local: c.program, prompt: c.prompt ?? "" });
    } else if (c.replay) {
      this.play({ replay: c.replay, prompt: c.prompt ?? "" });
    } else if (c.persist !== false) {
      try {
        const saved = JSON.parse(localStorage.getItem(this.storageKey) ?? "null");
        if (saved?.program) {
          this.state = saved.state ?? undefined;
          this.restored = this.state;
          this._response = saved.program;
          this._asked = saved.asked ?? "";
        }
      } catch {
        // nothing saved
      }
    }
    try {
      this._info = await this._hass!.callWS<Info>({ type: "openui/info" });
    } catch {
      this._info = { live: false, replays: [] };
    }
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.cancel?.();
    this.cancel = null;
    this._streaming = false;
  }

  private save() {
    if (this._config?.persist === false || this._config?.replay || this._config?.program) return;
    try {
      localStorage.setItem(
        this.storageKey,
        JSON.stringify({ program: this._response, state: this.state, asked: this._asked }),
      );
    } catch {
      // storage full or blocked: the panel still works
    }
  }

  // ─── Asking and streaming ───

  /** Stream an answer. With `base`, the answer is a patch merged into it (edit mode). */
  play(source: { replay?: string; local?: string; prompt: string; base?: string }) {
    this.cancel?.();
    const base = source.base ?? "";
    let text = "";
    this._error = "";
    this._note = "";
    this._asked = source.prompt;
    this._streaming = true;
    if (!base) {
      this.state = undefined;
      this.restored = undefined;
      this._response = "";
      this.message++;
    }
    const show = (final: boolean) => {
      // A patch is merged into the shown program as its statements complete (spec section 7)
      this._response = base ? mergeStatements(base, final ? text : completedPart(text)) : text;
    };
    const handlers: StreamHandlers = {
      onDelta: (t) => {
        text += t;
        show(false);
      },
      onDone: () => {
        show(true);
        this._streaming = false;
        this.cancel = null;
        this.save();
      },
      onError: (message) => {
        this._error = message;
        if (text) show(true);
        else if (base) this._response = base;
        this._streaming = false;
        this.cancel = null;
      },
    };
    const speed = replaySpeed(this._config.speed);
    if (source.local != null) this.cancel = streamLocal(source.local, handlers, speed);
    else if (!this._hass) handlers.onError("Home Assistant is not connected yet");
    else
      this.cancel = streamFromIntegration(
        this._hass,
        { prompt: source.prompt, replay: source.replay, program: base || undefined, speed },
        handlers,
      );
  }

  /** A question typed or sent by @ToAssistant. A configured follow-up replays a saved patch. */
  ask(prompt: string, forceEdit?: boolean) {
    const text = prompt.trim();
    if (!text) return;
    const edit = (forceEdit ?? this._edit) && !!this._response.trim();
    const base = edit ? this._response : "";
    const followup = this._config.followups?.[text];
    if (followup) return this.play({ replay: followup, prompt: text, base });
    if (this._info && !this._info.live) {
      // No Gateway key: a known question plays its saved answer, anything else gets a note
      const saved = this._config.offline_replays?.[text];
      if (saved) return this.play({ replay: saved, prompt: text });
      this._note =
        "Live answers need an OpenUI Gateway key (Settings > Devices & services > OpenUI > Configure). " +
        "Until then, the suggestions play saved answers.";
      return;
    }
    this.play({ prompt: text, base });
  }

  private stop() {
    this.cancel?.();
    this.cancel = null;
    this._streaming = false;
  }

  private clear() {
    this.stop();
    this._response = "";
    this._asked = "";
    this._error = "";
    this.state = undefined;
    this.restored = undefined;
    this.message++;
    try {
      localStorage.removeItem(this.storageKey);
    } catch {
      // ignore
    }
  }

  private replayAgain() {
    const c = this._config;
    if (c.program) this.play({ local: c.program, prompt: c.prompt ?? "" });
    else if (c.replay) this.play({ replay: c.replay, prompt: c.prompt ?? "" });
  }

  // ─── Runtime callbacks ───

  private onAction = (event: ActionEvent) => {
    const params = (event.params ?? {}) as Record<string, any>;
    switch (event.type) {
      case "continue_conversation": {
        let message = event.humanFriendlyMessage;
        const context = params.context;
        if (context !== undefined) message += `\n\nContext: ${JSON.stringify(context)}`;
        if (event.formState && Object.keys(event.formState).length)
          message += `\n\nForm values: ${JSON.stringify(event.formState)}`;
        if (this._config.followups?.[event.humanFriendlyMessage])
          this.ask(event.humanFriendlyMessage, true);
        else this.ask(message, true);
        return;
      }
      case "open_url":
        if (params.url) window.open(String(params.url), "_blank", "noopener");
        return;
      case "MoreInfo":
        fire(this, "hass-more-info", { entityId: params.entity });
        return;
      case "Navigate":
        history.pushState(null, "", String(params.path));
        fire(window, "location-changed", { replace: false });
        return;
      case "Notify":
        fire(this, "hass-notification", { message: String(params.message ?? "") });
        return;
    }
  };

  private onErrors = (errors: OpenUIError[]) => {
    this._errors = errors;
  };

  private onStateUpdate = (state: Record<string, unknown>) => {
    this.state = state;
    if (!this._streaming) this.save();
  };

  /**
   * Queries over entity state follow the home: when an entity changes, the state queries fetch
   * again (throttled). The previous result stays on screen meanwhile, so nothing flickers.
   */
  private refreshLiveQueries(old: Hass, next: Hass) {
    if (this.refreshTimer || !this.surface?.runtime) return;
    let changed = false;
    for (const id in next.states) {
      if (old.states[id] !== next.states[id]) {
        changed = true;
        break;
      }
    }
    if (!changed) return;
    this.refreshTimer = setTimeout(() => {
      this.refreshTimer = null;
      const rt = this.surface?.runtime;
      const view = this.surface?.view;
      if (!rt || !view || this._streaming) return;
      const ids = (rt.getParseResult()?.queryStatements ?? [])
        .filter((q) => q.toolAST?.k === "Str" && LIVE_TOOLS.has(q.toolAST.v))
        .map((q) => q.statementId);
      if (ids.length) view.queryManager.invalidate(ids);
    }, 400);
  }

  protected updated(changed: PropertyValues) {
    if (changed.has("_response") && this._showCode) {
      const pre = this.renderRoot.querySelector(".code pre");
      if (pre && this._streaming) pre.scrollTop = pre.scrollHeight;
    }
  }

  // ─── View ───

  private submit(e: Event) {
    e.preventDefault();
    const input = this.renderRoot.querySelector<HTMLInputElement>("input.ask-input");
    if (!input) return;
    this.ask(input.value);
    input.value = "";
  }

  private status() {
    if (this._streaming) return html`<span class="pill streaming">Streaming</span>`;
    if (this._config.replay || this._config.program) return html`<span class="pill">Replay</span>`;
    if (this._info?.live) return html`<span class="pill live" title=${this._info.model ?? ""}>Live</span>`;
    if (this._info) return html`<span class="pill">Replays only</span>`;
    return nothing;
  }

  private icon(svg: string) {
    return html`<span class="icon" aria-hidden="true">${unsafeSVG(svg)}</span>`;
  }

  render() {
    if (!this._config) return nothing;
    const c = this._config;
    const hasPanel = !!this._response.trim();
    const issues = this._errors.filter((e) => (e as { severity?: string }).severity !== "warning");
    return html`<ha-card>
      <div class="head">
        <div class="title">${this.icon(sparkleIcon)}<span>${c.title ?? "OpenUI"}</span>${this.status()}</div>
        <div class="tools">
          ${c.replay || c.program
            ? html`<button class="icon-btn" title="Play again" aria-label="Play again" @click=${this.replayAgain}>
                ${this.icon(replayIcon)}
              </button>`
            : nothing}
          <button
            class="icon-btn ${this._showCode ? "on" : ""}"
            title="Show the OpenUI Lang"
            aria-label="Show the OpenUI Lang"
            aria-pressed=${this._showCode}
            @click=${() => (this._showCode = !this._showCode)}
          >
            ${this.icon(codeIcon)}
          </button>
          ${hasPanel && !c.replay && !c.program
            ? html`<button class="icon-btn" title="Clear" aria-label="Clear" @click=${this.clear}>${this.icon(trashIcon)}</button>`
            : nothing}
        </div>
      </div>
      <form class="ask" @submit=${this.submit}>
        <input
          class="ask-input"
          type="text"
          placeholder=${hasPanel && this._edit ? "Change this panel..." : "Ask your home..."}
          aria-label="Ask your home"
          autocomplete="off"
        />
        ${this._streaming
          ? html`<button type="button" class="send" aria-label="Stop" @click=${this.stop}>${this.icon(stopIcon)}</button>`
          : html`<button type="submit" class="send" aria-label="Send">${this.icon(sendIcon)}</button>`}
      </form>
      <div class="below-ask ${reservesRow(c) ? "reserved" : ""}">
        ${hasPanel
          ? html`<label class="edit-toggle">
              <input type="checkbox" .checked=${this._edit} @change=${(e: Event) => (this._edit = (e.target as HTMLInputElement).checked)} />
              Change this panel
            </label>`
          : nothing}
        ${!hasPanel || this._edit === false
          ? (c.suggestions ?? []).map(
              (s) =>
                html`<button class="suggestion" ?disabled=${this._streaming} @click=${() => this.ask(s, false)}>${s}</button>`,
            )
          : nothing}
        ${hasPanel && this._edit
          ? Object.keys(c.followups ?? {}).map(
              (s) =>
                html`<button class="suggestion" ?disabled=${this._streaming} @click=${() => this.ask(s, true)}>${s}</button>`,
            )
          : nothing}
        ${this._asked ? html`<span class="asked">${this._asked.split("\n")[0]}</span>` : nothing}
      </div>
      ${this._error ? html`<div class="error" role="alert">${this._error}</div>` : nothing}
      ${this._note ? html`<div class="note" role="status">${this._note}</div>` : nothing}
      <div class="body ${this._showCode ? "with-code" : ""}">
        ${keyed(
          this.message,
          html`<openui-surface
            .library=${haLibrary}
            .response=${this._response || null}
            .streaming=${this._streaming}
            .hass=${this._hass}
            .dark=${Boolean(this._hass?.themes?.darkMode)}
            .tools=${this.tools}
            .initialState=${this.restored}
            .onAction=${this.onAction}
            .onErrors=${this.onErrors}
            .onStateUpdate=${this.onStateUpdate}
          ></openui-surface>`,
        )}
        ${this._showCode
          ? html`<div class="code"><pre>${this._response}${this._streaming ? html`<span class="caret"></span>` : nothing}</pre></div>`
          : nothing}
      </div>
      ${issues.length && !this._streaming
        ? html`<details class="issues">
            <summary>${issues.length} ${issues.length === 1 ? "issue" : "issues"} in the answer</summary>
            <ul>
              ${issues.map((e) => html`<li><code>${e.code}</code> ${e.statementId ?? ""} ${e.message}</li>`)}
            </ul>
          </details>`
        : nothing}
    </ha-card>`;
  }

  static styles = css`
    ha-card {
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .title {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: var(--ha-font-size-l, 18px);
      font-weight: 500;
    }
    .title .icon {
      color: var(--primary-color);
    }
    .icon {
      display: inline-flex;
      width: 20px;
      height: 20px;
    }
    .icon svg {
      width: 100%;
      height: 100%;
    }
    .pill {
      font-size: 12px;
      font-weight: 500;
      padding: 2px 10px;
      border-radius: 999px;
      color: var(--secondary-text-color);
      background: color-mix(in srgb, var(--primary-text-color) 8%, transparent);
    }
    .pill.live {
      color: var(--success-color, #43a047);
      background: color-mix(in srgb, var(--success-color, #43a047) 14%, transparent);
    }
    .pill.streaming {
      color: var(--primary-color);
      background: color-mix(in srgb, var(--primary-color) 14%, transparent);
      animation: breathe 1.4s ease-in-out infinite;
    }
    @keyframes breathe {
      50% {
        opacity: 0.55;
      }
    }
    .tools {
      display: flex;
      gap: 4px;
    }
    .icon-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 36px;
      height: 36px;
      border-radius: 50%;
      border: 0;
      background: transparent;
      color: var(--secondary-text-color);
      cursor: pointer;
    }
    .icon-btn:hover,
    .icon-btn.on {
      color: var(--primary-color);
      background: color-mix(in srgb, var(--primary-color) 10%, transparent);
    }
    .ask {
      display: flex;
      gap: 8px;
    }
    .ask-input {
      flex: 1;
      min-width: 0;
      font: inherit;
      font-size: 16px;
      color: var(--primary-text-color);
      background: var(--input-fill-color, color-mix(in srgb, var(--primary-text-color) 5%, transparent));
      border: 1px solid var(--divider-color);
      border-radius: 24px;
      padding: 0 18px;
      min-height: 48px;
    }
    .ask-input:focus-visible,
    button:focus-visible {
      outline: 2px solid var(--primary-color);
      outline-offset: 2px;
    }
    .send {
      width: 48px;
      height: 48px;
      flex: none;
      border-radius: 50%;
      border: 0;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      background: var(--primary-color);
      color: var(--text-primary-color, #fff);
    }
    .below-ask {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      align-items: center;
      min-height: 0;
    }
    .below-ask:empty:not(.reserved) {
      display: none;
    }
    /* Chips come and go while answers stream: keep their row's height so the panel never jumps */
    .below-ask.reserved {
      min-height: 32px;
    }
    .suggestion {
      font: inherit;
      font-size: 13px;
      padding: 6px 14px;
      border-radius: 999px;
      border: 1px solid var(--divider-color);
      background: transparent;
      color: var(--primary-text-color);
      cursor: pointer;
    }
    .suggestion:hover:not(:disabled) {
      border-color: var(--primary-color);
      color: var(--primary-color);
    }
    .suggestion:disabled {
      opacity: 0.5;
      cursor: default;
    }
    .edit-toggle {
      display: inline-flex;
      gap: 6px;
      align-items: center;
      font-size: 13px;
      color: var(--secondary-text-color);
    }
    .edit-toggle input {
      accent-color: var(--primary-color);
    }
    .asked {
      font-size: 13px;
      color: var(--secondary-text-color);
      margin-left: auto;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      max-width: 50%;
    }
    .error {
      padding: 10px 14px;
      border-radius: var(--ha-card-border-radius, 12px);
      color: var(--error-color);
      background: color-mix(in srgb, var(--error-color, #db4437) 10%, transparent);
      white-space: pre-wrap;
    }
    .note {
      padding: 10px 14px;
      border-radius: var(--ha-card-border-radius, 12px);
      font-size: 14px;
      color: var(--primary-text-color);
      background: color-mix(in srgb, var(--info-color, #039be5) 10%, transparent);
    }
    .body.with-code {
      display: grid;
      grid-template-columns: minmax(0, 1fr) minmax(0, 380px);
      gap: 16px;
      align-items: start;
    }
    @media (max-width: 900px) {
      .note {
      padding: 10px 14px;
      border-radius: var(--ha-card-border-radius, 12px);
      font-size: 14px;
      color: var(--primary-text-color);
      background: color-mix(in srgb, var(--info-color, #039be5) 10%, transparent);
    }
    .body.with-code {
        grid-template-columns: minmax(0, 1fr);
      }
    }
    .code pre {
      margin: 0;
      max-height: 640px;
      overflow: auto;
      padding: 12px;
      font-size: 12px;
      line-height: 1.5;
      white-space: pre-wrap;
      word-break: break-word;
      border-radius: var(--ha-card-border-radius, 12px);
      background: var(--code-editor-background-color, color-mix(in srgb, var(--primary-text-color) 6%, transparent));
      font-family: var(--ha-font-family-code, monospace);
    }
    .caret {
      display: inline-block;
      width: 7px;
      height: 14px;
      vertical-align: text-bottom;
      background: var(--primary-color);
      animation: breathe 0.9s steps(2) infinite;
    }
    .issues {
      font-size: 13px;
      color: var(--secondary-text-color);
    }
    .issues code {
      color: var(--warning-color, #ffa600);
    }
  `;
}

if (!customElements.get("openui-card")) customElements.define("openui-card", OpenUICard);

window.customCards = window.customCards || [];
if (!window.customCards.some((c) => c.type === "openui-card")) {
  window.customCards.push({
    type: "openui-card",
    name: "OpenUI",
    description: "Ask your home in plain words; a live panel of native cards and controls builds up as the answer streams.",
    preview: false,
    documentationURL: "https://github.com/Sarcastic-Soul/openui-home-assistant",
  });
}
