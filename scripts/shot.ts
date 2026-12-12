/** Ad-hoc screenshot of a dashboard path: npx tsx scripts/shot.ts /openui-demo/replay out.png [waitMs] */
import { chromium } from "@playwright/test";
import { open, signIn } from "../e2e/ha-page";

const [path = "/openui-demo/replay", out = "screenshots/tmp/shot.png", wait = "6000"] = process.argv.slice(2);
const browser = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
try {
  const context = await browser.newContext({ viewport: { width: 1400, height: 1000 } });
  await signIn(context);
  const page = await context.newPage();
  page.on("console", (m) => (m.type() === "error" || m.type() === "warning") && console.log("console:", m.text().slice(0, 300)));
  page.on("pageerror", (e) => console.log("pageerror:", e.message));
  await open(page, path);
  await page.waitForTimeout(Number(wait));
  await page.screenshot({ path: out, fullPage: true });
  console.log("saved", out);
} finally {
  await browser.close();
}
