/** Read and set the demo home's state through Home Assistant's REST API. */
import { readCredentials, rest } from "../scripts/ha-client";

const token = () => readCredentials().token;

export async function state(entityId: string) {
  return rest<{ state: string; attributes: Record<string, any> }>("GET", `/api/states/${entityId}`, undefined, token());
}

export async function call(domain: string, service: string, data: Record<string, unknown>) {
  await rest("POST", `/api/services/${domain}/${service}`, data, token());
}

/** The same starting point for every test. */
export async function resetHome() {
  await call("light", "turn_on", {
    entity_id: ["light.living_room_rgbww_lights", "light.ceiling_lights"],
    brightness_pct: 70,
  });
  await call("light", "turn_off", {
    entity_id: ["light.kitchen_lights", "light.bed_light", "light.office_rgbw_lights", "light.entrance_color_white_lights"],
  });
  await call("cover", "open_cover", { entity_id: "cover.living_room_window" });
  await call("lock", "lock", { entity_id: "lock.front_door" });
}

export async function waitFor<T>(read: () => Promise<T>, ok: (v: T) => boolean, timeout = 15_000): Promise<T> {
  const end = Date.now() + timeout;
  let last = await read();
  while (!ok(last)) {
    if (Date.now() > end) throw new Error(`Timed out; last value ${JSON.stringify(last)}`);
    await new Promise((r) => setTimeout(r, 300));
    last = await read();
  }
  return last;
}
