/**
 * Generate the system prompts the integration sends to the model, from the same library the
 * card renders with: custom_components/openui/prompt/system_prompt{,_edit,_standard}.txt.
 */
process.env.OPENUI_TELEMETRY_DISABLED ??= "1";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { systemPrompts } from "../src/library/prompt";

const out = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../custom_components/openui/prompt");
fs.mkdirSync(out, { recursive: true });
const { base, edit, standard } = systemPrompts();
fs.writeFileSync(path.join(out, "system_prompt.txt"), base);
fs.writeFileSync(path.join(out, "system_prompt_edit.txt"), edit);
fs.writeFileSync(path.join(out, "system_prompt_standard.txt"), standard);
console.log(
  `Wrote prompts (${base.length}, ${edit.length} and ${standard.length} chars) to ${path.relative(process.cwd(), out)}`,
);
