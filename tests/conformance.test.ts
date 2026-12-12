/**
 * The OpenUI 1.0 conformance fixtures (tests/fixtures/1.0, copied from the spec), run through
 * this renderer: each program is streamed into a real <openui-surface> element (the one the card
 * uses), and each interaction case clicks and types into the DOM it draws.
 *
 * Level 1 (program): the tree the surface's runtime evaluated at stream end, summarized as in the
 * fixtures README, plus errors, unresolved, orphans, incomplete and state. Streaming cases also
 * compare a batch render. Editing cases merge with lang-core's mergeStatements, as the card does.
 * Validation cases check the rules the surface's form fields use.
 * Level 2 (interactions): Form, Input and Button drawn by test renderers built on the same
 * helpers as the Home Assistant library (stateField, fieldValidation, triggerAction).
 */
import fs from "node:fs";
import path from "node:path";
import { isDeepStrictEqual } from "node:util";
import {
  createLibrary,
  defineAction,
  defineComponent,
  defineFunction,
  evaluate,
  markReactive,
  mergeStatements,
  parseStructuredRules,
  validate,
  type ActionEvent,
  type Library,
  type OpenUIError,
} from "@openuidev/lang-core";
import { html } from "lit";
import { afterAll, describe, expect, it } from "vitest";
import { z } from "zod/v4";
import { OpenUISurface, fieldValidation, stateField, type ComponentRenderer } from "../src/card/surface";

type Dict = Record<string, any>;

const FIXTURES = path.resolve(__dirname, "fixtures/1.0");
const read = (...p: string[]) => fs.readFileSync(path.join(FIXTURES, ...p), "utf8");
const dirs = (...p: string[]) =>
  fs
    .readdirSync(path.join(FIXTURES, ...p), { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort();

const spec = JSON.parse(read("library.json")) as {
  root: string;
  schema: Dict & { $defs: Record<string, Dict>; functions?: Record<string, Dict>; actions?: Record<string, Dict> };
  components: Record<string, { signature: string; description: string }>;
};

// ─── Test renderers: the fixture library drawn with this renderer's helpers ───

const renderAll: ComponentRenderer = (ctx) =>
  html`<div data-type=${ctx.node.typeName}>${Object.values(ctx.props).map((v) => ctx.renderNode(v))}</div>`;

const RENDERERS: Record<string, ComponentRenderer> = {
  Form: (ctx) => ctx.inForm(String(ctx.props.name), () => html`<form>${ctx.renderNode(ctx.props.children)}</form>`),
  Input: (ctx) => {
    const field = stateField<string>(ctx, ctx.props.name, ctx.props.value, "input");
    const check = fieldValidation(ctx, ctx.props.name, ctx.props.rules);
    return html`<input
      data-id=${ctx.node.statementId ?? ""}
      .value=${field.value == null ? "" : String(field.value)}
      @input=${(e: Event) => {
        const v = (e.target as HTMLInputElement).value;
        field.setValue(v);
        if (check.error) check.validate(v);
      }}
    />`;
  },
  Button: (ctx) =>
    html`<button
      data-id=${ctx.node.statementId ?? ""}
      @click=${() => ctx.view.triggerAction(String(ctx.props.label), ctx.form?.name, ctx.props.action)}
    >
      ${ctx.props.label}
    </button>`,
};

function props(name: string) {
  const def = spec.schema.$defs[name] ?? {};
  const bindable = new Set([...spec.components[name].signature.matchAll(/(\w+)\??: \$binding</g)].map((m) => m[1]));
  return z.object(
    Object.fromEntries(
      Object.keys(def.properties ?? {}).map((key) => {
        const s = z.any();
        if (bindable.has(key)) markReactive(s);
        return [key, s];
      }),
    ),
  );
}

const paramsOf = (d: Dict) =>
  z.object(Object.fromEntries(Object.keys(d.params?.properties ?? {}).map((k) => [k, z.any()])));

const library = {
  ...createLibrary<ComponentRenderer, any>({
    components: Object.entries(spec.components).map(([name, { description }]) =>
      defineComponent({ name, description, props: props(name), component: RENDERERS[name] ?? renderAll }),
    ),
    functions: [
      defineFunction({
        name: "Upper",
        description: "",
        params: z.object({ text: z.string() }),
        returns: z.string(),
        fn: ({ text }) => String(text ?? "").toUpperCase(),
      }),
    ],
    actions: Object.entries(spec.schema.actions ?? {}).map(([name, a]) =>
      defineAction({ name, description: "", params: paramsOf(a) }),
    ) as never,
    root: spec.root,
  }),
  // Parsing validates against library.json's schema as it is (types, enums, slots)
  toJSONSchema: () => spec.schema,
} as unknown as Required<Library<ComponentRenderer, any>>;

const actionParams = Object.fromEntries(
  Object.entries(spec.schema.actions ?? {}).map(([n, a]) => [n, Object.keys(a.params?.properties ?? {})]),
);

// ─── Driving the surface ───

const tick = () => new Promise((r) => setTimeout(r, 0));
async function settle(surface: OpenUISurface) {
  for (let i = 0; i < 6; i++) {
    await tick();
    await surface.updateComplete;
  }
}

interface Mounted {
  surface: OpenUISurface;
  errors: () => OpenUIError[];
  events: ActionEvent[];
  remove: () => void;
}

async function mount(opts: { tools?: Record<string, (a: Dict) => Promise<unknown>> } = {}): Promise<Mounted> {
  const surface = document.createElement("openui-surface") as OpenUISurface;
  let errors: OpenUIError[] = [];
  const events: ActionEvent[] = [];
  surface.library = library;
  surface.tools = opts.tools ?? null;
  surface.onErrors = (e) => (errors = e);
  surface.onAction = (e) => events.push(e);
  document.body.appendChild(surface);
  return { surface, errors: () => errors, events, remove: () => surface.remove() };
}

async function show(m: Mounted, response: string, streaming: boolean) {
  m.surface.response = response;
  m.surface.streaming = streaming;
  await m.surface.updateComplete;
  await settle(m.surface);
}

// ─── Summary (fixtures README, "How the tree is summarized") ───

const json = (v: unknown) => (v === undefined ? null : JSON.parse(JSON.stringify(v)));
const same = (a: unknown, b: unknown) => isDeepStrictEqual(json(a), json(b));

function summarizeAction(s: Dict, ev: (ast: unknown) => unknown): Dict {
  switch (s.type) {
    case "continue_conversation":
      return { action: "ToAssistant", args: s.context == null ? [s.message] : [s.message, s.context] };
    case "open_url":
      return { action: "OpenUrl", args: [s.url] };
    case "set":
      return { action: "Set", args: [s.target, ev(s.valueAST) ?? null] };
    case "reset":
      return { action: "Reset", args: s.targets };
    case "run":
      return { action: "Run", args: [s.statementId] };
    default: {
      const params = (s.params as Dict) ?? {};
      const keys = actionParams[s.name] ?? Object.keys(params);
      return { action: s.name, args: keys.map((k) => summarize(params[k], ev)) };
    }
  }
}

function summarize(v: unknown, ev: (ast: unknown) => unknown): unknown {
  if (v == null || typeof v !== "object") return v ?? null;
  if (Array.isArray(v)) return v.map((x) => summarize(x, ev));
  const o = v as Dict;
  if (o.type === "element") {
    const entries = Object.entries(o.props as Dict)
      .map(([k, pv]) => [k, summarize(pv, ev)])
      .filter(([, s]) => s !== null);
    return { type: o.typeName, props: Object.fromEntries(entries) };
  }
  if (Array.isArray(o.steps)) return { actions: (o.steps as Dict[]).map((s) => summarizeAction(s, ev)) };
  if (o.__reactive === "assign") return { $binding: o.target };
  return Object.fromEntries(Object.entries(o).map(([k, pv]) => [k, summarize(pv, ev)]));
}

function actual(m: Mounted, statements?: string[]) {
  const view = m.surface.view!;
  const result = m.surface.runtime!.getParseResult();
  const ev = (ast: unknown) => evaluate(ast as never, view.evaluationContext);
  return {
    root: summarize(m.surface.tree?.root ?? null, ev),
    errors: m.errors().map(({ code, statementId }) => ({ code, statementId })),
    errorObjects: m.errors(),
    unresolved: result?.meta.unresolved ?? [],
    orphans: result?.meta.orphaned ?? [],
    incomplete: result?.meta.incomplete ?? false,
    state: json(result?.stateDeclarations ?? {}),
    statements,
  } as Dict;
}

function claims(expected: Dict[], got: Dict[]): boolean {
  const pool = [...got];
  return [...expected]
    .sort((a, b) => Object.keys(b).length - Object.keys(a).length)
    .every((e) => {
      const i = pool.findIndex((a) => Object.entries(e).every(([k, v]) => same(v, a[k] ?? null)));
      return i !== -1 && pool.splice(i, 1).length === 1;
    });
}

const asSet = (xs: unknown) => (Array.isArray(xs) ? [...new Set(xs)].sort() : xs);
const COMPARE: Record<string, (w: unknown, g: unknown) => boolean> = {
  root: same,
  errors: (w, g) => (w as Dict[]).length === (g as Dict[]).length && claims(w as Dict[], g as Dict[]),
  unresolved: (w, g) => same(asSet(w), asSet(g)),
  orphans: (w, g) => same(asSet(w), asSet(g)),
  incomplete: same,
  state: same,
  statements: same,
  errorObjects: (w, g) => claims(w as Dict[], g as Dict[]),
};
const OPTIONAL = ["state", "statements", "errorObjects"];

function compare(expected: Dict, got: Dict): string[] {
  return Object.entries(COMPARE)
    .filter(([k, ok]) => (k in expected || !OPTIONAL.includes(k)) && !ok(expected[k], got[k]))
    .map(([k]) => `${k}: expected ${JSON.stringify(expected[k])}, got ${JSON.stringify(json(got[k]))}`);
}

async function renderCase(text: string | string[]): Promise<Mounted> {
  const m = await mount();
  if (Array.isArray(text)) {
    let acc = "";
    for (const chunk of text) await show(m, (acc += chunk), true);
    await show(m, acc, false);
  } else {
    await show(m, text, true);
    await show(m, text, false);
  }
  return m;
}

async function runProgram(files: Dict): Promise<string[]> {
  const expected = JSON.parse(files["expected.json"]);
  if (files["chunks.json"]) {
    const chunks = JSON.parse(files["chunks.json"]) as string[];
    const streamed = await renderCase(chunks);
    const batch = await renderCase(chunks.join(""));
    try {
      return [
        ...compare(expected, actual(streamed)).map((d) => `streamed ${d}`),
        ...compare(expected, actual(batch)).map((d) => `batch ${d}`),
      ];
    } finally {
      streamed.remove();
      batch.remove();
    }
  }
  let text = files["input.oui"] as string;
  let statements: string[] | undefined;
  if (files["patch.oui"] !== undefined) {
    text = mergeStatements(text, files["patch.oui"]);
    statements = text.split("\n").flatMap((l) => /^(\$?\w+)\s*=(?!=)/.exec(l)?.[1] ?? []);
  }
  const m = await renderCase(text);
  try {
    return compare(expected, actual(m, statements));
  } finally {
    m.remove();
  }
}

function runValidation(files: Dict): string[] {
  const { cases } = JSON.parse(files["validation.json"]) as { cases: { rules: unknown; value: unknown; valid: boolean }[] };
  return cases.flatMap(({ rules, value, valid }, i) => {
    const error = validate(value, parseStructuredRules(rules));
    return (error === undefined) === valid ? [] : [`case ${i} ${JSON.stringify(rules)} ${JSON.stringify(value)}: got ${error}`];
  });
}

async function runInteractions(program: string, spec: { interactions: Dict[]; expected: Dict }): Promise<string[]> {
  const toolCalls: Dict[] = [];
  const tools: Record<string, (a: Dict) => Promise<unknown>> = {};
  const setTool = (name: string, result: unknown) => {
    tools[name] = async (args) => (toolCalls.push({ tool: name, args: json(args) }), json(result));
  };
  const steps = spec.interactions;
  let i = 0;
  for (; i < steps.length && "tool" in steps[i]; i++) setTool(steps[i].tool, steps[i].result);
  const m = await mount({ tools });
  const diffs: string[] = [];
  try {
    await show(m, program, false);
    for (; i < steps.length; i++) {
      const s = steps[i];
      if ("tool" in s) {
        setTool(s.tool, s.result);
        continue;
      }
      const [id, text] = "type" in s ? (s.type as [string, string]) : [s.click as string, ""];
      const el = m.surface.renderRoot.querySelector<HTMLElement>(`[data-id="${id}"]`);
      if (!el) {
        diffs.push(`step ${i}: nothing rendered for ${id}`);
        break;
      }
      if ("type" in s) {
        (el as HTMLInputElement).value = text;
        el.dispatchEvent(new Event("input", { bubbles: true }));
      } else el.click();
      await settle(m.surface);
    }
    const want = (spec.expected.events as Dict[]) ?? [];
    const got = m.events as unknown as Dict[];
    const ok = want.length === got.length && want.every((w, k) => Object.entries(w).every(([key, v]) => same(v, got[k][key])));
    if (!ok) diffs.push(`events: expected ${JSON.stringify(want)}, got ${JSON.stringify(json(got))}`);
    for (const [key, v] of Object.entries((spec.expected.state as Dict) ?? {})) {
      const value = m.surface.view!.store.get(key);
      if (!same(v, value)) diffs.push(`state ${key}: expected ${JSON.stringify(v)}, got ${JSON.stringify(value)}`);
    }
    const calls = toolCalls.filter((c, k) => k === 0 || !same(c, toolCalls[k - 1]));
    if (spec.expected.toolCalls && !same(spec.expected.toolCalls, calls))
      diffs.push(`toolCalls: expected ${JSON.stringify(spec.expected.toolCalls)}, got ${JSON.stringify(calls)}`);
  } finally {
    m.remove();
  }
  return diffs;
}

// ─── Registration ───

const results: Record<string, string> = {};

describe("OpenUI 1.0 conformance, through <openui-surface>", () => {
  for (const area of dirs()) {
    for (const name of dirs(area)) {
      const id = `${area}/${name}`;
      const files = Object.fromEntries(fs.readdirSync(path.join(FIXTURES, id)).map((f) => [f, read(id, f)]));
      it(`${id} (program)`, async () => {
        const diffs = files["validation.json"] ? runValidation(files) : await runProgram(files);
        results[`${id} (program)`] = diffs.length ? "fail" : "pass";
        if (diffs.length) expect.fail(`${id}\n  ${diffs.join("\n  ")}`);
      });
      if (files["interactions.json"]) {
        it(`${id} (interactions)`, async () => {
          const diffs = await runInteractions(files["input.oui"], JSON.parse(files["interactions.json"]));
          results[`${id} (interactions)`] = diffs.length ? "fail" : "pass";
          if (diffs.length) expect.fail(`${id}\n  ${diffs.join("\n  ")}`);
        });
      }
    }
  }

  afterAll(() => {
    const report = process.env.CONFORMANCE_REPORT;
    if (report) fs.writeFileSync(report, JSON.stringify(results, null, 2) + "\n");
  });
});
