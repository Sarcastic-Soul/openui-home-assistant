/**
 * Turn the definitions into lang-core libraries with the given renderers.
 *
 * The card renders with ONE library: the 82 standard OpenUI components (same names and prop
 * schemas as @openuidev/react-ui) plus the Home Assistant components. So a program written for the
 * Home Assistant prompt (root Panel) and a program written for the standard OpenUI prompt
 * (root Stack) both render.
 */
import { createLibrary, defineComponent, type Library } from "@openuidev/lang-core";
import { STANDARD_DEFS, STANDARD_GROUPS, STANDARD_ROOT } from "../standard/schemas.generated";
import { ACTIONS, COMPONENT_DEFS, COMPONENT_GROUPS, FUNCTIONS, ROOT } from "./schemas";

export const LIBRARY_ID = "home-assistant";

/** Every component name the card draws: Home Assistant first, then the standard ones. */
export const ALL_DEFS = [...COMPONENT_DEFS, ...STANDARD_DEFS];

export function buildLibrary<C>(renderers: (name: string) => C): Required<Library<C, any>> {
  return createLibrary<C, any>({
    id: LIBRARY_ID,
    root: ROOT,
    components: ALL_DEFS.map((d) =>
      defineComponent({ name: d.name, props: d.props, description: d.description, component: renderers(d.name) }),
    ),
    componentGroups: [...COMPONENT_GROUPS, ...STANDARD_GROUPS],
    functions: FUNCTIONS,
    actions: ACTIONS as any,
  });
}

/** Only the 82 standard components with react-ui's root and groups (for the standard prompt). */
export function buildStandardLibrary<C>(renderers: (name: string) => C): Required<Library<C, any>> {
  return createLibrary<C, any>({
    root: STANDARD_ROOT,
    components: STANDARD_DEFS.map((d) =>
      defineComponent({ name: d.name, props: d.props, description: d.description, component: renderers(d.name) }),
    ),
    componentGroups: STANDARD_GROUPS,
  }) as Required<Library<C, any>>;
}
