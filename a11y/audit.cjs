const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');
const AxeBuilder = require('@axe-core/playwright').default;

async function audit() {
  const stage = process.argv[2] || 'current';
  if (!/^[a-z-]+$/.test(stage)) throw new Error('Use a lowercase report name');
  const baseURL = process.env.BASE_URL || 'http://localhost:3000';
  const browser = await chromium.launch();
  const scans = [];
  try {
    for (const viewport of [{ width: 1280, height: 900 }, { width: 390, height: 844 }]) {
      const context = await browser.newContext({ viewport });
      const page = await context.newPage();
      for (const route of ['/', '/pets', '/pets/1', '/pets/new', '/ai', '/donate']) {
        await page.goto(baseURL + route);
        await page.waitForLoadState('networkidle');
        const { url, timestamp, testEngine, violations, incomplete, passes, inapplicable } = await new AxeBuilder({ page }).analyze();
        scans.push({ route, viewport, url, timestamp, testEngine, violations, incomplete, passedRules: passes.length, inapplicableRules: inapplicable.length });
        console.log(`${viewport.width}px ${route}: ${violations.length} violations; ${incomplete.length} incomplete`);
      }
      await context.close();
    }
    fs.writeFileSync(path.join(__dirname, `${stage}.json`), JSON.stringify(scans, null, 2));
  } finally {
    await browser.close();
  }
}

audit().catch((error) => { console.error(error); process.exitCode = 1; });
