import { describe, expect, it } from "vitest";
import { createHaTools, entitiesIn, sampleHistory } from "../src/tools/ha-tools";
import { defaultFeatures, featureConfig, missingEntities, nativeConfigs, tileConfig } from "../src/render/native-configs";
import { fakeHass } from "./helpers/fake-hass";

describe("ha tools", () => {
  const hass = fakeHass();
  const tools = createHaTools(() => hass);

  it("ha_states filters by domain, area (id or name), state and search", async () => {
    const lights = (await tools.ha_states({ domain: "light" })) as { rows: any[] };
    expect(lights.rows).toHaveLength(4);
    const living = (await tools.ha_states({ domain: "light", area: "living_room" })) as { rows: any[] };
    expect(living.rows.map((r) => r.entity_id).sort()).toEqual(["light.ceiling_lights", "light.living_room_rgbww_lights"]);
    const byName = (await tools.ha_states({ area: "Living Room", domain: "light" })) as { rows: any[] };
    expect(byName.rows).toHaveLength(2);
    // The area comes from the device when the entity has none of its own
    expect(living.rows.find((r) => r.entity_id === "light.living_room_rgbww_lights").area).toBe("Living Room");
    const on = (await tools.ha_states({ domain: "light", state: "on" })) as { rows: any[] };
    expect(on.rows).toHaveLength(2);
    const search = (await tools.ha_states({ search: "kitchen" })) as { rows: any[] };
    expect(search.rows.map((r) => r.entity_id).sort()).toEqual(["light.kitchen_lights", "lock.kitchen_door", "media_player.kitchen"]);
  });

  it("ha_state returns a numeric value and attributes; unknown ids fail", async () => {
    const t = (await tools.ha_state({ entity_id: "sensor.outside_temperature" })) as any;
    expect(t.value).toBe(15.6);
    expect(t.unit).toBe("°C");
    await expect(tools.ha_state({ entity_id: "light.nope" })).rejects.toThrow(/Unknown entity/);
  });

  it("ha_history samples evenly spaced points", async () => {
    const h = (await tools.ha_history({ entity_id: "sensor.outside_temperature", hours: 24, points: 3 })) as any;
    expect(h.values).toEqual([10, 12, 16]);
    expect(h.labels).toHaveLength(3);
    expect(h.min).toBe(10);
    expect(h.max).toBe(16);
    expect(h.avg).toBe(12.67);
  });

  it("ha_call_service passes data and the entity target", async () => {
    await tools.ha_call_service({ domain: "light", service: "turn_on", entity_id: ["light.a", "light.b"], data: { brightness_pct: 30 } });
    expect(hass.calls.at(-1)).toEqual({
      domain: "light",
      service: "turn_on",
      data: { brightness_pct: 30 },
      target: { entity_id: ["light.a", "light.b"] },
    });
    await expect(tools.ha_call_service({ domain: "light" })).rejects.toThrow();
  });

  it("sampleHistory holds the last value and starts from the first one", () => {
    expect(sampleHistory([{ t: 50, v: 2 }, { t: 10, v: 1 }], 0, 100, 4).values).toEqual([1, 2, 2, 2]);
    expect(sampleHistory([], 0, 100, 2).values).toEqual([0, 0]);
  });

  it("entitiesIn finds the ids a result depends on", () => {
    expect(entitiesIn({ rows: [{ entity_id: "a.b" }, { entity_id: "c.d" }] })).toEqual(["a.b", "c.d"]);
    expect(entitiesIn({ entity_id: "x.y" })).toEqual(["x.y"]);
    expect(entitiesIn(null)).toEqual([]);
  });
});

describe("native card configs", () => {
  const hass = fakeHass();
  it("picks tile features per domain and fills feature options", () => {
    expect(defaultFeatures("light.kitchen_lights", hass)).toEqual(["light-brightness"]);
    expect(defaultFeatures("media_player.kitchen", hass)).toEqual(["media-player-volume-slider"]);
    expect(defaultFeatures("lock.front_door", hass)).toEqual(["lock-commands"]);
    expect(defaultFeatures("sensor.outside_temperature", hass)).toEqual(["trend-graph"]);
    expect(defaultFeatures("weather.home", hass)).toEqual([]);
    expect(featureConfig("climate-hvac-modes", "climate.hvac", hass)).toEqual({
      type: "climate-hvac-modes",
      hvac_modes: ["off", "heat", "cool"],
      style: "icons",
    });
  });

  it("builds tile configs; [] means no features", () => {
    expect(tileConfig({ entity: "light.kitchen_lights", features: [] }, hass)).toEqual({
      type: "tile",
      entity: "light.kitchen_lights",
      features_position: "bottom",
      vertical: false,
    });
    expect(tileConfig({ entity: "climate.hvac", name: "AC", icon: "mdi:snowflake" }, hass)).toMatchObject({
      name: "AC",
      icon: "mdi:snowflake",
      features: [{ type: "target-temperature" }],
    });
  });

  it("maps the other entity components to HA card types", () => {
    expect(nativeConfigs.history({ entities: ["sensor.a"], hours: 6 })).toEqual({
      type: "history-graph",
      entities: ["sensor.a"],
      hours_to_show: 6,
    });
    expect(nativeConfigs.media({ entity: "media_player.x" }).type).toBe("media-control");
    expect(nativeConfigs.thermostat({ entity: "climate.x", name: "Den" })).toEqual({ type: "thermostat", entity: "climate.x", name: "Den" });
    expect(nativeConfigs.button({ entity: "scene.x" })).toMatchObject({ type: "button", tap_action: { action: "toggle" } });
    expect(nativeConfigs.heading({ text: "Lights", icon: "mdi:lamp" })).toEqual({
      type: "heading",
      heading: "Lights",
      heading_style: "title",
      icon: "mdi:lamp",
    });
    expect(missingEntities(["light.kitchen_lights", "light.nope", 3], hass)).toEqual(["light.nope"]);
  });
});
