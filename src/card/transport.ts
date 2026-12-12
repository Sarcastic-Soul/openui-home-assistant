/**
 * Where an answer's text comes from:
 * - the OpenUI integration, over Home Assistant's websocket (live model call or a saved replay);
 * - a local replay of a program in the card config (no integration needed).
 * Both deliver text a chunk at a time, like a model stream.
 */
import type { Hass } from "../ha/types";

export interface StreamHandlers {
  onDelta(text: string): void;
  onDone(): void;
  onError(message: string): void;
}

export interface GenerateRequest {
  prompt?: string;
  /** The current program: the model answers with a patch (edit mode). */
  program?: string | null;
  /** Stream this saved replay instead of calling the model. */
  replay?: string | null;
  speed?: number;
}

type GenerateEvent =
  | { type: "delta"; text: string }
  | { type: "done" }
  | { type: "error"; message: string; error_type?: string; code?: number };

/** Ask the integration. Returns a cancel function (unsubscribing also cancels the model call). */
export function streamFromIntegration(hass: Hass, request: GenerateRequest, handlers: StreamHandlers): () => void {
  let unsub: (() => Promise<void>) | null = null;
  let finished = false;
  const finish = () => {
    finished = true;
    unsub?.().catch(() => {});
    unsub = null;
  };
  const message: Record<string, unknown> = { type: "openui/generate", prompt: request.prompt ?? "" };
  if (request.program) message.program = request.program;
  if (request.replay) message.replay = request.replay;
  if (request.speed) message.speed = request.speed;
  hass.connection
    .subscribeMessage<GenerateEvent>((event) => {
      if (finished) return;
      if (event.type === "delta") handlers.onDelta(event.text);
      else if (event.type === "done") {
        finish();
        handlers.onDone();
      } else if (event.type === "error") {
        finish();
        handlers.onError(event.message);
      }
    }, message)
    .then((u) => {
      if (finished) u().catch(() => {});
      else unsub = u;
    })
    .catch((err: { message?: string; code?: string }) => {
      finished = true;
      const msg =
        err?.code === "unknown_command"
          ? "The OpenUI integration is not set up. Add it in Settings > Devices & services, or use a program from the card config."
          : (err?.message ?? String(err));
      handlers.onError(msg);
    });
  return () => {
    if (!finished) finish();
  };
}

/** Split text into stream-sized pieces (same sizes as the integration's replay). */
export function chunk(text: string, size = 18): string[] {
  const out: string[] = [];
  for (let i = 0; i < text.length; i += size) out.push(text.slice(i, i + size));
  return out;
}

/** Stream a program held in the browser, with small delays. Returns a cancel function. */
export function streamLocal(text: string, handlers: StreamHandlers, speed = 1, size = 18): () => void {
  const pieces = chunk(text, size);
  let i = 0;
  let timer: ReturnType<typeof setTimeout> | null = null;
  const delay = 35 / Math.max(speed, 0.05);
  const tick = () => {
    if (i >= pieces.length) {
      timer = null;
      handlers.onDone();
      return;
    }
    handlers.onDelta(pieces[i++]);
    timer = setTimeout(tick, delay);
  };
  timer = setTimeout(tick, 0);
  return () => {
    if (timer) clearTimeout(timer);
    timer = null;
  };
}

/** The text up to its last newline: the statements a patch has completed so far. */
export function completedPart(text: string): string {
  const i = text.lastIndexOf("\n");
  return i < 0 ? "" : text.slice(0, i + 1);
}
