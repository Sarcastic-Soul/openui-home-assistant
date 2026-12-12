import fs from "node:fs";
import path from "node:path";
import { createParser } from "@openuidev/lang-core";
import { describe, expect, it } from "vitest";
import { ALL_DEFS, buildLibrary } from "../src/library/build";
import { systemPrompts } from "../src/library/prompt";
import { EXAMPLES, PROMPT_COMPONENTS } from "../src/library/prompt-options";
import { COMPONENT_DEFS } from "../src/library/schemas";
import { STANDARD_DEFS } from "../src/standard/schemas.generated";
import { RENDERERS } from "../src/render/components";
import { TOOL_SPECS } from "../src/tools/spec";

const PROMPTS = path.resolve(__dirname, "../custom_components/openui/prompt");
const REPLAYS = path.resolve(__dirname, "../custom_components/openui/replays");
const library = buildLibrary(() => null);
const parse = (text: string) => createParser(library.toJSONSchema(), "Panel").parse(text);

describe("library and prompt", () => {
  it("every component has a renderer: the 82 standard ones and the Home Assistant ones", () => {
    expect(STANDARD_DEFS).toHaveLength(82);
    expect(Object.keys(RENDERERS).sort()).toEqual(ALL_DEFS.map((d) => d.name).sort());
    expect(Object.keys(library.components)).toHaveLength(82 + COMPONENT_DEFS.length);
  });

  it("the committed system prompts match the library (run `npm run build:prompt`)", () => {
    const { base, edit, standard } = systemPrompts();
    expect(fs.readFileSync(path.join(PROMPTS, "system_prompt.txt"), "utf8")).toBe(base);
    expect(fs.readFileSync(path.join(PROMPTS, "system_prompt_edit.txt"), "utf8")).toBe(edit);
    expect(fs.readFileSync(path.join(PROMPTS, "system_prompt_standard.txt"), "utf8")).toBe(standard);
  });

  it("the prompt teaches every component, tool, function and action", () => {
    const { base, edit } = systemPrompts();
    for (const d of COMPONENT_DEFS) expect(base).toContain(`\n${d.name}(`);
    for (const name of PROMPT_COMPONENTS) expect(base).toContain(`\n${name}(`);
    for (const t of TOOL_SPECS) expect(base).toContain(t.name);
    for (const f of ["@Percent", "@BrightnessPct", "@Readable", "@MoreInfo", "@Navigate", "@Notify"]) expect(base).toContain(f);
    expect(edit).toContain("Edit Mode");
    expect(base).not.toContain("Edit Mode");
  });

  it("prompt examples and replays parse with no errors", () => {
    const programs = [
      ...EXAMPLES.map((e) => e.slice(e.indexOf("root ="))),
      ...fs.readdirSync(REPLAYS).filter((f) => f.endsWith(".oui") && !f.includes("-kitchen")).map((f) => fs.readFileSync(path.join(REPLAYS, f), "utf8")),
    ];
    for (const program of programs) {
      const result = parse(program);
      expect(result.meta.errors).toEqual([]);
      expect(result.meta.unresolved).toEqual([]);
      expect(result.meta.orphaned).toEqual([]);
      expect(["Panel", "Stack"]).toContain(result.root?.typeName);
    }
  });

  it("the standard showcase uses all 82 standard components", () => {
    const text = fs.readFileSync(path.join(REPLAYS, "standard.oui"), "utf8");
    const missing = STANDARD_DEFS.map((d) => d.name).filter((n) => !new RegExp(`\\b${n}\\(`).test(text));
    expect(missing).toEqual([]);
  });
});
