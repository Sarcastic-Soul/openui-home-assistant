import fs from "node:fs";
import path from "node:path";
import { createParser } from "@openuidev/lang-core";
import { describe, expect, it } from "vitest";
import { buildLibrary } from "../src/library/build";
import { systemPrompts } from "../src/library/prompt";
import { EXAMPLES } from "../src/library/prompt-options";
import { COMPONENT_DEFS } from "../src/library/schemas";
import { RENDERERS } from "../src/render/components";
import { TOOL_SPECS } from "../src/tools/spec";

const PROMPTS = path.resolve(__dirname, "../custom_components/openui/prompt");
const REPLAYS = path.resolve(__dirname, "../custom_components/openui/replays");
const library = buildLibrary(() => null);
const parse = (text: string) => createParser(library.toJSONSchema(), "Panel").parse(text);

describe("library and prompt", () => {
  it("every component has a renderer", () => {
    expect(Object.keys(RENDERERS).sort()).toEqual(COMPONENT_DEFS.map((d) => d.name).sort());
  });

  it("the committed system prompts match the library (run `npm run build:prompt`)", () => {
    const { base, edit } = systemPrompts();
    expect(fs.readFileSync(path.join(PROMPTS, "system_prompt.txt"), "utf8")).toBe(base);
    expect(fs.readFileSync(path.join(PROMPTS, "system_prompt_edit.txt"), "utf8")).toBe(edit);
  });

  it("the prompt teaches every component, tool, function and action", () => {
    const { base, edit } = systemPrompts();
    for (const d of COMPONENT_DEFS) expect(base).toContain(`${d.name}(`);
    for (const t of TOOL_SPECS) expect(base).toContain(t.name);
    for (const f of ["@Percent", "@BrightnessPct", "@Label", "@MoreInfo", "@Navigate", "@Notify"]) expect(base).toContain(f);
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
      expect(result.root?.typeName).toBe("Panel");
    }
  });
});
