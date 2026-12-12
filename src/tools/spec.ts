/**
 * The tools a program reaches through Query and Mutation. Described here for the system prompt;
 * implemented against the live `hass` object in ha-tools.ts.
 */
import type { ToolSpec } from "./tool-spec-type";

const row = {
  type: "object",
  properties: {
    entity_id: { type: "string" },
    name: { type: "string" },
    state: { type: "string" },
    domain: { type: "string" },
    area: { type: "string" },
    unit: { type: "string" },
    value: { type: "number", description: "state as a number (0 when not numeric)" },
  },
};

export const TOOL_SPECS: ToolSpec[] = [
  {
    name: "ha_states",
    description:
      "List entities with their live state. Filters are optional and combine. Results refresh by themselves when states change.",
    inputSchema: {
      type: "object",
      properties: {
        domain: { type: "string", description: "e.g. light, climate, sensor" },
        area: { type: "string", description: "area id or name, e.g. living_room" },
        search: { type: "string", description: "text in the entity id or name" },
        state: { type: "string", description: "only entities in this state, e.g. on" },
      },
    },
    outputSchema: { type: "object", properties: { rows: { type: "array", items: row } } },
    annotations: { readOnlyHint: true },
  },
  {
    name: "ha_state",
    description: "One entity's live state and attributes. Refreshes by itself when it changes.",
    inputSchema: {
      type: "object",
      properties: { entity_id: { type: "string" } },
      required: ["entity_id"],
    },
    outputSchema: {
      type: "object",
      properties: {
        ...row.properties,
        attributes: { type: "object" },
        last_changed: { type: "string" },
      },
    },
    annotations: { readOnlyHint: true },
  },
  {
    name: "ha_history",
    description:
      "A numeric entity's history as evenly spaced points (default 12 points over 24 hours), ready for LineChart or BarChart.",
    inputSchema: {
      type: "object",
      properties: {
        entity_id: { type: "string" },
        hours: { type: "number" },
        points: { type: "number" },
      },
      required: ["entity_id"],
    },
    outputSchema: {
      type: "object",
      properties: {
        labels: { type: "array", items: { type: "string" } },
        values: { type: "array", items: { type: "number" } },
        min: { type: "number" },
        max: { type: "number" },
        avg: { type: "number" },
      },
    },
    annotations: { readOnlyHint: true },
  },
  {
    name: "ha_call_service",
    description:
      "Call a Home Assistant service (use with Mutation and @Run), e.g. {domain: \"light\", service: \"turn_on\", entity_id: \"light.kitchen_lights\", data: {brightness_pct: 40}}. entity_id may be a list.",
    inputSchema: {
      type: "object",
      properties: {
        domain: { type: "string" },
        service: { type: "string" },
        entity_id: { anyOf: [{ type: "string" }, { type: "array", items: { type: "string" } }] },
        data: { type: "object" },
      },
      required: ["domain", "service"],
    },
    outputSchema: { type: "object", properties: { ok: { type: "boolean" } } },
    annotations: { destructiveHint: false },
  },
];
