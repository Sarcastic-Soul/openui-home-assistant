/**
 * The standard OpenUI components drawn by <openui-surface>: a program written for the standard
 * prompt (root Stack, tests use replays/standard.oui with all 82 components) renders with no
 * errors, and the interactive ones work. Also: data that depends on a loading Query waits.
 */
import fs from "node:fs";
import path from "node:path";
import type { ActionEvent, OpenUIError } from "@openuidev/lang-core";
import { beforeAll, describe, expect, it } from "vitest";
import "../src/card/native-card";
import { readsAny, scanProgram } from "../src/card/deps";
import { OpenUISurface } from "../src/card/surface";
import { chunk } from "../src/card/transport";
import { haLibrary } from "../src/library";
import { STANDARD_DEFS } from "../src/standard/schemas.generated";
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
  return { surface, hass, events, lastErrors: () => errors.at(-1) ?? [] };
}

async function stream(surface: OpenUISurface, text: string, onChunk?: () => void) {
  let acc = "";
  for (const piece of chunk(text, 18)) {
    acc += piece;
    surface.response = acc;
    surface.streaming = true;
    await surface.updateComplete;
    onChunk?.();
  }
  surface.streaming = false;
  await surface.updateComplete;
  await settle(surface);
}

const q = (s: OpenUISurface, sel: string) => s.renderRoot.querySelector(sel) as HTMLElement | null;
const qa = (s: OpenUISurface, sel: string) => [...s.renderRoot.querySelectorAll(sel)] as HTMLElement[];
const button = (s: OpenUISurface, label: string) =>
  qa(s, "button").find((b) => b.textContent?.trim() === label) as HTMLButtonElement;

beforeAll(() => installCardHelpers());

describe("standard library programs", () => {
  it("the standard showcase (all 82 components, root Stack) streams in with no errors", async () => {
    const { surface, lastErrors } = mount();
    await stream(surface, replay("standard"));
    expect(lastErrors()).toEqual([]);
    expect(surface.tree?.root?.typeName).toBe("Stack");
    expect(surface.renderRoot.textContent).not.toContain("could not render");
    for (const sel of [".std-card", ".card-header", ".tabs", ".accordion", ".steps", ".carousel", ".card-block", ".code-block", "table", ".entity-list", ".list-block", ".tag-block", "dialog.modal", "form", ".chips", ".option-cards", ".slider.range", ".check-group.switch", ".check-group.radio", ".date-range", "textarea", "select", ".gallery"]) {
      expect(q(surface, sel), sel).not.toBeNull();
    }
    surface.remove();
  });

  it("never points an image at a half-written src while streaming", async () => {
    const { surface } = mount();
    const seen = new Set<string>();
    const collect = () => {
      // Shadow roots of nested elements are not involved: every image is in the surface's own root
      for (const img of qa(surface, "img")) seen.add(img.getAttribute("src") ?? "");
      for (const el of qa(surface, "[style*='background-image']")) seen.add(el.style.backgroundImage);
    };
    await stream(surface, replay("standard"), collect);
    collect();
    const partial = [...seen].filter((src) => src && !src.includes("favicon-192x192.png"));
    expect(partial).toEqual([]);
    expect(seen.size).toBeGreaterThan(0);
    surface.remove();
  });

  it("every standard component name resolves to a renderer in the card's library", () => {
    for (const d of STANDARD_DEFS) expect(haLibrary.components[d.name]?.component, d.name).toBeTypeOf("function");
  });

  it("tabs switch views and draw every chart kind", async () => {
    const { surface } = mount();
    await stream(surface, replay("standard"));
    expect(q(surface, ".tab.selected")?.textContent?.trim()).toBe("Line");
    expect(qa(surface, ".tab-panel path.line")).toHaveLength(2);
    const kinds: Record<string, string> = { Area: ".chart path.area", Bars: ".chart rect.bar", Share: ".chart path.slice", More: ".chart polygon.radar" };
    for (const [tab, sel] of Object.entries(kinds)) {
      button(surface, tab).click();
      await settle(surface);
      expect(q(surface, ".tab.selected")?.textContent?.trim()).toBe(tab);
      expect(q(surface, `.tab-panel ${sel}`), tab).not.toBeNull();
    }
    expect(q(surface, ".tab-panel .stacked-bar")).toBeNull();
    button(surface, "Share").click();
    await settle(surface);
    expect(qa(surface, ".tab-panel path.slice")).toHaveLength(4);
    expect(q(surface, ".tab-panel .stacked-bar")).not.toBeNull();
    surface.remove();
  });

  it("form controls keep their values in form state; a primary button validates first", async () => {
    const { surface } = mount();
    await stream(surface, replay("standard"));
    const view = surface.view!;
    // Defaults: checkbox default, radio default, chips default, slider range
    expect(qa(surface, ".slider.range input")).toHaveLength(2);
    const chip = button(surface, "Detailed");
    chip.click();
    await settle(surface);
    expect(view.getFieldValue("plan", "style")).toBe("detailed");
    const cb = q(surface, '.check-group input[name="bedroom"]') as HTMLInputElement;
    cb.checked = true;
    cb.dispatchEvent(new Event("change"));
    await settle(surface);
    expect(view.getFieldValue("plan", "rooms")).toEqual({ living: true, bedroom: true });
    // Rules show their message on blur
    const goal = q(surface, 'input[name="goal"]') as HTMLInputElement;
    goal.dispatchEvent(new Event("blur"));
    await settle(surface);
    expect(q(surface, ".error-text")?.textContent).toBeTruthy();
    // A button with only @Set steps does not need the form checked (react-ui's rule); the
    // bound Callout shows as a toast
    expect(q(surface, ".callout.success")).toBeNull();
    button(surface, "Save plan").click();
    await settle(surface);
    expect(view.store.get("$showSaved")).toBe(true);
    expect(q(surface, ".callout.success")?.textContent).toContain("Your plan is saved.");
    surface.remove();
  });

  it("a Modal opens from its bound $variable and closes with its button", async () => {
    const { surface } = mount();
    await stream(surface, replay("standard"));
    const dialog = q(surface, "dialog.modal") as HTMLDialogElement;
    expect(q(surface, ".modal-body")?.textContent?.trim()).toBe("");
    button(surface, "Open summary").click();
    await settle(surface);
    expect(surface.view!.store.get("$showModal")).toBe(true);
    expect(dialog.querySelector(".modal-body")?.textContent).toContain("142 kWh");
    button(surface, "Close").click();
    await settle(surface);
    expect(surface.view!.store.get("$showModal")).toBe(false);
    surface.remove();
  });

  it("an EditableTable counts changes and saves them as a field", async () => {
    const { surface, events } = mount();
    await stream(surface, replay("standard"));
    const input = q(surface, '.editable input[type="number"]') as HTMLInputElement;
    input.value = "35";
    input.dispatchEvent(new Event("change"));
    await settle(surface);
    expect(q(surface, ".changes-bar span")?.textContent).toBe("1 change");
    button(surface, "Save changes").click();
    await settle(surface);
    expect(surface.view!.getFieldValue(undefined, "budgets")).toEqual([
      { id: "r1", room: "Living room", kwh: 35, mode: "eco" },
      { id: "r2", room: "Bedroom", kwh: 15, mode: "comfort" },
    ]);
    expect(events.at(-1)?.humanFriendlyMessage).toBe("Save Changes");
    surface.remove();
  });

  it("a card block item click sends the item along", async () => {
    const { surface, events } = mount();
    await stream(surface, replay("standard"));
    (q(surface, ".card-item.OverviewCardItem") as HTMLElement).click();
    await settle(surface);
    expect(events.at(-1)).toMatchObject({ type: "continue_conversation", params: { itemIndex: 0, itemId: "use", itemTitle: "Used this week" } });
    surface.remove();
  });
});

describe("data from a loading Query", () => {
  it("never shows a Query's default as real data while it streams or loads", async () => {
    const { surface } = mount();
    const seen: string[] = [];
    await stream(surface, replay("movie-night"), () => {
      const t = q(surface, "p.text-content")?.textContent;
      if (t) seen.push(t);
    });
    expect(seen.filter((t) => t.includes("0 of 0"))).toEqual([]);
    expect(q(surface, "p.text-content")?.textContent).toContain("2 of 2 living room lights are on");
    expect(q(surface, ".data-pending")).toBeNull();
    surface.remove();
  });

  it("shows a placeholder until the Query has a result", async () => {
    const { surface } = mount();
    surface.response = 'root = Panel("x", [s])\ns = TextContent(@Count(q.rows) + " on")\n';
    surface.streaming = true;
    await surface.updateComplete;
    expect(q(surface, '.data-pending[data-type="TextContent"]')).not.toBeNull();
    surface.response += 'q = Query("ha_states", {domain: "light", state: "on"}, {rows: []})\n';
    surface.streaming = false;
    await surface.updateComplete;
    await settle(surface);
    expect(q(surface, ".data-pending")).toBeNull();
    expect(q(surface, "p.text-content")?.textContent).toBe("2 on");
    surface.remove();
  });

  it("finds what a statement reads, through values but not through child elements", () => {
    const deps = scanProgram(
      [
        'root = Panel("x", [summary, grid])',
        'summary = TextContent("Lights: " + n + (x > 0 ? " yes" : " no"), "small")',
        "n = @Count(living.rows)",
        'living = Query("ha_states", {area: "living_room", domain: "light"}, {rows: []})',
        'grid = Grid(@Each(on.rows, "l", Tile(l.entity_id)), 2)',
      ].join("\n"),
      (name) => name in haLibrary.components,
    );
    expect(readsAny(deps, "summary", new Set(["living", "on"]))).toEqual(["living"]);
    expect(readsAny(deps, "grid", new Set(["living", "on"]))).toEqual(["on"]);
    expect(readsAny(deps, "root", new Set(["living", "on"]))).toEqual([]);
    expect(deps.reads.get("summary")).toEqual(new Set(["n", "x"]));
  });
});
