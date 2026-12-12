/**
 * Screenshot a dashboard path: npx tsx scripts/shot.ts /openui-demo/replay out.png [waitMs]
 * DARK=1 uses the dark theme (HA follows the system colour scheme); CODE=1 opens the code view.
 */
import { chromium } from "@playwright/test";
import { open, signIn } from "../e2e/ha-page";

const [path = "/openui-demo/replay", out = "screenshots/tmp/shot.png", wait = "6000"] = process.argv.slice(2);
const chrome = process.env.PLAYWRIGHT_CHROME_PATH;
const browser = await chromium.launch(chrome ? { executablePath: chrome, args: ["--no-sandbox"] } : {});
try {
  const context = await browser.newContext({
    viewport: { width: 1400, height: 1000 },
    colorScheme: process.env.DARK === "1" ? "dark" : "light",
  });
  await signIn(context);
  const page = await context.newPage();
  page.on("console", (m) => (m.type() === "error" || m.type() === "warning") && console.log("console:", m.text().slice(0, 300)));
  page.on("pageerror", (e) => console.log("pageerror:", e.message));
  await open(page, path);
  if (process.env.CODE === "1") await page.locator("openui-card button[aria-label=\"Show the OpenUI Lang\"]").click();
  await page.waitForTimeout(Number(wait));
  await page.screenshot({ path: out, fullPage: true });
  console.log("saved", out);
} finally {
  await browser.close();
}
