// Confirm a Turnstile pass by reading the cf_clearance cookie the cloud browser received.
// Run:  SCRAPELESS_API_KEY=sk_... node examples/read-cf-clearance.js
import puppeteer from "puppeteer-core";
import { createPuppeteerCDPSession } from "@scrapeless-ai/sdk";

const apiKey = process.env.SCRAPELESS_API_KEY || "your_api_key_here";
const TARGET = "https://www.scrapingcourse.com/cloudflare-challenge";

const params = new URLSearchParams({ token: apiKey, sessionTTL: "180", proxyCountry: "US" });
const browser = await puppeteer.connect({
  browserWSEndpoint: `wss://browser.scrapeless.com/api/v2/browser?${params}`,
});
const page = await browser.newPage();

const cdp = await createPuppeteerCDPSession(page);
await cdp.solveCaptcha({ timeout: 60000 }).catch(() => {});
await page.goto(TARGET, { waitUntil: "domcontentloaded", timeout: 60000 });
await page.waitForSelector("main.page-content", { timeout: 60000 });

// A passing browser holds a cf_clearance cookie for the target domain.
const cookies = await page.cookies();
const clearance = cookies.find((c) => c.name === "cf_clearance");
console.log("cf_clearance present ->", Boolean(clearance));
if (clearance) console.log("domain ->", clearance.domain, "| expires ->", clearance.expires);
await browser.close();
