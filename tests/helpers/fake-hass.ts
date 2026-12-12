/** A small stand-in for Home Assistant's frontend `hass` object and card helpers. */
import type { Hass, HassEntity } from "../../src/ha/types";

export interface ServiceCall {
  domain: string;
  service: string;
  data?: Record<string, unknown>;
  target?: Record<string, unknown>;
}

const entity = (entity_id: string, state: string, attributes: Record<string, any> = {}): HassEntity => ({
  entity_id,
  state,
  attributes: { friendly_name: entity_id.split(".")[1].replace(/_/g, " "), ...attributes },
  last_changed: "2026-12-12T10:00:00Z",
  last_updated: "2026-12-12T10:00:00Z",
});

export function fakeHass(): Hass & { calls: ServiceCall[]; ws: Record<string, unknown>[] } {
  const calls: ServiceCall[] = [];
  const ws: Record<string, unknown>[] = [];
  const states: Record<string, HassEntity> = {};
  for (const e of [
    entity("light.living_room_rgbww_lights", "on", { brightness: 180, friendly_name: "Living Room RGBWW Lights" }),
    entity("light.ceiling_lights", "on", { brightness: 180, friendly_name: "Ceiling Lights" }),
    entity("light.kitchen_lights", "off", { friendly_name: "Kitchen Lights" }),
    entity("light.bed_light", "off", { friendly_name: "Bed Light" }),
    entity("media_player.living_room", "playing", { friendly_name: "Living Room" }),
    entity("media_player.kitchen", "playing", { friendly_name: "Kitchen" }),
    entity("climate.hvac", "cool", { hvac_modes: ["off", "heat", "cool"], friendly_name: "Hvac" }),
    entity("climate.ecobee", "heat_cool", { friendly_name: "Ecobee" }),
    entity("climate.heatpump", "heat", { friendly_name: "HeatPump" }),
    entity("cover.living_room_window", "open", { friendly_name: "Living Room Window" }),
    entity("fan.living_room_fan", "off", { percentage_step: 33, friendly_name: "Living Room Fan" }),
    entity("lock.front_door", "locked"),
    entity("lock.kitchen_door", "unlocked"),
    entity("sensor.outside_temperature", "15.6", { unit_of_measurement: "°C" }),
    entity("sensor.outside_humidity", "54", { unit_of_measurement: "%" }),
    entity("sensor.garden_temperature", "14.2", { unit_of_measurement: "°C", friendly_name: "Garden temperature" }),
  ])
    states[e.entity_id] = e;
  const hass = {
    states,
    calls,
    ws,
    language: "en",
    areas: {
      living_room: { area_id: "living_room", name: "Living Room" },
      kitchen: { area_id: "kitchen", name: "Kitchen" },
      bedroom: { area_id: "bedroom", name: "Bedroom" },
    },
    devices: { d1: { area_id: "living_room" } },
    entities: {
      "light.living_room_rgbww_lights": { entity_id: "light.living_room_rgbww_lights", device_id: "d1" },
      "light.ceiling_lights": { entity_id: "light.ceiling_lights", area_id: "living_room" },
      "light.kitchen_lights": { entity_id: "light.kitchen_lights", area_id: "kitchen" },
      "light.bed_light": { entity_id: "light.bed_light", area_id: "bedroom" },
      "climate.hvac": { entity_id: "climate.hvac", area_id: "living_room" },
      "climate.ecobee": { entity_id: "climate.ecobee", area_id: "bedroom" },
    },
    connection: {
      async subscribeMessage() {
        return async () => {};
      },
    },
    async callService(domain: string, service: string, data?: Record<string, unknown>, target?: Record<string, unknown>) {
      calls.push({ domain, service, data, target });
      return {};
    },
    async callWS<T>(message: Record<string, unknown>): Promise<T> {
      ws.push(message);
      if (message.type === "history/history_during_period") {
        const now = Date.now() / 1000;
        return {
          "sensor.outside_temperature": [
            { s: "10", lu: now - 20 * 3600 },
            { s: "12", lu: now - 12 * 3600 },
            { s: "16", lu: now - 2 * 3600 },
          ],
          "sensor.garden_temperature": [
            { s: "12.1", lu: now - 3500 },
            { s: "14.8", lu: now - 2400 },
            { s: "16.2", lu: now - 1500 },
            { s: "13.4", lu: now - 600 },
          ],
        } as T;
      }
      return {} as T;
    },
  };
  return hass as unknown as Hass & { calls: ServiceCall[]; ws: Record<string, unknown>[] };
}

/** Card helpers that make plain elements recording their config (no Home Assistant needed). */
export function installCardHelpers() {
  const make = (config: Record<string, unknown>) => {
    const el = document.createElement("div") as HTMLElement & { hass?: unknown; config?: unknown };
    el.className = "fake-ha-card";
    el.dataset.type = String(config.type);
    el.config = config;
    el.textContent = String(config.entity ?? config.heading ?? config.type);
    return el;
  };
  window.loadCardHelpers = async () => ({ createCardElement: make, createBadgeElement: make }) as never;
}
