#!/usr/bin/env node
/**
 * replica-diff.mjs — LIM DESIGN Original-vs-Replica Bounding-Box & Visual Diff Tool
 *
 * Usage:
 *   node tools/replica-diff.mjs <replica.html> <forensicsDir> [--out <compare.png>]
 *
 * Features:
 *   - Renders <replica.html> in Playwright at 1440x900
 *   - Checks real font loading (document.fonts) and horizontal overflow
 *   - Computes numeric Bounding-Box Diff (dx, dy, dw, dh) for header & h1 vs forensics.json
 *   - Stitches TOP (orig.png) vs BOTTOM (rep.png) into compare.png using sharp (pure Node, no Python needed)
 */

import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';

const require = createRequire(import.meta.url);

function loadPlaywright() {
  const tryLoad = (id) => { try { return id ? require(id) : null; } catch { return null; } };
  let pw = tryLoad('playwright')
    || tryLoad(process.env.PLAYWRIGHT_PATH)
    || tryLoad(process.env.APPDATA ? path.join(process.env.APPDATA, 'npm', 'node_modules', 'playwright') : null);
  if (!pw) {
    try {
      const globalRoot = execSync('npm root -g', { encoding: 'utf8' }).trim();
      pw = tryLoad(path.join(globalRoot, 'playwright'));
    } catch { pw = null; }
  }
  if (!pw) throw new Error('Playwright not found.');
  return pw;
}

function parseArgs(argv) {
  const positional = [];
  let outPng = '';
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--help' || a === '-h') {
      console.log('Usage: node tools/replica-diff.mjs <replica.html> <forensicsDir> [--out <compare.png>]');
      process.exit(0);
    } else if (a === '--out') {
      outPng = argv[++i] || '';
    } else if (!a.startsWith('--')) {
      positional.push(a);
    }
  }
  if (positional.length < 2) throw new Error('Expected <replica.html> and <forensicsDir>.');
  const repPath = path.resolve(positional[0]);
  const fDir = path.resolve(positional[1]);
  return { repPath, fDir, outPng: outPng ? path.resolve(outPng) : path.join(fDir, 'compare.png') };
}

async function main() {
  const { repPath, fDir, outPng } = parseArgs(process.argv.slice(2));
  const forensics = JSON.parse(fs.readFileSync(path.join(fDir, 'forensics.json'), 'utf8'));
  const origPng = path.join(fDir, 'orig.png');
  const repPng = path.join(fDir, 'rep.png');

  const playwright = loadPlaywright();
  const browser = await playwright.chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  await page.goto(pathToFileURL(repPath).href, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(550);
  await page.screenshot({ path: repPng, animations: 'allow' });

  const metrics = await page.evaluate(() => {
    const pick = (sel) => {
      const el = document.querySelector(sel);
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) };
    };
    return {
      header: pick('header'),
      h1: pick('h1'),
      overflowX: document.documentElement.scrollWidth > window.innerWidth,
      fontsLoaded: [...new Set(Array.from(document.fonts).filter((f) => f.status === 'loaded').map((f) => f.family))],
      scrollHeight: document.documentElement.scrollHeight,
    };
  });
  await browser.close();

  const origHeader = forensics.nodes?.find((n) => n.tag === 'header')?.box || null;
  const origH1 = forensics.nodes?.find((n) => n.tag === 'h1')?.box || null;
  const diffBox = (a, b) => (a && b ? { dx: a.x - b.x, dy: a.y - b.y, dw: a.w - b.w, dh: a.h - b.h } : null);

  if (fs.existsSync(origPng)) {
    const oBuf = await sharp(origPng).resize(1440, 900, { fit: 'cover', position: 'top' }).toBuffer();
    const rBuf = await sharp(repPng).resize(1440, 900, { fit: 'cover', position: 'top' }).toBuffer();
    await sharp({ create: { width: 1440, height: 1820, channels: 3, background: { r: 22, g: 24, b: 28 } } })
      .composite([
        { input: oBuf, top: 0, left: 0 },
        { input: rBuf, top: 920, left: 0 },
      ])
      .png()
      .toFile(outPng);
  }

  const report = {
    replica: repPath,
    comparePng: outPng,
    sizeKB: Number((fs.statSync(repPath).size / 1024).toFixed(1)),
    fontsLoaded: metrics.fontsLoaded,
    overflowX: metrics.overflowX,
    scrollHeight: metrics.scrollHeight,
    headerDiff: diffBox(metrics.header, origHeader),
    h1Diff: diffBox(metrics.h1, origH1),
    verdict: !metrics.overflowX && metrics.fontsLoaded.length > 0 ? 'PASS' : 'FAIL',
  };
  fs.writeFileSync(path.join(fDir, 'diff.json'), JSON.stringify(report, null, 2), 'utf8');
  console.log(JSON.stringify(report, null, 2));
}

main().catch((err) => {
  console.error('replica-diff failed:', err.message);
  process.exit(1);
});
