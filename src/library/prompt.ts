/**
 * The system prompts, generated from the library specs (no renderers needed):
 *   base / edit  the Home Assistant prompt: root Panel, the HA components and the standard
 *                components in PROMPT_GROUPS, the ha_* tools, the home context comes per request
 *   standard     the standard OpenUI prompt, byte for byte what react-ui's
 *                openuiLibrary.prompt(openuiPromptOptions) gives (checked in tests/standard.test.ts)
 */
import { generateSystemPrompt } from "@openuidev/lang-core";
import { STANDARD_PROMPT_OPTIONS } from "../standard/schemas.generated";
import { buildLibrary, buildStandardLibrary } from "./build";
import { PROMPT_COMPONENTS, PROMPT_GROUPS, promptOptions } from "./prompt-options";

/** The full library spec cut down to the components the Home Assistant prompt teaches. */
export function homePromptSpec() {
  const spec = buildLibrary(() => null).toSpec();
  const keep = new Set(PROMPT_COMPONENTS);
  return {
    ...spec,
    components: Object.fromEntries(Object.entries(spec.components).filter(([name]) => keep.has(name))),
    componentGroups: PROMPT_GROUPS,
  };
}

export function systemPrompts(): { base: string; edit: string; standard: string } {
  const spec = homePromptSpec();
  return {
    base: generateSystemPrompt({ library: spec, promptOptions: promptOptions(false) }) + "\n",
    edit: generateSystemPrompt({ library: spec, promptOptions: promptOptions(true) }) + "\n",
    // Exactly what openuiLibrary.prompt(openuiPromptOptions) returns, not one byte more
    standard: buildStandardLibrary(() => null).prompt(STANDARD_PROMPT_OPTIONS),
  };
}
