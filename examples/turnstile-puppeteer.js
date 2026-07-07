// Clear a Cloudflare Turnstile challenge with the Scrapeless Scraping Browser (Puppeteer).
// Docs: https://docs.scrapeless.com/en/scraping-browser/features/advanced-privacy-anti-detection/supported-captchas/
// Run:  SCRAPELESS_API_KEY=sk_... node examples/turnstile-puppeteer.js
//
// The cloud browser solves Turnstile AUTOMATICALLY during render — there is no
// explicit solve call. You wait for the Turnstile token to confirm it resolved,
// then continue scraping yourself.
import puppeteer from "puppeteer-core";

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
await page.goto(TARGET, { waitUntil: "domcontentloaded", timeout: 60000 });

// Auto-solved during render; wait for the token as the resolution signal.
await page.waitForFunction(
  () => window.turnstile && window.turnstile.getResponse(),
  { timeout: 60000 }
);
const token = await page.evaluate(() => window.turnstile.getResponse());

console.log("turnstile token ->", token.slice(0, 24) + "...");
console.log("title         ->", await page.title());
await browser.close();
