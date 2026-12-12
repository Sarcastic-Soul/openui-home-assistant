/**
 * A tiny Home Assistant REST + websocket client for the local test instance (scripts and e2e).
 * Credentials live in .ha-test/credentials.json (gitignored), made by scripts/ha-onboard.ts.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const HA_URL = process.env.HA_URL ?? "http://localhost:8124";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const CREDENTIALS = path.join(ROOT, ".ha-test", "credentials.json");

export interface Credentials {
  url: string;
  clientId: string;
  username: string;
  password: string;
  token: string;
}

export function readCredentials(): Credentials {
  return JSON.parse(fs.readFileSync(CREDENTIALS, "utf8")) as Credentials;
}

export async function rest<T = unknown>(
  method: string,
  url: string,
  body?: unknown,
  token?: string,
): Promise<T> {
  const res = await fetch(HA_URL + url, {
    method,
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`${method} ${url} -> ${res.status}: ${text.slice(0, 300)}`);
  return (text ? JSON.parse(text) : null) as T;
}

/** One websocket connection, authenticated, with request/response helpers. */
export async function connectWs(token: string) {
  const ws = new WebSocket(HA_URL.replace(/^http/, "ws") + "/api/websocket");
  let nextId = 1;
  const pending = new Map<number, { resolve: (v: any) => void; reject: (e: Error) => void }>();
  const listeners = new Map<number, (event: any) => void>();
  await new Promise<void>((resolve, reject) => {
    ws.onmessage = (ev) => {
      const msg = JSON.parse(String(ev.data));
      if (msg.type === "auth_required") ws.send(JSON.stringify({ type: "auth", access_token: token }));
      else if (msg.type === "auth_ok") resolve();
      else if (msg.type === "auth_invalid") reject(new Error("auth_invalid"));
      else if (msg.type === "result") {
        const p = pending.get(msg.id);
        pending.delete(msg.id);
        if (msg.success) p?.resolve(msg.result);
        else p?.reject(new Error(JSON.stringify(msg.error)));
      } else if (msg.type === "event") listeners.get(msg.id)?.(msg.event);
    };
    ws.onerror = () => reject(new Error("websocket error"));
  });
  const send = <T = any>(payload: Record<string, unknown>): Promise<T> => {
    const id = nextId++;
    ws.send(JSON.stringify({ id, ...payload }));
    return new Promise((resolve, reject) => pending.set(id, { resolve, reject }));
  };
  const subscribe = async (payload: Record<string, unknown>, onEvent: (event: any) => void) => {
    const id = nextId++;
    listeners.set(id, onEvent);
    ws.send(JSON.stringify({ id, ...payload }));
    await new Promise((resolve, reject) => pending.set(id, { resolve, reject }));
    return () => send({ type: "unsubscribe_events", subscription: id });
  };
  return { send, subscribe, close: () => ws.close() };
}
