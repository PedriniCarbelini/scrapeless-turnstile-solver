// Confirm a Turnstile pass, then read the cf_clearance cookie the browser received.
// Run:  SCRAPELESS_API_KEY=sk_... node examples/read-cf-clearance.js
//
// The primary signal is the Turnstile token (window.turnstile.getResponse()).
// Cloudflare also sets a cf_clearance cookie you can carry to other requests.
import puppeteer from "puppeteer-core";

const apiKey = process.env.SCRAPELESS_API_KEY || "your_api_key_here";
const TARGET = "https://www.scrapingcourse.com/cloudflare-challenge";

const params = new URLSearchParams({ token: apiKey, sessionTTL: "180", proxyCountry: "US" });
const browser = await puppeteer.connect({
  browserWSEndpoint: `wss://browser.scrapeless.com/api/v2/browser?${params}`,
});
const page = await browser.newPage();
await page.goto(TARGET, { waitUntil: "domcontentloaded", timeout: 60000 });

await page.waitForFunction(() => window.turnstile && window.turnstile.getResponse(), {
  timeout: 60000,
});
const token = await page.evaluate(() => window.turnstile.getResponse());
console.log("turnstile token present ->", Boolean(token));

const cookies = await page.cookies();
const clearance = cookies.find((c) => c.name === "cf_clearance");
console.log("cf_clearance present    ->", Boolean(clearance));
if (clearance) console.log("domain ->", clearance.domain, "| expires ->", clearance.expires);
await browser.close();
