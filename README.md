# Scrapeless Turnstile Solver

**Clear Cloudflare Turnstile with an anti-detection cloud browser — real Chromium, a consistent per-session fingerprint, and residential egress — driven by the Puppeteer or Playwright you already use.**

Turnstile is not an image CAPTCHA. It runs in the background and scores the *browser*: fingerprint consistency, behavioral signals (mouse, scroll, timing), and the exit IP — then issues a `cf_clearance` cookie. A local headless browser fails that scoring on all three axes. The Scrapeless Scraping Browser solves it server-side and hands you the post-challenge DOM, with your automation code unchanged.

[![Docs](https://img.shields.io/badge/docs-scrapeless.com-2FE0CE)](https://docs.scrapeless.com/en/scraping-browser/guides/cloudflare-bypass-in-web-scraping/)
[![Free plan](https://img.shields.io/badge/free%20plan-app.scrapeless.com-34DDB8)](https://app.scrapeless.com)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

---

## Turnstile, specifically

Turnstile ships in three modes, and the same cloud browser handles all of them because it presents a real, coherent browser rather than a patched one:

| Mode | What the user sees | What it scores |
|---|---|---|
| **Non-interactive** | a widget that verifies with no click | fingerprint + passive behavioral signals |
| **Invisible** | nothing rendered | pure background scoring |
| **Managed / interactive** | a checkbox ("Verify you are human") | the above + an interaction event |

All three end the same way: a `cf_clearance` cookie is set on a passing browser. The trick is *being* a passing browser — real Chromium, one consistent fingerprint (no `navigator.webdriver` tell), and a clean residential exit IP. That is what Scrapeless provides.

---

## Quickstart

```bash
npm install puppeteer-core        # or playwright-core
export SCRAPELESS_API_KEY=sk_...   # free key at https://app.scrapeless.com
node examples/turnstile-puppeteer.js
```

Turnstile is solved **automatically during render** — there is no explicit solve call. You navigate, then wait for the Turnstile token as the resolution signal ([per the docs](https://docs.scrapeless.com/en/scraping-browser/features/advanced-privacy-anti-detection/supported-captchas/)):

```javascript
import puppeteer from "puppeteer-core";

const params = new URLSearchParams({
  token: process.env.SCRAPELESS_API_KEY,
  sessionTTL: "180",
  proxyCountry: "US",
});
const browser = await puppeteer.connect({
  browserWSEndpoint: `wss://browser.scrapeless.com/api/v2/browser?${params}`,
});
const page = await browser.newPage();
await page.goto(TARGET, { waitUntil: "domcontentloaded" });

// Auto-solved during render; wait for the token to confirm it resolved.
await page.waitForFunction(() => window.turnstile && window.turnstile.getResponse());
const token = await page.evaluate(() => window.turnstile.getResponse());
```

---

## Why the cloud browser clears Turnstile

| | Local stealth browser | Scrapeless Scraping Browser |
|---|---|---|
| Engine | real, but you patch it | self-developed Chromium |
| Fingerprint | you maintain the evasions | consistent, per-session, no `webdriver` tell |
| Exit IP | your own (often datacenter) | residential in 195+ countries |
| Turnstile | clears on a clean IP, stalls on datacenter | cleared during render on residential egress |
| Behavioral signals | you script them | handled by the managed session |
| Your code | works | works, unchanged |

Turnstile scores the browser and the network together. Pin `proxyCountry` to a residential region and warm the session on the site's homepage before the protected page for the most reliable clear.

---

## Examples

| File | What it shows |
|---|---|
| [`turnstile-puppeteer.js`](examples/turnstile-puppeteer.js) | connect, arm the solver, clear Turnstile, read the real DOM |
| [`turnstile-playwright.js`](examples/turnstile-playwright.js) | the same flow via Playwright `connectOverCDP` |
| [`read-cf-clearance.js`](examples/read-cf-clearance.js) | confirm the pass by reading the `cf_clearance` cookie |

```bash
node examples/turnstile-puppeteer.js
```

---

## FAQ

**Q: Is Turnstile a CAPTCHA I have to solve with a solver service?**
Not on a passing browser. Turnstile mostly scores fingerprint, behavior, and IP in the background and issues a `cf_clearance` cookie. The cloud browser is built to pass that scoring during a normal render, so there's no separate solver step to wire up.

**Q: Does it handle the invisible and non-interactive modes too?**
Yes — all three modes end in the same `cf_clearance` grant, and the managed session handles the passive scoring the same way it handles the checkbox variant.

**Q: Do I need a proxy?**
No. Residential egress is built in; set `proxyCountry` to a region or `ANY`. Turnstile scores the exit IP, so a residential region clears far more reliably than a datacenter IP.

**Q: Is clearing Turnstile legal?**
Access publicly available data in line with the site's terms and applicable law. These techniques are for authorized automation, testing, and research where you have permission.

**Q: Where are the full docs?**
[docs.scrapeless.com/en/scraping-browser](https://docs.scrapeless.com/en/scraping-browser/guides/cloudflare-bypass-in-web-scraping/).

---

## License

MIT — see [LICENSE](LICENSE). Examples call the Scrapeless Scraping Browser, which requires a free API key from [app.scrapeless.com](https://app.scrapeless.com).
