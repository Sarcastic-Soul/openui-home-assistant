/**
 * <openui-surface>: draws one OpenUI Lang response with Lit, on lang-core's renderer runtime.
 *
 * The Lit glue of `createRendererRuntime` (the same wiring as vue-lang's useRendererRuntime):
 *   render     willUpdate (memoized by the runtime, so a hass update costs almost nothing)
 *   subscribe  requestUpdate, from the first update until disconnect
 *   mount      the first updated()
 *   commit     every later updated()
 *   unmount    disconnectedCallback
 * The runtime owns parsing, streaming, state, queries, mutations and actions; this element only
 * turns the evaluated tree into Lit templates with the library's renderers.
 */
import {
  isElementNode,
  parseStructuredRules,
  resolveStateField,
  type ActionEvent,
  type ElementNode,
  type Library,
  type OpenUIError,
  type ParseResult,
} from "@openuidev/lang-core";
import {
  createFieldValidator,
  createRendererRuntime,
  type FieldErrors,
  type FieldValidator,
  type RendererRuntime,
  type RendererTree,
  type RendererView,
  type ToolProviderInput,
} from "@openuidev/lang-core/runtime";
import { LitElement, html, nothing, type PropertyValues } from "lit";
import type { Hass } from "../ha/types";
import { surfaceStyles } from "../render/styles";

/** What a component renderer receives. */
export interface RenderContext<P = Record<string, any>> {
  props: P;
  node: ElementNode;
  /** Render a child value (element, array, text) in the same scope. */
  renderNode: (value: unknown) => unknown;
  surface: OpenUISurface;
  view: RendererView;
  hass: Hass | undefined;
  /** The response is still streaming: interactions wait. */
  streaming: boolean;
  /** This element's statement is the one still being written (its props may be cut short). */
  pending: boolean;
  /** The enclosing Form, if any. */
  form: FormScope | undefined;
  /** Render children inside a form scope. */
  inForm: (name: string, render: () => unknown) => unknown;
}

export type ComponentRenderer = (ctx: RenderContext<any>) => unknown;

export interface FormScope {
  name: string;
  validator: FieldValidator;
}

/** A form field or a `$binding`, resolved like react-lang's useStateField. */
export function stateField<T>(
  ctx: RenderContext,
  name: string,
  value: unknown,
  componentType: string,
) {
  const { view, form } = ctx;
  return resolveStateField<T>(
    name,
    value,
    view.store,
    view.evaluationContext,
    (field) => view.getFieldValue(form?.name, field),
    (field, next) => view.setFieldValue(form?.name, componentType, field, next),
  );
}

/** Register a form field's rules and read its error (validation, spec section 5.4). */
export function fieldValidation(ctx: RenderContext, name: string, rules: unknown) {
  const form = ctx.form;
  const parsed = parseStructuredRules(rules);
  if (form && parsed.length) {
    form.validator.registerField(name, parsed, () => ctx.view.getFieldValue(form.name, name));
  }
  return {
    error: form ? form.validator.getFieldError(name) : undefined,
    validate: (value: unknown) => (form && parsed.length ? form.validator.validateField(name, value, parsed) : true),
  };
}

export class OpenUISurface extends LitElement {
  static properties = {
    library: { attribute: false },
    response: { attribute: false },
    streaming: { type: Boolean },
    hass: { attribute: false },
  };

  static styles = surfaceStyles;

  library!: Required<Library<ComponentRenderer, any>>;
  response: string | null = null;
  streaming = false;
  hass: Hass | undefined;

  /** Read live by the runtime. */
  tools: ToolProviderInput | null = null;
  initialState: Record<string, unknown> | undefined;
  onAction?: (event: ActionEvent) => void;
  onErrors?: (errors: OpenUIError[]) => void;
  onStateUpdate?: (state: Record<string, unknown>) => void;
  onParseResult?: (result: ParseResult | null) => void;

  runtime: RendererRuntime | null = null;
  private runtimeLibrary: unknown = null;
  private out: { view: RendererView; tree: RendererTree } | null = null;
  private stop: (() => void) | null = null;
  private mounted = false;
  private forms = new Map<string, { errors: FieldErrors; validator: FieldValidator }>();
  private boundaries = new Map<string, object>();
  private failed = new Set<string>();
  private lastGood = new Map<string, unknown>();
  /** The statement being written while streaming (the text after the last newline). */
  private writing: string | null = null;

  /** The current view (for tests and the card). */
  get view(): RendererView | null {
    return this.out?.view ?? null;
  }
  get tree(): RendererTree | null {
    return this.out?.tree ?? null;
  }

  private ensureRuntime() {
    if (this.runtime && this.runtimeLibrary === this.library) return this.runtime;
    this.teardown();
    this.runtimeLibrary = this.library;
    this.runtime = createRendererRuntime({
      library: this.library,
      initialState: () => this.initialState,
      toolProvider: () => this.tools,
      callbacks: () => ({
        onAction: this.onAction,
        onError: this.onErrors,
        onStateUpdate: this.onStateUpdate,
        onParseResult: this.onParseResult,
      }),
    });
    return this.runtime;
  }

  private teardown() {
    this.stop?.();
    this.stop = null;
    this.runtime?.unmount();
    this.runtime = null;
    this.mounted = false;
    this.forms.clear();
    this.lastGood.clear();
    this.failed.clear();
  }

  protected willUpdate(_changed: PropertyValues) {
    if (!this.library) return;
    this.out = this.ensureRuntime().render(this.response, this.streaming);
    this.writing = null;
    if (this.out.view.isStreaming && this.response) {
      const tail = this.response.slice(this.response.lastIndexOf("\n") + 1);
      this.writing = /^\s*(\$?\w+)\s*=/.exec(tail)?.[1] ?? null;
    }
  }

  protected updated() {
    const rt = this.runtime;
    if (!rt) return;
    if (!this.mounted) {
      this.mounted = true;
      this.stop = rt.subscribe(() => this.requestUpdate());
      rt.mount();
    } else {
      rt.commit();
    }
  }

  connectedCallback() {
    super.connectedCallback();
    // Moved in the DOM (dashboard edit mode): render again with a fresh runtime
    if (!this.runtime && this.library) this.requestUpdate();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.teardown();
  }

  /** The validator of one form, its errors kept here so a change re-renders. */
  private formScope(name: string): FormScope {
    let entry = this.forms.get(name);
    if (!entry) {
      const holder = { errors: {} as FieldErrors, validator: null as unknown as FieldValidator };
      holder.validator = createFieldValidator({
        get: () => holder.errors,
        update: (next) => {
          const value = typeof next === "function" ? next(holder.errors) : next;
          if (value !== holder.errors) {
            holder.errors = value;
            this.requestUpdate();
          }
        },
      });
      this.forms.set(name, holder);
      entry = holder;
    }
    return { name, validator: entry.validator };
  }

  private boundary(id: string): object {
    let b = this.boundaries.get(id);
    if (!b) this.boundaries.set(id, (b = {}));
    return b;
  }

  /** Render any evaluated value: element, list, text. */
  renderValue(value: unknown, form: FormScope | undefined): unknown {
    if (value == null || value === false) return nothing;
    if (typeof value === "string" || typeof value === "number") return String(value);
    if (typeof value === "boolean") return String(value);
    if (Array.isArray(value)) return value.map((v) => this.renderValue(v, form));
    if (isElementNode(value)) return this.renderElement(value, form);
    return nothing;
  }

  private renderElement(node: ElementNode, form: FormScope | undefined): unknown {
    const def = this.library.components[node.typeName];
    if (!def?.component || !this.out) return nothing;
    const id = node.componentId ?? node.statementId ?? node.typeName;
    const statement = (node.componentId ?? node.statementId ?? "").split(".")[0];
    const ctx: RenderContext = {
      props: node.props,
      node,
      surface: this,
      view: this.out.view,
      hass: this.hass,
      streaming: this.out.view.isStreaming,
      pending: this.writing !== null && statement === this.writing,
      form,
      renderNode: (v) => this.renderValue(v, form),
      inForm: (name, render) => {
        const scope = this.formScope(name);
        const prev = ctx.form;
        ctx.form = scope;
        ctx.renderNode = (v) => this.renderValue(v, scope);
        try {
          return render();
        } finally {
          ctx.form = prev;
          ctx.renderNode = (v) => this.renderValue(v, prev);
        }
      },
    };
    try {
      const out = def.component(ctx);
      if (this.failed.delete(id)) this.runtime?.setRenderError(this.boundary(id), null);
      this.lastGood.set(id, out);
      return out;
    } catch (error) {
      // A renderer that throws is contained: the rest of the panel renders (spec 8.2 render-error)
      this.failed.add(id);
      this.runtime?.setRenderError(this.boundary(id), { component: node.typeName, error });
      // The last good render stays; with none yet, a small note marks the spot
      return this.lastGood.get(id) ?? html`<div class="render-error">${node.typeName} could not render</div>`;
    }
  }

  render() {
    const root = this.out?.tree.root;
    if (!root) return nothing;
    return this.renderValue(root, undefined);
  }
}

if (!customElements.get("openui-surface")) customElements.define("openui-surface", OpenUISurface);

declare global {
  interface HTMLElementTagNameMap {
    "openui-surface": OpenUISurface;
  }
}
