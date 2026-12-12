/**
 * The vendored standard library (src/standard/schemas.generated.ts) must match
 * @openuidev/react-ui's openuiLibrary exactly: same prompt, same JSON schema, same signatures.
 */
import fs from "node:fs";
import path from "node:path";
import { createLibrary, defineComponent } from "@openuidev/lang-core";
import { openuiLibrary, openuiPromptOptions } from "@openuidev/react-ui/genui-lib";
import { describe, expect, it } from "vitest";
import {
  STANDARD_DEFS,
  STANDARD_GROUPS,
  STANDARD_PROMPT_OPTIONS,
  STANDARD_ROOT,
} from "../src/standard/schemas.generated";

const vendored = createLibrary({
  root: STANDARD_ROOT,
  componentGroups: STANDARD_GROUPS,
  components: STANDARD_DEFS.map((d) => defineComponent({ ...d, component: () => null })),
});

describe("vendored standard library", () => {
  it("has all 82 components of react-ui's openuiLibrary", () => {
    expect(STANDARD_DEFS).toHaveLength(82);
    expect(STANDARD_DEFS.map((d) => d.name)).toEqual(Object.keys(openuiLibrary.components));
  });

  it("gives the same JSON schema", () => {
    expect(vendored.toJSONSchema()).toEqual(openuiLibrary.toJSONSchema());
  });

  it("gives the same signatures and groups", () => {
    const a = vendored.toSpec();
    const b = openuiLibrary.toSpec();
    expect(a.components).toEqual(b.components);
    expect(a.componentGroups).toEqual(b.componentGroups);
  });

  it("gives the same system prompt with the standard prompt options", () => {
    expect(vendored.prompt(STANDARD_PROMPT_OPTIONS)).toBe(openuiLibrary.prompt(openuiPromptOptions));
    // And the committed prompt file the integration sends is that prompt, byte for byte
    const file = fs.readFileSync(
      path.resolve(__dirname, "../custom_components/openui/prompt/system_prompt_standard.txt"),
      "utf8",
    );
    expect(file).toBe(openuiLibrary.prompt(openuiPromptOptions));
  });
});
