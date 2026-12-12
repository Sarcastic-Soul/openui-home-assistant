/**
 * The Home Assistant library drawn by <openui-surface>: the saved replays stream in chunk by
 * chunk, native cards get the right configs, queries read hass, mutations call services, forms
 * validate. Home Assistant itself is faked (tests/helpers/fake-hass.ts); e2e/ covers the real one.
 */
import fs from "node:fs";
import path from "node:path";
import type { ActionEvent, OpenUIError } from "@openuidev/lang-core";
import { beforeAll, describe, expect, it } from "vitest";
import "../src/card/native-card";
import type { OpenUIHaCard } from "../src/card/native-card";
import { OpenUISurface } from "../src/card/surface";
import { chunk } from "../src/card/transport";
import { haLibrary } from "../src/library";
import { createHaTools } from "../src/tools/ha-tools";
import { fakeHass, installCardHelpers } from "./helpers/fake-hass";

const REPLAYS = path.resolve(__dirname, "../custom_components/openui/replays");
const replay = (name: string) => fs.readFileSync(path.join(REPLAYS, `${name}.oui`), "utf8");

const tick = () => new Promise((r) => setTimeout(r, 0));

async function settle(surface: OpenUISurface) {
  for (let i = 0; i < 8; i++) {
    await tick();
    await surface.updateComplete;
  }
}

function mount() {
  const hass = fakeHass();
  const surface = document.createElement("openui-surface") as OpenUISurface;
  const errors: OpenUIError[][] = [];
  const events: ActionEvent[] = [];
  surface.library = haLibrary;
  surface.hass = hass;
  surface.tools = createHaTools(() => hass);
  surface.onErrors = (e) => errors.push(e);
  surface.onAction = (e) => events.push(e);
  document.body.appendChild(surface);
  return { surface, hass, errors, events, lastErrors: () => errors.at(-1) ?? [] };
}

async function stream(surface: OpenUISurface, text: string, onChunk?: (n: number) => void) {
  let acc = "";
  const pieces = chunk(text, 18);
  for (let i = 0; i < pieces.length; i++) {
    acc += pieces[i];
    surface.response = acc;
    surface.streaming = true;
    await surface.updateComplete;
    onChunk?.(i);
  }
  surface.streaming = false;
  await surface.updateComplete;
  await settle(surface);
}

const q = (s: OpenUISurface, sel: string) => s.renderRoot.querySelector(sel) as HTMLElement | null;
const qa = (s: OpenUISurface, sel: string) => [...s.renderRoot.querySelectorAll(sel)] as HTMLElement[];
const nativeCards = (s: OpenUISurface) => qa(s, "openui-ha-card") as unknown as OpenUIHaCard[];

beforeAll(() => installCardHelpers());

describe("replays", () => {
  for (const name of ["movie-night", "climate", "bedtime", "showcase", "model-movie-night"]) {
    it(`${name} streams with a valid render after every chunk and no errors at the end`, async () => {
      const { surface, lastErrors } = mount();
      let rendered = 0;
      await stream(surface, replay(name), () => {
        if (surface.tree?.root) rendered++;
      });
      expect(rendered).toBeGreaterThan(5);
      expect(lastErrors()).toEqual([]);
      expect(q(surface, ".panel")).not.toBeNull();
      surface.remove();
    });
  }
});

describe("movie night", () => {
  it("builds native cards with the right configs", async () => {
    const { surface } = mount();
    await stream(surface, replay("movie-night"));
    const configs = nativeCards(surface).map((c) => c.config as Record<string, any>);
    const tiles = configs.filter((c) => c.type === "tile");
    expect(tiles.map((t) => t.entity)).toEqual([
      "light.living_room_rgbww_lights",
      "light.ceiling_lights",
      "climate.hvac",
      "cover.living_room_window",
      "fan.living_room_fan",
    ]);
    expect(tiles[0].features).toEqual([{ type: "light-brightness" }]);
    expect(tiles[0].name).toBe("Ambient");
    // Default features per domain
    expect(tiles[2].features).toEqual([{ type: "target-temperature" }]);
    expect(tiles[3].features).toEqual([{ type: "cover-open-close" }]);
    expect(tiles[4].features).toEqual([{ type: "fan-speed" }]);
    expect(configs.some((c) => c.type === "media-control" && c.entity === "media_player.living_room")).toBe(true);
    expect(configs.filter((c) => c.type === "heading").map((c) => c.heading)).toEqual([
      "One tap",
      "Lights",
      "Screen",
      "Comfort",
    ]);
    // The helpers created real elements and passed hass on
    await settle(surface);
    expect(nativeCards(surface).every((c) => c.card)).toBe(true);
    surface.remove();
  });

  it("reads hass through Query once the stream ends", async () => {
    const { surface, hass } = mount();
    let duringStream = 0;
    await stream(surface, replay("movie-night"), () => (duringStream += hass.ws.length));
    expect(duringStream).toBe(0);
    expect(q(surface, "p.text-content")?.textContent).toContain("2 of 2 living room lights are on");
    surface.remove();
  });

  it("slider -> $dim -> mutation calls the service with the bound value", async () => {
    const { surface, hass, events } = mount();
    await stream(surface, replay("movie-night"));
    const range = q(surface, 'input[type="range"]') as HTMLInputElement;
    range.value = "40";
    range.dispatchEvent(new Event("input"));
    await settle(surface);
    expect(surface.view!.store.get("$dim")).toEqual([40]);
    expect(q(surface, ".slider output")?.textContent).toContain("40");
    const start = qa(surface, "button.btn").find((b) => b.textContent?.includes("Start movie"))!;
    start.click();
    await settle(surface);
    expect(hass.calls).toEqual([
      { domain: "light", service: "turn_on", data: { brightness_pct: 40 }, target: { entity_id: "light.living_room_rgbww_lights" } },
      { domain: "light", service: "turn_off", data: {}, target: { entity_id: "light.ceiling_lights" } },
      { domain: "cover", service: "close_cover", data: {}, target: { entity_id: "cover.living_room_window" } },
      { domain: "media_player", service: "media_play", data: {}, target: { entity_id: "media_player.living_room" } },
    ]);
    expect(events.map((e) => e.type)).toEqual(["Notify"]);
    expect(events[0].params).toEqual({ message: "Movie mode on. Enjoy!" });
    surface.remove();
  });

  it("shows a placeholder for a tile whose entity id is still streaming", async () => {
    const { surface } = mount();
    surface.response = 'root = Panel("x", [t])\nt = Tile("light.living_ro';
    surface.streaming = true;
    await surface.updateComplete;
    await settle(surface);
    const [tile] = nativeCards(surface);
    expect(tile.pending).toBe(true);
    surface.response += 'om_rgbww_lights")\n';
    await surface.updateComplete;
    await settle(surface);
    expect(nativeCards(surface)[0].pending).toBe(false);
    // A finished tile shows at once, even while later statements are still arriving
    surface.response = surface.response.replace("[t]", "[t, u]") + 'u = Tile("light.kitchen_lights", "Kit';
    await surface.updateComplete;
    await settle(surface);
    expect(nativeCards(surface).map((c) => c.pending)).toEqual([false, true]);
    surface.remove();
  });
});

describe("climate", () => {
  it("fills stats, chart and table from queries", async () => {
    const { surface, hass } = mount();
    await stream(surface, replay("climate"));
    expect(hass.ws.some((m) => m.type === "history/history_during_period")).toBe(true);
    const stats = qa(surface, ".stat").map((s) => s.textContent?.replace(/\s+/g, " ").trim());
    expect(stats[0]).toContain("Outside now");
    expect(stats[0]).toContain("15.6");
    expect(stats[2]).toContain("Zones heating");
    expect(stats[2]).toContain("1");
    expect(q(surface, ".chart path.line")).not.toBeNull();
    // Readable y axis: round tick values with the unit as the axis title
    const ticks = qa(surface, ".chart text.tick").map((t) => t.textContent?.trim());
    expect(ticks.length).toBeGreaterThan(3);
    expect(q(surface, ".chart .axis-title")?.textContent).toBe("°C");
    const rows = qa(surface, "tbody tr");
    expect(rows).toHaveLength(3);
    expect(rows.map((r) => r.querySelector(".tag")?.textContent?.trim())).toContain("Heat cool");
    const thermostats = nativeCards(surface).filter((c) => (c.config as any).type === "thermostat");
    expect(thermostats.map((c) => (c.config as any).entity)).toEqual(["climate.hvac", "climate.ecobee"]);
    surface.remove();
  });
});

describe("bedtime", () => {
  it("lists lights that are on with @Each and turns them all off", async () => {
    const { surface, hass } = mount();
    await stream(surface, replay("bedtime"));
    expect(q(surface, ".callout")?.textContent).toContain("2 lights are still on");
    const tiles = nativeCards(surface)
      .map((c) => c.config as any)
      .filter((c) => c.type === "tile" && c.entity.startsWith("light."));
    expect(tiles.map((t) => t.entity).sort()).toEqual(["light.ceiling_lights", "light.living_room_rgbww_lights"]);
    qa(surface, "button.btn")
      .find((b) => b.textContent?.includes("Turn all off"))!
      .click();
    await settle(surface);
    expect(hass.calls[0]).toMatchObject({ domain: "light", service: "turn_off" });
    expect((hass.calls[0].target!.entity_id as string[]).sort()).toEqual([
      "light.ceiling_lights",
      "light.living_room_rgbww_lights",
    ]);
    surface.remove();
  });

  it("validates the form before sending it to the assistant", async () => {
    const { surface, events } = mount();
    await stream(surface, replay("bedtime"));
    const save = () => qa(surface, "button.btn").find((b) => b.textContent?.includes("Save wake-up"))!;
    save().click();
    await settle(surface);
    expect(events).toHaveLength(0);
    expect(q(surface, ".error-text")?.textContent).toBeTruthy();
    const input = q(surface, 'input[name="time"]') as HTMLInputElement;
    input.value = "25:00";
    input.dispatchEvent(new Event("input"));
    save().click();
    await settle(surface);
    expect(events).toHaveLength(0);
    input.value = "06:45";
    input.dispatchEvent(new Event("input"));
    const toggle = q(surface, 'input[name="warm"]') as HTMLInputElement;
    toggle.checked = true;
    toggle.dispatchEvent(new Event("change"));
    await settle(surface);
    expect(q(surface, ".error-text")).toBeNull();
    save().click();
    await settle(surface);
    expect(events).toHaveLength(1);
    expect(events[0]).toMatchObject({
      type: "continue_conversation",
      humanFriendlyMessage: "Set up my wake-up routine",
      formName: "wake",
      formState: {
        wake: { time: { value: "06:45", componentType: "input" }, warm: { value: true, componentType: "switch" } },
      },
    });
    surface.remove();
  });
});

describe("edits and errors", () => {
  it("merges a patch into the panel by statement name (edit mode)", async () => {
    const { mergeStatements } = await import("@openuidev/lang-core");
    const { surface } = mount();
    await stream(surface, replay("movie-night"));
    surface.response = mergeStatements(replay("movie-night"), replay("movie-night-kitchen"));
    await surface.updateComplete;
    await settle(surface);
    const headings = nativeCards(surface)
      .map((c) => c.config as any)
      .filter((c) => c.type === "heading")
      .map((c) => c.heading);
    expect(headings).toContain("Snack run");
    expect(q(surface, ".panel-head p")?.textContent).toBe("Living Room + kitchen");
    surface.remove();
  });

  it("drops a bad component, renders the rest, and reports it", async () => {
    const { surface, lastErrors } = mount();
    await stream(
      surface,
      'root = Panel("x", [a, b, c])\na = TextContent("kept")\nb = Donut([1, 2])\nc = Tile("light.kitchen_lights", null, ["not-a-feature"])\n',
    );
    expect(q(surface, "p.text-content")?.textContent).toBe("kept");
    expect(lastErrors().map((e) => e.code).sort()).toEqual(["type-mismatch", "unknown-component"]);
    // The tile renders with the bad feature left out
    const tile = nativeCards(surface)[0].config as any;
    expect(tile.entity).toBe("light.kitchen_lights");
    surface.remove();
  });

  it("contains a renderer that throws (render-error) and keeps the last good render", async () => {
    const lib = haLibrary.extend!({
      components: {
        override: [
          {
            ...haLibrary.components.Tag,
            component: (ctx: any) => {
              if (ctx.props.text === "boom") throw new Error("boom");
              return `tag:${ctx.props.text}`;
            },
          } as any,
        ],
      },
    });
    const { surface, lastErrors } = mount();
    surface.library = lib as any;
    await stream(surface, 'root = Panel("x", [c, t])\nc = Tag($t)\n$t = "fine"\nt = TextContent("after")\n');
    expect(surface.renderRoot.textContent).toContain("tag:fine");
    surface.view!.store.set("$t", "boom");
    await settle(surface);
    expect(surface.renderRoot.textContent).toContain("tag:fine");
    expect(surface.renderRoot.textContent).toContain("after");
    expect(lastErrors().map((e) => e.code)).toEqual(["render-error"]);
    surface.remove();
  });
});
