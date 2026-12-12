/** The Home Assistant library with its Lit renderers: what the card renders with. */
import type { ComponentRenderer } from "../card/surface";
import { RENDERERS } from "../render/components";
import { buildLibrary } from "./build";

export const haLibrary = buildLibrary<ComponentRenderer>((name) => {
  const renderer = RENDERERS[name];
  if (!renderer) throw new Error(`No renderer for ${name}`);
  return renderer;
});
