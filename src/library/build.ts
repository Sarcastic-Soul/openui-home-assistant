/** Turn the definitions in schemas.ts into a lang-core library with the given renderers. */
import { createLibrary, defineComponent, type Library } from "@openuidev/lang-core";
import { ACTIONS, COMPONENT_DEFS, COMPONENT_GROUPS, FUNCTIONS, ROOT } from "./schemas";

export const LIBRARY_ID = "home-assistant";

export function buildLibrary<C>(renderers: (name: string) => C): Required<Library<C, any>> {
  return createLibrary<C, any>({
    id: LIBRARY_ID,
    root: ROOT,
    components: COMPONENT_DEFS.map((d) =>
      defineComponent({ name: d.name, props: d.props, description: d.description, component: renderers(d.name) }),
    ),
    componentGroups: COMPONENT_GROUPS,
    functions: FUNCTIONS,
    actions: ACTIONS as any,
  });
}
