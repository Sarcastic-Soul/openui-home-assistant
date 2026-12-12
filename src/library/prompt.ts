/** The system prompts, generated from the library spec (no renderers needed). */
import { generateSystemPrompt } from "@openuidev/lang-core";
import { buildLibrary } from "./build";
import { promptOptions } from "./prompt-options";

export function systemPrompts(): { base: string; edit: string } {
  const spec = buildLibrary(() => null).toSpec();
  return {
    base: generateSystemPrompt({ library: spec, promptOptions: promptOptions(false) }) + "\n",
    edit: generateSystemPrompt({ library: spec, promptOptions: promptOptions(true) }) + "\n",
  };
}
