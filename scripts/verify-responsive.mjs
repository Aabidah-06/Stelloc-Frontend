import assert from "node:assert/strict";
import { chromium } from "playwright";

const base = process.env.STELLOC_TEST_URL ?? "http://127.0.0.1:3001";
const widths = [320, 375, 768, 1280];
const routes = ["/", "/allocations", "/allocations/new", "/payments", "/approvals", "/records", "/team", "/allocations/123", "/allocations/123/fund"];
const browser = await chromium.launch({ headless: true });
try {
  for (const width of widths) {
    const page = await browser.newPage({ viewport: { width, height: 900 }, deviceScaleFactor: 1, isMobile: width < 768, hasTouch: true });
    for (const route of routes) {
      const response = await page.goto(new URL(route, base).toString(), { waitUntil: "networkidle" });
      assert.ok(response?.ok(), `HTTP status for ${route} at ${width}px was ${response?.status()}`);
      const screen = await page.evaluate(() => {
        const viewport = document.documentElement.clientWidth;
        const scroll = document.documentElement.scrollWidth;
        const controls = [...document.querySelectorAll("button,input:not([type=checkbox]),select,.app-nav a,.action-link")]
          .filter((node) => node.getClientRects().length > 0)
          .map((node) => ({ tag: node.tagName, text: (node.textContent ?? "").trim().slice(0, 25), height: node.getBoundingClientRect().height }));
        const sections = [document.querySelector(".app-nav"), document.querySelector(".account-control")]
          .filter(Boolean).map((el) => { const r = el.getBoundingClientRect(); return { left: r.left, top: r.top, right: r.right, bottom: r.bottom }; });
        return { viewport, scroll, tooSmall: controls.filter((item) => item.height < 43), sections };
      });
      assert.ok(screen.scroll <= screen.viewport + 1, `Horizontal overflow on ${route} at ${width}px: ${JSON.stringify(screen)}`);
      assert.deepEqual(screen.tooSmall, [], `Touch controls too short on ${route} at ${width}px: ${JSON.stringify(screen.tooSmall)}`);
      if (screen.sections.length === 2) {
        const [nav, account] = screen.sections;
        const overlap = nav.left < account.right && nav.right > account.left && nav.top < account.bottom && nav.bottom > account.top;
        assert.equal(overlap, false, `Navigation overlaps account controls on ${route} at ${width}px`);
      }
      console.log(`OK ${width}px ${route}`);
    }
    await page.close();
  }
} finally { await browser.close(); }
