import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright';

const targetUrl = process.argv[2] ?? 'http://localhost:3000/demo/studio-bilanca';
const outputPath = path.resolve(process.argv[3] ?? 'screenshots/demo.png');

await mkdir(path.dirname(outputPath), { recursive: true });

const browser = await chromium.launch({ headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 960 }, deviceScaleFactor: 1 });
  await page.goto(targetUrl, { waitUntil: 'networkidle', timeout: 30_000 });
  await page.screenshot({ path: outputPath, fullPage: true });
  console.log(`Screenshot saved to ${outputPath}`);
} finally {
  await browser.close();
}
