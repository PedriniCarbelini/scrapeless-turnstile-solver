// Clear a Cloudflare Turnstile challenge with the Scrapeless Scraping Browser (Puppeteer).
// Docs: https://docs.scrapeless.com/en/scraping-browser/guides/cloudflare-bypass-in-web-scraping/
// Run:  SCRAPELESS_API_KEY=sk_... node examples/turnstile-puppeteer.js
//
// The cloud browser renders the Turnstile widget on a clean fingerprint and residential
// egress, so it passes background scoring and receives cf_clearance during the render.
import puppeteer from "puppeteer-core";
import { createPuppeteerCDPSession } from "@scrapeless-ai/sdk";

const apiKey = process.env.SCRAPELESS_API_KEY || "your_api_key_here";
const TARGET = "https://www.scrapingcourse.com/cloudflare-challenge";

const params = new URLSearchParams({
  token: apiKey,
  sessionTTL: "180",
  proxyCountry: "US", // Turnstile scores the exit IP — pin a residential region
});
const connectionURL = `wss://browser.scrapeless.com/api/v2/browser?${params}`;

const browser = await puppeteer.connect({ browserWSEndpoint: connectionURL });
const page = await browser.newPage();

// Arm the built-in solver for detected challenges on this session.
const cdp = await createPuppeteerCDPSession(page);
await cdp.solveCaptcha({ timeout: 60000 }).catch(() => {});

await page.goto(TARGET, { waitUntil: "domcontentloaded", timeout: 60000 });

// The challenge is cleared once the post-interstitial content is present.
await page.waitForSelector("main.page-content", { timeout: 60000 });

console.log("title   ->", await page.title());
console.log("cleared ->", (await page.$eval("main.page-content", (el) => el.innerText)).slice(0, 200));
await browser.close();
