/**
 * Onboard the local test Home Assistant without a browser: make a throwaway test user, a
 * long-lived token, the OpenUI config entry (no key: replays only), and put the demo devices in
 * rooms. Safe to run again. Writes .ha-test/credentials.json (gitignored; local instance only).
 */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { CREDENTIALS, HA_URL, connectWs, rest, type Credentials } from "./ha-client";

const clientId = `${HA_URL}/`;

async function tokenWorks(token: string) {
  try {
    await rest("GET", "/api/", undefined, token);
    return true;
  } catch {
    return false;
  }
}

async function onboard(): Promise<Credentials> {
  if (fs.existsSync(CREDENTIALS)) {
    const saved = JSON.parse(fs.readFileSync(CREDENTIALS, "utf8")) as Credentials;
    if (await tokenWorks(saved.token)) return saved;
  }
  const steps = await rest<{ step: string; done: boolean }[]>("GET", "/api/onboarding");
  if (steps.find((s) => s.step === "user")?.done) {
    throw new Error(
      "This Home Assistant is already onboarded but .ha-test/credentials.json is missing or stale. " +
        "Run `npm run ha:down`, delete .ha-config/, and start again.",
    );
  }
  const username = "openui";
  const password = crypto.randomBytes(12).toString("hex");
  const { auth_code } = await rest<{ auth_code: string }>("POST", "/api/onboarding/users", {
    client_id: clientId,
    name: "OpenUI Test",
    username,
    password,
    language: "en",
  });
  const form = new URLSearchParams({ grant_type: "authorization_code", code: auth_code, client_id: clientId });
  const tokens = (await (
    await fetch(`${HA_URL}/auth/token`, { method: "POST", body: form })
  ).json()) as { access_token: string };
  const access = tokens.access_token;
  await rest("POST", "/api/onboarding/core_config", {}, access);
  await rest("POST", "/api/onboarding/analytics", {}, access);
  await rest("POST", "/api/onboarding/integration", { client_id: clientId, redirect_uri: `${HA_URL}/?auth_callback=1` }, access);
  const ws = await connectWs(access);
  const token = await ws.send<string>({
    type: "auth/long_lived_access_token",
    client_name: "openui-tests",
    lifespan: 3650,
  });
  ws.close();
  const creds: Credentials = { url: HA_URL, clientId, username, password, token };
  fs.mkdirSync(path.dirname(CREDENTIALS), { recursive: true });
  fs.writeFileSync(CREDENTIALS, JSON.stringify(creds, null, 2), { mode: 0o600 });
  return creds;
}

/**
 * Demo devices placed in rooms, so "the living room" means something. Only entities with a
 * registry entry can have a room; the demo's media players and front door lock have none.
 */
const ROOMS: Record<string, string[]> = {
  "Living Room": [
    "light.living_room_rgbww_lights",
    "light.ceiling_lights",
    "climate.hvac",
    "cover.living_room_window",
    "fan.living_room_fan",
  ],
  Kitchen: ["light.kitchen_lights", "cover.kitchen_window"],
  Bedroom: ["light.bed_light", "climate.ecobee", "fan.ceiling_fan"],
  Office: ["light.office_rgbw_lights", "climate.heatpump"],
  Hallway: ["light.entrance_color_white_lights", "cover.hall_window"],
};

async function setup(creds: Credentials) {
  const ws = await connectWs(creds.token);
  // The OpenUI config entry, once
  const entries = await rest<{ domain: string }[]>("GET", "/api/config/config_entries/entry", undefined, creds.token);
  if (!entries.some((e) => e.domain === "openui")) {
    const flow = await rest<{ flow_id: string }>(
      "POST",
      "/api/config/config_entries/flow",
      { handler: "openui", show_advanced_options: false },
      creds.token,
    );
    await rest("POST", `/api/config/config_entries/flow/${flow.flow_id}`, { api_key: "" }, creds.token);
  }
  // Rooms. Right after a fresh start the demo integration may still be adding its entities, so
  // wait until every one we place exists; never leave a room half filled.
  const wanted = Object.values(ROOMS).flat();
  type Entry = { entity_id: string; device_id: string | null };
  let registry: Entry[] = [];
  for (let attempt = 0; ; attempt++) {
    registry = await ws.send<Entry[]>({ type: "config/entity_registry/list" });
    const known = new Set(registry.map((e) => e.entity_id));
    const missing = wanted.filter((id) => !known.has(id));
    if (!missing.length) break;
    if (attempt >= 90) {
      ws.close();
      throw new Error(
        `These demo entities never appeared, so they could not be put in rooms: ${missing.join(", ")}. ` +
          "Is the demo integration loaded (ha-dev/configuration.yaml has `demo:`)?",
      );
    }
    if (attempt === 0) console.log(`Waiting for the demo devices (${missing.length} not there yet)...`);
    await new Promise((r) => setTimeout(r, 2000));
  }
  const areas = await ws.send<{ area_id: string; name: string }[]>({ type: "config/area_registry/list" });
  const areaIds = new Map(areas.map((a) => [a.name.toLowerCase(), a.area_id]));
  const deviceOf = new Map(registry.map((e) => [e.entity_id, e.device_id]));
  let placed = 0;
  for (const [room, ids] of Object.entries(ROOMS)) {
    let areaId = areaIds.get(room.toLowerCase());
    if (!areaId) {
      const created = await ws.send<{ area_id: string }>({ type: "config/area_registry/create", name: room });
      areaId = created.area_id;
    }
    for (const id of ids) {
      // Demo entities take their name from their device, so the room goes on the device
      const deviceId = deviceOf.get(id);
      if (deviceId) await ws.send({ type: "config/device_registry/update", device_id: deviceId, area_id: areaId });
      else await ws.send({ type: "config/entity_registry/update", entity_id: id, area_id: areaId });
      placed++;
    }
  }
  // Check the result the way a Query for the living room sees it
  const lights = (await rest<string>(
    "POST",
    "/api/template",
    { template: "{{ area_entities('living_room') | select('match', 'light') | list | count }}" },
    creds.token,
  )) as unknown;
  if (String(lights).trim() !== "2") {
    ws.close();
    throw new Error(`The Living Room should have 2 lights after setup, but Home Assistant reports ${lights}.`);
  }
  console.log(`Put ${placed} demo devices in ${Object.keys(ROOMS).length} rooms.`);
  ws.close();
}

const creds = await onboard();
await setup(creds);
console.log(
  `Onboarded ${HA_URL}. Log in with username "${creds.username}" and the "password" field of ` +
    ".ha-test/credentials.json (the other fields are for the scripts and tests).",
);
