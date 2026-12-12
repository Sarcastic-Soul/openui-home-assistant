/**
 * Standard forms and buttons. Plain HTML controls (Home Assistant's docs advise native elements
 * for custom cards) styled with the theme variables. Values live in OpenUI form state or a bound
 * $variable (stateField); rules are checked with lang-core's validator (fieldValidation).
 */
import { ACTION_STEPS, type ActionPlan } from "@openuidev/lang-core";
import { html, nothing } from "lit";
import { classMap } from "lit/directives/class-map.js";
import { styleMap } from "lit/directives/style-map.js";
import { fieldValidation, stateField, type ComponentRenderer, type RenderContext } from "../../card/surface";
import { cls, elements, list, numbers, text, type R } from "../util";
import { iconOf } from "./content";

const errorText = (error: string | undefined) => (error ? html`<span class="error-text">${error}</span>` : nothing);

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
  return html`<div class=${cls(ctx, "form-control")} role="group" aria-label=${text(p.label)}>
    <span class="label">${text(p.label)}</span>
    ${ctx.renderNode(p.input)} ${p.hint ? html`<span class="hint">${text(p.hint)}</span>` : nothing}
  </div>`;
};

const Input: ComponentRenderer = (ctx) => {
  const p = ctx.props as R;
  const field = stateField<string>(ctx, p.name, p.value, "input");
  const check = fieldValidation(ctx, p.name, p.rules);
  return html`<div class=${cls(ctx, "field")}>
    <input
      class=${classMap({ invalid: !!check.error })}
      name=${p.name}
      type=${["email", "password", "number", "url"].includes(p.type) ? p.type : "text"}
      placeholder=${text(p.placeholder)}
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
    ${errorText(check.error)}
  </div>`;
};

const TextArea: ComponentRenderer = (ctx) => {
  const p = ctx.props as R;
  const field = stateField<string>(ctx, p.name, p.value, "textarea");
  const check = fieldValidation(ctx, p.name, p.rules);
  return html`<div class=${cls(ctx, "field")}>
    <textarea
      class=${classMap({ invalid: !!check.error })}
      name=${p.name}
      rows=${Math.min(Math.max(Number(p.rows) || 3, 1), 20)}
      placeholder=${text(p.placeholder)}
      .value=${field.value == null ? "" : String(field.value)}
      ?disabled=${ctx.streaming}
      aria-invalid=${check.error ? "true" : "false"}
      @input=${(e: Event) => {
        const v = (e.target as HTMLTextAreaElement).value;
        field.setValue(v);
        if (check.error) check.validate(v);
      }}
      @blur=${(e: Event) => check.validate((e.target as HTMLTextAreaElement).value)}
    ></textarea>
    ${errorText(check.error)}
  </div>`;
};

const Select: ComponentRenderer = (ctx) => {
  const p = ctx.props as R;
  const field = stateField<string>(ctx, p.name, p.value, "select");
  const check = fieldValidation(ctx, p.name, p.rules);
  const items = elements(p.items, "SelectItem");
  const current = field.value == null ? "" : String(field.value);
  return html`<div class=${cls(ctx, `field ${p.size === "small" ? "small" : ""}`)}>
    <select
      name=${p.name}
      aria-label=${text(p.placeholder) || p.name}
      class=${classMap({ invalid: !!check.error })}
      ?disabled=${ctx.streaming}
      @change=${(e: Event) => {
        const v = (e.target as HTMLSelectElement).value;
        field.setValue(v);
        check.validate(v);
      }}
    >
      <option value="" ?selected=${!current} disabled>${text(p.placeholder) || "Choose..."}</option>
      ${items.map(
        (i) => html`<option value=${text(i.props.value)} ?selected=${current === text(i.props.value)}>${text(i.props.label)}</option>`,
      )}
    </select>
    ${errorText(check.error)}
  </div>`;
};

/** Parts drawn by their parent. */
const part: ComponentRenderer = () => nothing;

const DatePicker: ComponentRenderer = (ctx) => {
  const p = ctx.props as R;
  const field = stateField<unknown>(ctx, p.name, p.value, "datepicker");
  const check = fieldValidation(ctx, p.name, p.rules);
  const iso = (v: unknown) => {
    if (typeof v === "string") return v.slice(0, 10);
    if (v instanceof Date && !Number.isNaN(v.getTime())) return v.toISOString().slice(0, 10);
    return "";
  };
  const set = (v: unknown) => {
    field.setValue(v);
    check.validate(v);
  };
  if (p.mode === "range") {
    const range = (field.value && typeof field.value === "object" ? field.value : {}) as R;
    return html`<div class=${cls(ctx, "field date-range")}>
      <input type="date" aria-label="From" .value=${iso(range.from)} ?disabled=${ctx.streaming}
        @change=${(e: Event) => set({ ...range, from: (e.target as HTMLInputElement).value })} />
      <span aria-hidden="true">–</span>
      <input type="date" aria-label="To" .value=${iso(range.to)} ?disabled=${ctx.streaming}
        @change=${(e: Event) => set({ ...range, to: (e.target as HTMLInputElement).value })} />
      ${errorText(check.error)}
    </div>`;
  }
  return html`<div class=${cls(ctx, "field")}>
    <input type="date" name=${p.name} aria-label=${p.name} .value=${iso(field.value)} ?disabled=${ctx.streaming}
      class=${classMap({ invalid: !!check.error })}
      @change=${(e: Event) => set((e.target as HTMLInputElement).value)} />
    ${errorText(check.error)}
  </div>`;
};

/**
 * Slider(name, variant, min, max, step, defaultValue, label, rules, value). The value is a list:
 * one number, or two for a range (two thumbs).
 */
const Slider: ComponentRenderer = (ctx) => {
  const p = ctx.props as R;
  const field = stateField<number[] | number>(ctx, p.name, p.value, "slider");
  const min = Number.isFinite(Number(p.min)) ? Number(p.min) : 0;
  const max = Number.isFinite(Number(p.max)) && Number(p.max) > min ? Number(p.max) : min + 100;
  const step = Number(p.step) > 0 ? Number(p.step) : p.variant === "discrete" ? Math.max(1, (max - min) / 10) : 1;
  const raw = field.value ?? p.defaultValue;
  const values = (Array.isArray(raw) ? numbers(raw) : raw == null ? [] : [Number(raw)]).filter(Number.isFinite);
  const current = values.length ? values.slice(0, 2) : [min];
  const frac = (v: number) => String((Math.min(Math.max(v, min), max) - min) / (max - min));
  const set = (i: number, v: number) => {
    const next = [...current];
    next[i] = v;
    if (next.length === 2 && next[0] > next[1]) next.reverse();
    field.setValue(next);
  };
  const range = current.length === 2;
  const style = range
    ? { "--from": frac(current[0]), "--to": frac(current[1]) }
    : { "--from": "0", "--to": frac(current[0]) };
  return html`<div class=${cls(ctx, `slider ${range ? "range" : ""} ${p.variant === "discrete" ? "discrete" : ""}`)}>
    <span class="slider-head">
      <span>${text(p.label) || p.name}</span>
      <output>${current.map((v) => String(Math.round(v * 100) / 100)).join(" – ")}</output>
    </span>
    <div class="slider-track" style=${styleMap(style)}>
      ${current.map(
        (v, i) => html`<input
          type="range"
          name=${range ? `${p.name}-${i}` : p.name}
          aria-label=${`${text(p.label) || p.name}${range ? (i ? " (to)" : " (from)") : ""}`}
          min=${min}
          max=${max}
          step=${step}
          .value=${String(v)}
          ?disabled=${ctx.streaming}
          @input=${(e: Event) => set(i, Number((e.target as HTMLInputElement).value))}
        />`,
      )}
    </div>
  </div>`;
};

/** A map of item name -> checked, from the stored value and each item's default. */
function aggregate(stored: unknown, items: { props: R }[]): Record<string, boolean> {
  const s = (stored && typeof stored === "object" ? stored : {}) as Record<string, boolean>;
  return Object.fromEntries(items.map((i) => [String(i.props.name), s[i.props.name] ?? Boolean(i.props.defaultChecked)]));
}

function checkGroup(ctx: RenderContext, kind: "checkbox" | "switch") {
  const p = ctx.props as R;
  const items = elements(p.items, kind === "checkbox" ? "CheckBoxItem" : "SwitchItem");
  const field = stateField<Record<string, boolean>>(ctx, p.name, p.value, kind === "checkbox" ? "checkboxgroup" : "switchgroup");
  const check = fieldValidation(ctx, p.name, p.rules);
  const agg = aggregate(field.value, items);
  const variant = kind === "switch" && (p.variant === "card" || p.variant === "sunk") ? p.variant : "clear";
  return html`<div class=${cls(ctx, `check-group ${kind} ${variant}`)} role="group">
    ${items.map((item) => {
      const name = String(item.props.name);
      return html`<label class="check-item">
        <input
          type="checkbox"
          role=${kind === "switch" ? "switch" : "checkbox"}
          name=${name}
          .checked=${agg[name]}
          ?disabled=${ctx.streaming}
          @change=${(e: Event) => {
            const next = { ...aggregate(field.value, items), [name]: (e.target as HTMLInputElement).checked };
            field.setValue(next);
            check.validate(next);
          }}
        />
        <span class="check-text">
          ${item.props.label ? html`<strong>${text(item.props.label)}</strong>` : nothing}
          ${item.props.description ? html`<span>${text(item.props.description)}</span>` : nothing}
        </span>
      </label>`;
    })}
    ${errorText(check.error)}
  </div>`;
}

const CheckBoxGroup: ComponentRenderer = (ctx) => checkGroup(ctx, "checkbox");
const SwitchGroup: ComponentRenderer = (ctx) => checkGroup(ctx, "switch");

const RadioGroup: ComponentRenderer = (ctx) => {
  const p = ctx.props as R;
  const items = elements(p.items, "RadioItem");
  const field = stateField<string>(ctx, p.name, p.value, "radiogroup");
  const check = fieldValidation(ctx, p.name, p.rules);
  const current = field.value ?? p.defaultValue;
  return html`<div class=${cls(ctx, "check-group radio")} role="radiogroup">
    ${items.map(
      (item) => html`<label class="check-item">
        <input
          type="radio"
          name=${`${ctx.node.componentId ?? p.name}`}
          value=${text(item.props.value)}
          .checked=${current === item.props.value}
          ?disabled=${ctx.streaming}
          @change=${() => {
            field.setValue(String(item.props.value));
            check.validate(String(item.props.value));
          }}
        />
        <span class="check-text">
          <strong>${text(item.props.label)}</strong>
          ${item.props.description ? html`<span>${text(item.props.description)}</span>` : nothing}
        </span>
      </label>`,
    )}
    ${errorText(check.error)}
  </div>`;
};

/** Selection for Chips and OptionCards: a string (single) or a list (multiple). */
function selection(ctx: RenderContext, componentType: string) {
  const p = ctx.props as R;
  const multiple = p.type !== "single";
  const field = stateField<string | string[]>(ctx, p.name, undefined, componentType);
  const check = fieldValidation(ctx, p.name, p.rules);
  const fallback = p.defaultValue ?? (multiple ? [] : "");
  const raw = field.value ?? fallback;
  const chosen = new Set((Array.isArray(raw) ? raw : raw ? [raw] : []).map(String));
  const toggle = (value: string) => {
    let next: string | string[];
    if (multiple) {
      const set = new Set(chosen);
      if (set.has(value)) set.delete(value);
      else set.add(value);
      next = [...set];
    } else {
      next = chosen.has(value) ? "" : value;
    }
    field.setValue(next);
    check.validate(multiple ? ((next as string[]).length ? next : undefined) : next || undefined);
  };
  return { multiple, chosen, toggle, error: check.error };
}

const Chips: ComponentRenderer = (ctx) => {
  const s = selection(ctx, "Chips");
  const items = elements((ctx.props as R).items, "ChipItem").filter((i) => i.props.value);
  return html`<div class=${cls(ctx, "chips")} role="group">
    ${items.map((i) => {
      const value = String(i.props.value);
      const on = s.chosen.has(value);
      return html`<button
        type="button"
        class=${classMap({ "chip-option": true, on })}
        aria-pressed=${on ? "true" : "false"}
        ?disabled=${ctx.streaming || Boolean(i.props.disabled)}
        @click=${() => s.toggle(value)}
      >
        ${iconOf(i.props.icon)}${text(i.props.label)}
      </button>`;
    })}
    ${errorText(s.error)}
  </div>`;
};

const OptionCards: ComponentRenderer = (ctx) => {
  const s = selection(ctx, "OptionCards");
  const items = elements((ctx.props as R).items, "OptionCard").filter((i) => i.props.value);
  return html`<div class=${cls(ctx, "option-cards")} role="group">
    ${items.map((i) => {
      const value = String(i.props.value);
      const on = s.chosen.has(value);
      const top = i.props.topContent;
      return html`<button
        type="button"
        class=${classMap({ "option-card": true, on })}
        aria-pressed=${on ? "true" : "false"}
        ?disabled=${ctx.streaming || Boolean(i.props.disabled)}
        @click=${() => s.toggle(value)}
      >
        ${elements(top, "Icon").length ? iconOf(top, "big") : top ? ctx.renderNode(top) : nothing}
        <strong>${text(i.props.title)}</strong>
        ${i.props.subtitle ? html`<span>${text(i.props.subtitle)}</span>` : nothing}
      </button>`;
    })}
    ${errorText(s.error)}
  </div>`;
};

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

/** Run a button's action: check the form first for primary buttons, and show it is busy. */
function press(ctx: RenderContext, label: string, action: ActionPlan | undefined, primary: boolean) {
  const id = ctx.node.componentId ?? ctx.node.statementId ?? label;
  const running = busy.get(ctx.surface)?.has(id) ?? false;
  const onClick = async () => {
    if (ctx.form && primary && needsValidation(action) && !ctx.form.validator.validateForm()) return;
    const set = busy.get(ctx.surface) ?? new Set<string>();
    busy.set(ctx.surface, set);
    set.add(id);
    ctx.surface.requestUpdate();
    try {
      await ctx.view.triggerAction(label, ctx.form?.name, action);
    } finally {
      set.delete(id);
      ctx.surface.requestUpdate();
    }
  };
  return { running, onClick };
}

const SIZES: Record<string, string> = { "extra-small": "xs", small: "small", medium: "", large: "large" };

const Button: ComponentRenderer = (ctx) => {
  const p = ctx.props as R;
  const variant = p.variant === "secondary" || p.variant === "tertiary" ? p.variant : "primary";
  const { running, onClick } = press(ctx, text(p.label), p.action as ActionPlan | undefined, variant === "primary");
  return html`<button
    type="button"
    class=${classMap({
      btn: true,
      [variant]: true,
      destructive: p.type === "destructive",
      [SIZES[p.size] ?? ""]: !!SIZES[p.size],
      busy: running,
    })}
    ?disabled=${ctx.streaming || running}
    @click=${onClick}
  >
    ${text(p.label)}
  </button>`;
};

const Buttons: ComponentRenderer = (ctx) => {
  const p = ctx.props as R;
  return html`<div class=${cls(ctx, `buttons ${p.direction === "column" ? "column" : ""}`)}>${ctx.renderNode(p.buttons)}</div>`;
};

const IconButton: ComponentRenderer = (ctx) => {
  const p = ctx.props as R;
  const variant = p.variant === "primary" || p.variant === "tertiary" ? p.variant : "secondary";
  const label = text(p.name);
  const { running, onClick } = press(ctx, label, p.action as ActionPlan | undefined, variant === "primary");
  return html`<button
    type="button"
    class=${classMap({ btn: true, "icon-only": true, [variant]: true, circle: p.shape === "circle", [SIZES[p.size] ?? ""]: !!SIZES[p.size] })}
    aria-label=${label}
    title=${label}
    ?disabled=${ctx.streaming || running}
    @click=${onClick}
  >
    ${iconOf(p.icon)}
  </button>`;
};

export const FORMS = {
  Form,
  FormControl,
  Input,
  TextArea,
  Select,
  SelectItem: part,
  DatePicker,
  Slider,
  CheckBoxGroup,
  CheckBoxItem: part,
  RadioGroup,
  RadioItem: part,
  SwitchGroup,
  SwitchItem: part,
  Chips,
  ChipItem: part,
  OptionCards,
  OptionCard: part,
  Button,
  Buttons,
  IconButton,
};
