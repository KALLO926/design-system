#!/usr/bin/env node
/**
 * forensic-extract.mjs — LIM DESIGN Forensic Website Deconstructor
 *
 * Usage:
 *   node tools/forensic-extract.mjs <url> [--out <dir>] [--full] [--wait <ms>]
 *
 * Features:
 *   - Playwright + CDP (DOM / CSS / Animation) live extraction
 *   - Smart Preloader Bypass (polls until fullscreen loader curtain clears)
 *   - Safe screenshot fallback (`animations: 'allow'`) to avoid heavy-animation timeouts
 *   - Extracts computed tokens, loaded WOFF2 fonts, mix-blend-mode, WebGL/GSAP/Lenis, and DOM bounding boxes
 */

import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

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
  if (!pw) throw new Error('Playwright not found. Install playwright globally or locally.');
  return pw;
}

function parseArgs(argv) {
  const opts = { url: '', outDir: '', full: false, waitMs: 1800 };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--help' || a === '-h') {
      console.log('Usage: node tools/forensic-extract.mjs <url> [--out <dir>] [--full] [--wait <ms>]');
      process.exit(0);
    } else if (a === '--out') {
      opts.outDir = argv[++i] || '';
    } else if (a === '--full') {
      opts.full = true;
    } else if (a === '--wait') {
      opts.waitMs = Math.max(0, Number(argv[++i]) || 1800);
    } else if (!a.startsWith('--') && !opts.url) {
      opts.url = a;
    }
  }
  if (!opts.url) throw new Error('Missing <url>. Run with --help for usage.');
  if (!opts.outDir) {
    const slug = opts.url.replace(/^https?:\/\//, '').replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').slice(0, 40);
    opts.outDir = path.resolve(process.cwd(), 'tmp', 'forensic', slug || 'site');
  }
  return opts;
}

async function waitPastPreloader(page, maxWaitMs = 7000) {
  const start = Date.now();
  while (Date.now() - start < maxWaitMs) {
    const blocked = await page.evaluate(() => {
      const vw = window.innerWidth, vh = window.innerHeight;
      for (const el of document.querySelectorAll('div, section, aside')) {
        const cs = getComputedStyle(el);
        if (cs.position !== 'fixed' || cs.display === 'none' || cs.visibility === 'hidden') continue;
        if (parseFloat(cs.opacity) < 0.2) continue;
        const r = el.getBoundingClientRect();
        const z = Number(cs.zIndex) || 0;
        if (r.width >= vw * 0.9 && r.height >= vh * 0.9 && z >= 10) {
          const txt = (el.innerText || '').trim();
          if (txt.length < 40 || /^\d{1,3}%?$/.test(txt) || /loading/i.test(txt)) return true;
        }
      }
      return false;
    }).catch(() => false);
    if (!blocked) break;
    await page.waitForTimeout(450);
  }
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  fs.mkdirSync(opts.outDir, { recursive: true });

  const playwright = loadPlaywright();
  const browser = await playwright.chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const page = await context.newPage();

  const fontRequests = [];
  page.on('response', (res) => {
    const u = res.url();
    const ct = res.headers()['content-type'] || '';
    if (/\.(woff2?|ttf|otf)(\?|$)/i.test(u) || ct.includes('font')) {
      fontRequests.push({ url: u, status: res.status(), contentType: ct });
    }
  });

  const cdp = await context.newCDPSession(page);
  await cdp.send('DOM.enable');
  await cdp.send('CSS.enable');
  await cdp.send('Animation.enable');
  const cdpAnimations = [];
  cdp.on('Animation.animationStarted', (ev) => {
    if (cdpAnimations.length < 40) {
      cdpAnimations.push({
        name: ev.animation.name,
        type: ev.animation.type,
        duration: ev.animation.source?.duration,
        easing: ev.animation.source?.easing,
      });
    }
  });

  await page.goto(opts.url, { waitUntil: 'domcontentloaded', timeout: 30000 });
  await page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {});
  await page.evaluate(() => document.fonts.ready).catch(() => {});
  await page.waitForTimeout(opts.waitMs);
  await waitPastPreloader(page, 6500);

  await page.screenshot({ path: path.join(opts.outDir, 'orig.png'), animations: 'allow', timeout: 20000 });

  const data = await page.evaluate(() => {
    const bcs = getComputedStyle(document.body);
    const hcs = getComputedStyle(document.documentElement);
    const loadedFonts = Array.from(document.fonts)
      .filter((f) => f.status === 'loaded')
      .map((f) => ({ family: f.family, weight: f.weight, style: f.style }));

    const stack = {
      hasLenis: document.documentElement.classList.contains('lenis') || !!document.querySelector('[data-lenis-prevent]'),
      hasGSAP: typeof window.gsap !== 'undefined',
      hasWebGL: Array.from(document.querySelectorAll('canvas')).some((c) => {
        try { return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; }
      }),
      canvasCount: document.querySelectorAll('canvas').length,
      videoCount: document.querySelectorAll('video').length,
    };

    const nodes = [];
    for (const el of document.querySelectorAll('header, nav, h1, h2, h3, p, a, button, canvas, footer')) {
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      if (r.width < 6 || r.height < 6 || cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) < 0.05) continue;
      const absY = Math.round(r.top + window.scrollY);
      if (el.tagName !== 'FOOTER' && absY > 1400) continue;
      nodes.push({
        tag: el.tagName.toLowerCase(),
        text: (el.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 90),
        box: { x: Math.round(r.x), y: absY, w: Math.round(r.width), h: Math.round(r.height) },
        style: {
          font: cs.fontFamily,
          size: cs.fontSize,
          weight: cs.fontWeight,
          lh: cs.lineHeight,
          ls: cs.letterSpacing,
          color: cs.color,
          bg: cs.backgroundColor,
          radius: cs.borderRadius,
          blend: cs.mixBlendMode !== 'normal' ? cs.mixBlendMode : '',
          features: cs.fontFeatureSettings !== 'normal' ? cs.fontFeatureSettings : '',
        },
      });
      if (nodes.length >= 60) break;
    }

    return {
      title: document.title,
      url: location.href,
      viewport: { w: window.innerWidth, h: window.innerHeight, scrollH: document.documentElement.scrollHeight },
      bodyBg: bcs.backgroundColor === 'rgba(0, 0, 0, 0)' ? hcs.backgroundColor : bcs.backgroundColor,
      bodyColor: bcs.color,
      bodyFont: bcs.fontFamily,
      stack,
      loadedFonts,
      nodes,
    };
  });

  if (opts.full) {
    const totalH = data.viewport.scrollH;
    const stops = [0, Math.round(totalH * 0.25), Math.round(totalH * 0.5), Math.round(totalH * 0.75), Math.max(0, totalH - 900)];
    for (let i = 0; i < stops.length; i++) {
      await page.evaluate((y) => window.scrollTo(0, y), stops[i]);
      await page.waitForTimeout(450);
      await page.screenshot({ path: path.join(opts.outDir, `orig_s${i + 1}.png`), animations: 'allow', timeout: 20000 });
    }
  }

  const report = { ...data, fontRequests: fontRequests.slice(0, 12), cdpAnimations };
  fs.writeFileSync(path.join(opts.outDir, 'forensics.json'), JSON.stringify(report, null, 2), 'utf8');
  await browser.close();

  console.log(JSON.stringify({
    ok: true,
    outDir: opts.outDir,
    title: report.title,
    scrollH: report.viewport.scrollH,
    bodyBg: report.bodyBg,
    stack: report.stack,
    loadedFonts: report.loadedFonts.map((f) => `${f.family}:${f.weight}`).slice(0, 6),
    nodesExtracted: report.nodes.length,
  }, null, 2));
}

main().catch((err) => {
  console.error('forensic-extract failed:', err.message);
  process.exit(1);
});
