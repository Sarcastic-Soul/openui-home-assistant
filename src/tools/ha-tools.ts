/**
 * The card's tool provider: Query reads Home Assistant state and history, Mutation calls
 * services. Plain async functions keyed by tool name (a lang-core `ToolProviderInput`).
 */
import type { Hass, HassEntity } from "../ha/types";

type Args = Record<string, unknown>;
export type HaTools = Record<string, (args: Args) => Promise<unknown>>;

const domainOf = (id: string) => id.split(".", 1)[0];
const str = (v: unknown) => (v == null ? "" : String(v));

/** The area id of an entity: its own, else its device's (from the frontend registries). */
export function areaOf(hass: Hass, entityId: string): string | null {
  const entry = hass.entities?.[entityId];
  if (!entry) return null;
  if (entry.area_id) return entry.area_id;
  if (entry.device_id) return hass.devices?.[entry.device_id]?.area_id ?? null;
  return null;
}

function areaName(hass: Hass, areaId: string | null): string {
  if (!areaId) return "";
  return hass.areas?.[areaId]?.name ?? areaId;
}

export function entityRow(hass: Hass, s: HassEntity) {
  const area = areaOf(hass, s.entity_id);
  const num = Number.parseFloat(s.state);
  return {
    entity_id: s.entity_id,
    name: str(s.attributes.friendly_name) || s.entity_id,
    state: s.state,
    domain: domainOf(s.entity_id),
    area: areaName(hass, area),
    area_id: area ?? "",
    unit: str(s.attributes.unit_of_measurement),
    value: Number.isFinite(num) ? num : 0,
  };
}

const norm = (v: unknown) => str(v).toLowerCase().replace(/[\s-]+/g, "_");

/** Sample a state history into `points` evenly spaced values (the last state at each point). */
export function sampleHistory(
  changes: { t: number; v: number }[],
  start: number,
  end: number,
  points: number,
): { times: number[]; values: number[] } {
  const sorted = [...changes].sort((a, b) => a.t - b.t);
  const times: number[] = [];
  const values: number[] = [];
  let i = 0;
  let last: number | null = null;
  for (let p = 1; p <= points; p++) {
    const t = start + ((end - start) * p) / points;
    while (i < sorted.length && sorted[i].t <= t) last = sorted[i++].v;
    times.push(t);
    values.push(last ?? sorted[0]?.v ?? 0);
  }
  return { times, values };
}

export function createHaTools(getHass: () => Hass | undefined): HaTools {
  const hass = () => {
    const h = getHass();
    if (!h) throw new Error("Home Assistant is not connected yet");
    return h;
  };

  return {
    async ha_states(args) {
      const h = hass();
      const domain = norm(args.domain);
      const area = norm(args.area);
      const search = str(args.search).toLowerCase();
      const state = str(args.state);
      const rows = Object.values(h.states)
        .filter((s) => !domain || domainOf(s.entity_id) === domain)
        .filter((s) => !state || s.state === state)
        .map((s) => entityRow(h, s))
        .filter((r) => !area || norm(r.area_id) === area || norm(r.area) === area)
        .filter(
          (r) => !search || r.entity_id.includes(search) || r.name.toLowerCase().includes(search),
        )
        .sort((a, b) => a.name.localeCompare(b.name));
      return { rows };
    },

    async ha_state(args) {
      const h = hass();
      const id = str(args.entity_id);
      const s = h.states[id];
      if (!s) throw new Error(`Unknown entity ${id}`);
      return { ...entityRow(h, s), attributes: s.attributes, last_changed: s.last_changed };
    },

    async ha_history(args) {
      const h = hass();
      const id = str(args.entity_id);
      const hours = Math.min(Math.max(Number(args.hours) || 24, 1), 24 * 7);
      const points = Math.min(Math.max(Math.round(Number(args.points) || 12), 2), 96);
      const end = Date.now();
      const start = end - hours * 3600_000;
      const result = await h.callWS<Record<string, { s: string; lu: number }[]>>({
        type: "history/history_during_period",
        start_time: new Date(start).toISOString(),
        end_time: new Date(end).toISOString(),
        entity_ids: [id],
        minimal_response: true,
        no_attributes: true,
        significant_changes_only: false,
      });
      const changes = (result[id] ?? [])
        .map((c) => ({ t: c.lu * 1000, v: Number.parseFloat(c.s) }))
        .filter((c) => Number.isFinite(c.v));
      // No recorded change in the window: the current state holds for all of it
      const current = Number.parseFloat(h.states[id]?.state ?? "");
      if (!changes.length && Number.isFinite(current)) changes.push({ t: start, v: current });
      const { times, values } = sampleHistory(changes, start, end, points);
      const fmt = (t: number) =>
        new Date(t).toLocaleTimeString(h.language || undefined, { hour: "2-digit", minute: "2-digit" });
      const sum = values.reduce((a, b) => a + b, 0);
      return {
        labels: times.map(fmt),
        values: values.map((v) => Math.round(v * 100) / 100),
        min: values.length ? Math.min(...values) : 0,
        max: values.length ? Math.max(...values) : 0,
        avg: values.length ? Math.round((sum / values.length) * 100) / 100 : 0,
      };
    },

    async ha_call_service(args) {
      const h = hass();
      const domain = str(args.domain);
      const service = str(args.service);
      if (!domain || !service) throw new Error("ha_call_service needs domain and service");
      const data = (args.data && typeof args.data === "object" ? args.data : {}) as Args;
      const target = args.entity_id != null ? { entity_id: args.entity_id } : undefined;
      await h.callService(domain, service, data, target);
      return { ok: true };
    },
  };
}

/** Entity ids a tool result depends on, so the card can refresh queries when they change. */
export function entitiesIn(result: unknown): string[] {
  if (!result || typeof result !== "object") return [];
  const r = result as { entity_id?: unknown; rows?: unknown };
  const ids: string[] = [];
  if (typeof r.entity_id === "string") ids.push(r.entity_id);
  if (Array.isArray(r.rows)) {
    for (const row of r.rows) if (row && typeof row.entity_id === "string") ids.push(row.entity_id);
  }
  return ids;
}
