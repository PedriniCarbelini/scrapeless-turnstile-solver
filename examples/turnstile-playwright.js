// Clear Cloudflare Turnstile with the Scrapeless Scraping Browser (Playwright).
// Run:  SCRAPELESS_API_KEY=sk_... node examples/turnstile-playwright.js
//
// Playwright connects to the same cloud browser over CDP. The session clears
// Turnstile during render; you wait for the post-challenge content and scrape.
import { chromium } from "playwright-core";

const apiKey = process.env.SCRAPELESS_API_KEY || "your_api_key_here";
const TARGET = "https://www.scrapingcourse.com/cloudflare-challenge";

const params = new URLSearchParams({
  token: apiKey,
  sessionTTL: "180",
  proxyCountry: "US",
});
const connectionURL = `wss://browser.scrapeless.com/api/v2/browser?${params}`;

const browser = await chromium.connectOverCDP(connectionURL);
const page = await browser.newPage();

await page.goto(TARGET, { waitUntil: "domcontentloaded", timeout: 60000 });
await page.waitForSelector("main.page-content", { timeout: 60000 });

console.log("title   ->", await page.title());
console.log("cleared ->", (await page.locator("main.page-content").innerText()).slice(0, 200));
await browser.close();
