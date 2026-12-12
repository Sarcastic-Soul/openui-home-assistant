/** Open the local Home Assistant in Playwright, signed in as the throwaway test user. */
import type { BrowserContext, Page } from "@playwright/test";
import { HA_URL, readCredentials } from "../scripts/ha-client";

export { HA_URL };

/** Sign in by giving the frontend the test token, the way it stores its own tokens. */
export async function signIn(context: BrowserContext) {
  const creds = readCredentials();
  const tokens = {
    access_token: creds.token,
    token_type: "Bearer",
    expires_in: 315360000,
    expires: Date.now() + 315360000 * 1000,
    hassUrl: HA_URL,
    clientId: `${HA_URL}/`,
    refresh_token: "",
  };
  await context.addInitScript((value) => {
    window.localStorage.setItem("hassTokens", value);
  }, JSON.stringify(tokens));
}

/** The openui-card element on the page (it lives deep in shadow roots). */
export function card(page: Page) {
  return page.locator("openui-card");
}

export async function open(page: Page, path: string) {
  await page.goto(HA_URL + path);
  await card(page).first().waitFor({ state: "attached", timeout: 30_000 });
}
