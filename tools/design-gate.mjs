#!/usr/bin/env node
/**
 * design-gate.mjs — LIM DESIGN v3.1 Deterministic Gate (Gate 3)
 *
 * Modes:
 *   node tools/design-gate.mjs <file.html|url> [--static|--require-browser] [--offline] [--strict-tokens] [--inject] [--json]
 *   node tools/design-gate.mjs --inject [--offline] [--strict-tokens]
 *
 * v3.1 Upgrades (WU-08 / WU-09 / WU-10):
 *   - G00: Core 9 `--ds-*` token existence & placeholder/contrast sanity check (--strict-tokens promotes to P0)
 *   - G05: Non-empty `:focus-visible` CSS check + Playwright real `Tab` focus visual-delta probe
 *   - G06: Multi-layer scrim alpha compositing + un-scrimmed CSS/video media text detection
 *   - G10: Multi-property comma-separated duration max check + non-empty `prefers-reduced-motion` check
 *   - G16 / G18: Disambiguated rule IDs (G16 = P0 Image distortion, G18 = P1 Card nesting > 2)
 *   - G19: WCAG 2.2 (2.5.8) minimum interactive target size >= 24x24 CSS px
 *   - Playwright deep scan: temporary expansion of hidden <dialog>/[popover] + automatic dark-mode contrast pass
 *   - Static fallback: optional `culori` oklch()/var(--ds-*) resolution, G08 icon alt/svg fix, per-img G16 check
 */

import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { CORE_TOKEN_SLOTS, TOKEN_SLOTS } from './token-slots.mjs';

const require = createRequire(import.meta.url);

let culoriMod = null;
try {
  culoriMod = await import('culori');
} catch {
  culoriMod = null;
}

// ---------------------------------------------------------------------------
// 1. Browser-injectable audit function (runs inside real DOM via Playwright/MCP)
// ---------------------------------------------------------------------------
export function runDesignGateInPage(opts = {}) {
  const p0 = [];
  const p1 = [];
  const advisory = [];
  const strictTokens = Boolean(opts && opts.strictTokens);
  const offlineMode = Boolean(opts && opts.offline);
  const scopeSelector = (opts && opts.scopeSelector) || '';
  const isScoped = Boolean(scopeSelector);

  const metrics = {
    viewport: { width: window.innerWidth, height: window.innerHeight },
    scrollWidth: document.documentElement.scrollWidth,
    darkBands: 0,
    fontFamilies: [],
    distinctFontSizes: [],
    distinctRadii: [],
    blurCount: 0,
    declaredTokens: {},
    deliberateBreaks: [],
    checkedElements: 0,
    hasDarkStyles: false,
  };

  function addFinding(list, id, rule, element, detail) {
    list.push({ id, rule, element, detail });
  }

  function selectorOf(el) {
    if (!el || el === document.documentElement) return 'html';
    if (el === document.body) return 'body';
    const tag = el.tagName.toLowerCase();
    const id = el.id ? `#${el.id}` : '';
    const cls = typeof el.className === 'string' && el.className.trim()
      ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.')
      : '';
    return `${tag}${id}${cls}`;
  }

  let _colorCtx = null;
  function parseRgba(str) {
    if (!str || str === 'transparent') return [0, 0, 0, 0];
    const m = str.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,/\s]+([\d.]+%?))?\s*\)/i);
    if (m) {
      let a = 1;
      if (m[4] !== undefined) {
        a = m[4].endsWith('%') ? parseFloat(m[4]) / 100 : parseFloat(m[4]);
      }
      return [parseFloat(m[1]), parseFloat(m[2]), parseFloat(m[3]), a];
    }
    try {
      if (!_colorCtx) {
        const cvs = document.createElement('canvas');
        cvs.width = 1;
        cvs.height = 1;
        _colorCtx = cvs.getContext('2d', { willReadFrequently: true });
      }
      _colorCtx.clearRect(0, 0, 1, 1);
      _colorCtx.fillStyle = 'rgba(0, 0, 0, 0)';
      _colorCtx.fillStyle = str;
      _colorCtx.fillRect(0, 0, 1, 1);
      const d = _colorCtx.getImageData(0, 0, 1, 1).data;
      return [d[0], d[1], d[2], d[3] / 255];
    } catch {
      return null;
    }
  }

  function srgbToOklch(r255, g255, b255) {
    const toLin = (c) => {
      const v = c / 255;
      return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    };
    const r = toLin(r255);
    const g = toLin(g255);
    const b = toLin(b255);
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
    const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
    const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    const L = 0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s;
    const a = 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s;
    const b_ = 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s;
    const C = Math.hypot(a, b_);
    let H = (Math.atan2(b_, a) * 180) / Math.PI;
    if (H < 0) H += 360;
    return { L, C, H };
  }

  function relLuminance(r, g, b) {
    const f = (c) => {
      const v = c / 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  }

  function contrastRatio(fg, bg) {
    const l1 = relLuminance(fg[0], fg[1], fg[2]);
    const l2 = relLuminance(bg[0], bg[1], bg[2]);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  }

  // Multi-layer Porter-Duff alpha compositing + scrim/media detection
  function analyzeBackground(el) {
    const chain = [];
    let cur = el;
    while (cur && cur.nodeType === 1) {
      chain.push(cur);
      cur = cur.parentElement;
    }
    chain.reverse(); // html -> ... -> el

    let acc = [255, 255, 255, 1];
    let hasUnscrimmedBgImage = false;
    for (const node of chain) {
      const ncs = getComputedStyle(node);
      const rgba = parseRgba(ncs.backgroundColor);
      if (rgba && rgba[3] > 0.001) {
        const a = rgba[3];
        acc = [
          rgba[0] * a + acc[0] * (1 - a),
          rgba[1] * a + acc[1] * (1 - a),
          rgba[2] * a + acc[2] * (1 - a),
          1,
        ];
        if (a >= 0.85) hasUnscrimmedBgImage = false;
      }
      const bgi = ncs.backgroundImage || '';
      if (/url\(/i.test(bgi)) {
        const hasGradientScrim = /gradient\(/i.test(bgi);
        const hasAlphaScrim = rgba && rgba[3] >= 0.3 && rgba[3] < 0.85;
        if (!hasGradientScrim && !hasAlphaScrim) {
          hasUnscrimmedBgImage = true;
        }
      }
    }
    return { effBg: acc, hasUnscrimmedBgImage };
  }

  function maxCssDurationSec(val) {
    if (!val) return 0;
    let max = 0;
    for (const part of String(val).split(',')) {
      const m = part.trim().match(/^([\d.]+)(ms|s)?$/i);
      if (!m) continue;
      let sec = parseFloat(m[1]) || 0;
      if ((m[2] || 's').toLowerCase() === 'ms') sec /= 1000;
      if (sec > max) max = sec;
    }
    return max;
  }

  // G00: Extract & validate :root 9 core + 6 state --ds-* tokens (only on full-page scan)
  const tokenSlots = opts.tokenSlots ?? TOKEN_SLOTS;
  const tokenEntries = Object.entries(tokenSlots);
  const coreCount = tokenEntries.filter(([, token]) => token.layer === 'core').length;
  const rootStyle = getComputedStyle(document.documentElement);
  const missingCore = [];
  for (const [name, token] of tokenEntries) {
    const val = rootStyle.getPropertyValue(name).trim();
    const isCore = token.layer === 'core';
    const isPlaceholder = !val || /^\/\*|^<|^(?:todo|unset|initial)$/i.test(val);
    if (!isPlaceholder) {
      metrics.declaredTokens[name] = val;
    } else if (isCore) {
      missingCore.push(name);
    }
  }
  if (!isScoped && missingCore.length > 0) {
    addFinding(
      strictTokens ? p0 : p1,
      'G00',
      strictTokens ? 'Missing required :root core --ds-* tokens (--strict-tokens)' : 'Missing :root core --ds-* tokens (upgrade with color-tool)',
      ':root',
      `missing(${missingCore.length}/${coreCount}): ${missingCore.join(', ')}`
    );
  }
  if (!isScoped && metrics.declaredTokens['--ds-bg-page']) {
    const bgTok = parseRgba(metrics.declaredTokens['--ds-bg-page']);
    if (bgTok && bgTok[3] > 0.5) {
      for (const [tName, { minPageContrast: minR }] of tokenEntries) {
        if (minR === undefined) continue;
        const tv = metrics.declaredTokens[tName];
        if (!tv) continue;
        const tCol = parseRgba(tv);
        if (tCol && tCol[3] > 0.5) {
          const r = contrastRatio(tCol, bgTok);
          if (r < minR) {
            const hint = tName === '--ds-border' ? ' (--ds-border仅用于交互控件，布局分隔线请改用--ds-border-subtle)' : '';
            addFinding(strictTokens ? p0 : p1, 'G00', `Declared ${tName} vs --ds-bg-page contrast < ${minR}:1`, ':root', `ratio=${r.toFixed(2)}:1${hint}`);
          }
        }
      }
    }
  }

  // G07: Horizontal overflow
  if (!isScoped && document.documentElement.scrollWidth > window.innerWidth + 1) {
    addFinding(p0, 'G07', 'Viewport horizontal overflow', 'html',
      `scrollWidth=${document.documentElement.scrollWidth} > innerWidth=${window.innerWidth}`);
  }

  // G04: External font requests (P0 only in --offline mode; advisory by default)
  const fontTarget = offlineMode ? p0 : advisory;
  if (!isScoped) {
    for (const link of document.querySelectorAll('link[rel="stylesheet"], link[href]')) {
      const href = link.getAttribute('href') || '';
      if (/fonts\.googleapis\.com|fonts\.gstatic\.com|use\.typekit\.net|fonts\.bunny\.net/i.test(href)) {
        addFinding(fontTarget, 'G04', offlineMode ? 'External font link forbidden (--offline)' : 'External font link (advisory; use --offline to block)', selectorOf(link), href);
      }
    }
  }

  // Recursive CSSOM walker for :focus-visible (non-empty), prefers-reduced-motion (non-empty), @import, dark mode
  let hasFocusVisibleRule = false;
  let hasReducedMotionRule = false;
  let hasAnimations = false;

  function inspectCssRules(ruleList) {
    if (!ruleList) return;
    for (const rule of Array.from(ruleList)) {
      const txt = rule.cssText || '';
      if (!isScoped && rule.type === CSSRule.IMPORT_RULE && /fonts\.googleapis|typekit|http/i.test(rule.href || '')) {
        addFinding(fontTarget, 'G04', offlineMode ? 'External font @import forbidden (--offline)' : 'External font @import (advisory; use --offline to block)', 'style', rule.href);
      }
      if (rule.type === CSSRule.STYLE_RULE && /:focus-visible\b/.test(rule.selectorText || '')) {
        const brace = txt.indexOf('{');
        const bodyTxt = brace >= 0 ? txt.slice(brace + 1, txt.lastIndexOf('}')).trim() : '';
        const isEmptyOrNoopOutline = !bodyTxt || /^(?:outline\s*:\s*(?:none|0)(?:\s*!important)?\s*;?\s*)+$/i.test(bodyTxt);
        if (!isEmptyOrNoopOutline) hasFocusVisibleRule = true;
      }
      if (rule.selectorText && /(?:^|[\s,])(?:\.dark|\[data-theme\s*=\s*["']?dark["']?\])/.test(rule.selectorText)) {
        metrics.hasDarkStyles = true;
      }
      if (rule.type === CSSRule.MEDIA_RULE) {
        const cond = rule.conditionText || (rule.media && rule.media.mediaText) || '';
        if (/prefers-reduced-motion/i.test(cond) && rule.cssRules && rule.cssRules.length > 0) {
          hasReducedMotionRule = true;
        }
        if (/prefers-color-scheme\s*:\s*dark/i.test(cond) && rule.cssRules && rule.cssRules.length > 0) {
          metrics.hasDarkStyles = true;
        }
        inspectCssRules(rule.cssRules);
      }
    }
  }

  for (const sheet of Array.from(document.styleSheets)) {
    let rules;
    try { rules = sheet.cssRules; } catch { continue; }
    inspectCssRules(rules);
  }

  const bodyBg = parseRgba(getComputedStyle(document.body).backgroundColor) || [255, 255, 255, 1];
  const bodyOklch = srgbToOklch(bodyBg[0], bodyBg[1], bodyBg[2]);
  const isLightPage = bodyOklch.L >= 0.5;
  const fontSet = new Set();
  const fontSizeSet = new Set();
  const radiusSet = new Set();
  const seenLargeContainers = new Set();
  const aiEmojiRe = /[\u{1F680}\u{1F4A1}\u{26A1}\u{2728}\u{1F3AF}\u{1F525}\u{1F4C8}\u{1F4CA}\u{1F916}\u{1F31F}\u{1F48E}\u{1F389}]/u;

  const isExemptBySelfOrAncestor = (node) => {
    let cur = node;
    while (cur && cur.nodeType === 1) {
      if (cur.hasAttribute('data-ds-deliberate')) return true;
      cur = cur.parentElement;
    }
    return false;
  };

  const isCardSurface = (node) => {
    if (!node || node.nodeType !== 1) return false;
    if (['HTML', 'BODY', 'MAIN', 'SECTION', 'HEADER', 'FOOTER', 'NAV', 'DIALOG', 'BUTTON', 'INPUT', 'SELECT', 'TEXTAREA', 'A', 'TABLE', 'THEAD', 'TBODY', 'TR', 'TD', 'TH'].includes(node.tagName)) return false;
    const ncs = getComputedStyle(node);
    if (ncs.display === 'none' || ncs.display === 'inline') return false;
    const nr = node.getBoundingClientRect();
    if (nr.height < 28 || nr.width < 60) return false;
    const bwT = parseFloat(ncs.borderTopWidth) || 0;
    const bwR = parseFloat(ncs.borderRightWidth) || 0;
    const bwB = parseFloat(ncs.borderBottomWidth) || 0;
    const bwL = parseFloat(ncs.borderLeftWidth) || 0;
    const bc = parseRgba(ncs.borderTopColor);
    const hasFullBorder = bwT >= 1 && bwR >= 1 && bwB >= 1 && bwL >= 1
      && ncs.borderTopStyle !== 'none' && ncs.borderRightStyle !== 'none'
      && ncs.borderBottomStyle !== 'none' && ncs.borderLeftStyle !== 'none'
      && bc && bc[3] > 0.05;
    const hasShadow = ncs.boxShadow && ncs.boxShadow !== 'none';
    const rad = parseFloat(ncs.borderTopLeftRadius) || 0;
    const nbg = parseRgba(ncs.backgroundColor);
    const hasDistinctBg = rad >= 4 && nbg && nbg[3] > 0.2 && node.parentElement && getComputedStyle(node.parentElement).backgroundColor !== ncs.backgroundColor;
    return hasFullBorder || hasShadow || hasDistinctBg;
  };

  const scanRoot = isScoped
    ? Array.from(document.querySelectorAll(`${scopeSelector}, ${scopeSelector} *`))
    : Array.from(document.querySelectorAll('body, body *'));
  metrics.checkedElements = scanRoot.length;

  const isHiddenInCurrentPass = (node) => {
    const cs = getComputedStyle(node);
    if (cs.display === 'none' || cs.visibility === 'hidden') return true;
    if (!isScoped && node.closest('dialog:not([open]), [hidden], [popover]:not(:popover-open)')) return true;
    return false;
  };

  for (const el of scanRoot) {
    if (['SCRIPT', 'STYLE', 'NOSCRIPT', 'SVG', 'PATH'].includes(el.tagName)) continue;
    const cs = getComputedStyle(el);
    if (isHiddenInCurrentPass(el)) continue;

    const rect = el.getBoundingClientRect();
    const isLargeSurface = rect.width >= window.innerWidth * 0.5 && rect.height >= 120;
    const deliberateReason = el.getAttribute('data-ds-deliberate');
    if (deliberateReason !== null) {
      metrics.deliberateBreaks.push({ element: selectorOf(el), reason: deliberateReason.trim() || '(no reason)' });
    }
    const hasDeliberateExempt = deliberateReason !== null;
    const hasAncestorExempt = isExemptBySelfOrAncestor(el);

    // G01 & G02: Surface OKLCH chroma & green/yellow ban
    const bg = parseRgba(cs.backgroundColor);
    if (!isScoped && bg && bg[3] > 0.2 && (el === document.body || isLargeSurface)) {
      const ok = srgbToOklch(bg[0], bg[1], bg[2]);
      if (!hasDeliberateExempt && ok.C > 0.02 && (el === document.body || !(isLightPage && ok.L < 0.35))) {
        addFinding(advisory, 'G01', 'Surface OKLCH chroma C > 0.02', selectorOf(el),
          `oklch(L=${ok.L.toFixed(3)}, C=${ok.C.toFixed(4)}, H=${ok.H.toFixed(1)})`);
      }
      if (!hasDeliberateExempt && ok.C > 0.015 && ok.H >= 70 && ok.H <= 170) {
        addFinding(advisory, 'G02', 'Green/Yellow surface hue advisory', selectorOf(el),
          `H=${ok.H.toFixed(1)}°, C=${ok.C.toFixed(4)}`);
      }
    }

    // G03: Dark band count > 1 on light page
    if (!isScoped && !hasDeliberateExempt && isLightPage && bg && bg[3] > 0.5 && rect.width >= window.innerWidth * 0.8 && rect.height >= 160) {
      const ok = srgbToOklch(bg[0], bg[1], bg[2]);
      if (ok.L < 0.35 && !seenLargeContainers.has(el.parentElement)) {
        seenLargeContainers.add(el);
        metrics.darkBands += 1;
      }
    }

    // G06: Text contrast with alpha-composited scrims + un-scrimmed media check
    const hasDirectText = Array.from(el.childNodes).some(
      (n) => n.nodeType === 3 && n.textContent.trim().length > 0
    );
    if (hasDirectText) {
      const fg = parseRgba(cs.color);
      const { effBg, hasUnscrimmedBgImage } = analyzeBackground(el);
      if (fg && fg[3] > 0.2) {
        const ratio = contrastRatio(fg, effBg);
        const fs = parseFloat(cs.fontSize);
        const fw = parseInt(cs.fontWeight, 10) || 400;
        const isLargeText = fs >= 24 || (fs >= 18.66 && fw >= 700);
        const minReq = isLargeText ? 3.0 : 4.5;
        if (ratio < minReq) {
          addFinding(p0, 'G06', `Contrast < ${minReq}:1`, selectorOf(el),
            `ratio=${ratio.toFixed(2)}:1, fontSize=${fs}px`);
        } else if (hasUnscrimmedBgImage && !hasAncestorExempt) {
          addFinding(p1, 'G06', 'Text over CSS background-image lacks gradient/alpha scrim', selectorOf(el),
            'Add a linear-gradient or --ds-scrim overlay behind text');
        }
      }
    }

    // G09: Thin body font-weight (<400) & fractional px font-size
    const fw = parseInt(cs.fontWeight, 10) || 0;
    const fSize = parseFloat(cs.fontSize);
    if (hasDirectText && ['P', 'LI', 'DD', 'BLOCKQUOTE'].includes(el.tagName) && fSize < 18 && fw > 0 && fw < 400) {
      addFinding(p1, 'G09', 'Body font-weight < 400', selectorOf(el), `font-weight=${fw}`);
    }
    if (hasDirectText && Math.abs(fSize - Math.round(fSize)) > 0.05) {
      addFinding(p1, 'G09', 'Non-integer font-size', selectorOf(el), `font-size=${fSize}px`);
    }

    // G13: Font-size convergence (advisory), min body size (<12px, P1), prose measure (>75ch, P1)
    if (hasDirectText && fSize > 0 && el.tagName !== 'H1') {
      fontSizeSet.add(Math.round(fSize));
    }
    if (['P', 'LI', 'DD', 'BLOCKQUOTE'].includes(el.tagName)) {
      if (hasDirectText && fSize < 12) {
        addFinding(p1, 'G13', 'Body font-size < 12px', selectorOf(el), `font-size=${fSize}px`);
      }
      const proseLen = (el.innerText || '').trim().length;
      if (proseLen >= 80 && !hasAncestorExempt) {
        const maxW = Math.max(760, fSize * 45);
        if (rect.width > maxW) {
          addFinding(p1, 'G13', 'Prose line measure too wide (>75ch)', selectorOf(el),
            `width=${Math.round(rect.width)}px > ${Math.round(maxW)}px`);
        }
      }
    }

    // G14: Border-radius token consistency
    if (rect.width >= 16 && rect.height >= 16) {
      const rad = parseFloat(cs.borderTopLeftRadius) || 0;
      const minDim = Math.min(rect.width, rect.height);
      if (rad >= 1 && rad < minDim / 2 - 1) {
        radiusSet.add(Math.round(rad));
      }
    }

    // G15: AI-cliché decorations
    const bf = cs.backdropFilter || cs.webkitBackdropFilter || '';
    if (bf && bf !== 'none' && /blur\(/i.test(bf) && !hasAncestorExempt) {
      metrics.blurCount += 1;
      if (el.querySelector('table') || (el.innerText || '').trim().length >= 60) {
        addFinding(p1, 'G15', 'Glassmorphism blur over dense text/table', selectorOf(el), bf);
      }
    }
    const bgImg = cs.backgroundImage || '';
    if (/gradient\(/i.test(bgImg) && !hasAncestorExempt) {
      let gpCount = 0;
      for (const gm of bgImg.matchAll(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/gi)) {
        const ok = srgbToOklch(parseFloat(gm[1]), parseFloat(gm[2]), parseFloat(gm[3]));
        if (ok.C > 0.12 && ok.H >= 220 && ok.H <= 320) gpCount += 1;
      }
      if (gpCount >= 2) {
        addFinding(advisory, 'G15', 'AI-cliché blue/purple high-chroma gradient', selectorOf(el), bgImg.slice(0, 90));
      }
    }
    if (['H1', 'H2', 'H3', 'H4', 'BUTTON', 'A'].includes(el.tagName)) {
      const labelTxt = (el.innerText || el.textContent || '').trim();
      if (aiEmojiRe.test(labelTxt)) {
        addFinding(p1, 'G15', 'Emoji used as UI icon in heading/button', selectorOf(el), labelTxt.slice(0, 40));
      }
    }

    // G18 (split cleanly from G16): Card nesting depth > 2
    if (isCardSurface(el)) {
      let depth = 0;
      let cur = el.parentElement;
      while (cur) {
        if (isCardSurface(cur)) depth += 1;
        cur = cur.parentElement;
      }
      if (depth >= 2) {
        addFinding(p1, 'G18', 'Card nesting depth > 2', selectorOf(el), `ancestorCards=${depth}`);
      }
    }

    // G10 & G11: Multi-property duration max > 0.5s, transition-all, font-family count
    const td = maxCssDurationSec(cs.transitionDuration);
    const ad = maxCssDurationSec(cs.animationDuration);
    if (td > 0 || ad > 0) hasAnimations = true;
    if ((td > 0.5 || ad > 0.5) && !el.hasAttribute('data-ds-scroll-narrative')) {
      addFinding(p1, 'G10', 'Motion duration > 0.5s', selectorOf(el), `transitionMax=${td}s, animationMax=${ad}s`);
    }
    if (td > 0 && cs.transitionProperty === 'all') {
      addFinding(p1, 'G11', 'transition-property: all forbidden', selectorOf(el), 'Use explicit transform/opacity/color');
    }
    if (hasDirectText && cs.fontFamily) {
      fontSet.add(cs.fontFamily.split(',')[0].replace(/['"]/g, '').trim().toLowerCase());
    }
  }

  if (!isScoped) {
    metrics.distinctFontSizes = Array.from(fontSizeSet).sort((a, b) => a - b);
    if (fontSizeSet.size > 5) {
      addFinding(advisory, 'G13', 'Too many distinct font sizes (>5, excl. H1)', 'document',
        `sizes=${metrics.distinctFontSizes.join(', ')}px`);
    }
    metrics.distinctRadii = Array.from(radiusSet).sort((a, b) => a - b);
    if (radiusSet.size > 3) {
      addFinding(advisory, 'G14', 'Inconsistent border-radius tokens (>3 distinct non-pill values)', 'document',
        `radii=${metrics.distinctRadii.join(', ')}px`);
    }
    if (metrics.blurCount >= 3) {
      addFinding(advisory, 'G15', 'Excessive backdrop-filter blur (>=3)', 'document', `count=${metrics.blurCount}`);
    }
    if (metrics.darkBands > 1) {
      addFinding(advisory, 'G03', 'Full-width dark bands > 1', 'body', `count=${metrics.darkBands}`);
    }
  }

  // G05, G08 & G19 (WCAG 2.2 2.5.8 Target Size >= 24x24px)
  const ctrlQuery = 'button, a[href], input, select, textarea, [role="button"], [role="switch"]';
  const interactive = isScoped
    ? Array.from(document.querySelectorAll(`${scopeSelector} ${ctrlQuery}`))
    : Array.from(document.querySelectorAll(ctrlQuery));

  if (!isScoped && interactive.length > 0 && !hasFocusVisibleRule) {
    addFinding(p0, 'G05', 'Missing non-empty :focus-visible style rule', 'stylesheet',
      `Found ${interactive.length} interactive controls without visible :focus-visible CSS rule`);
  }
  for (const ctrl of interactive) {
    const cs = getComputedStyle(ctrl);
    if (isHiddenInCurrentPass(ctrl)) continue;
    const text = (ctrl.innerText || ctrl.textContent || '').trim();
    const childAltOrAria = ctrl.querySelector('img[alt]:not([alt=""]), svg[aria-label], [aria-label]');
    const hasSvgTitle = ctrl.querySelector('svg title') && (ctrl.querySelector('svg title').textContent || '').trim();
    const aria = (ctrl.getAttribute('aria-label') || ctrl.getAttribute('aria-labelledby') || ctrl.getAttribute('title') || '').trim();
    const hasLabel = ctrl.id && document.querySelector(`label[for="${CSS.escape(ctrl.id)}"]`);
    const placeholder = (ctrl.getAttribute('placeholder') || '').trim();
    if (!text && !aria && !hasLabel && !placeholder && !childAltOrAria && !hasSvgTitle) {
      addFinding(p0, 'G08', 'Interactive control missing accessible name', selectorOf(ctrl), ctrl.outerHTML.slice(0, 80));
    }

    // G19: Standalone interactive target size >= 24x24 CSS px (exempt inline prose links)
    const crect = ctrl.getBoundingClientRect();
    const isInlineProseLink = ctrl.tagName === 'A' && cs.display === 'inline' && Boolean(ctrl.closest('p, li, dd, blockquote, td, figcaption'));
    if (!isInlineProseLink && ctrl.getAttribute('type') !== 'hidden' && crect.width > 0 && crect.height > 0) {
      if (crect.width < 23.5 || crect.height < 23.5) {
        addFinding(p1, 'G19', 'Interactive target size < 24x24px (WCAG 2.2 2.5.8)', selectorOf(ctrl),
          `${Math.round(crect.width)}x${Math.round(crect.height)}px`);
      }
    }
  }

  if (!isScoped && hasAnimations && !hasReducedMotionRule) {
    addFinding(p1, 'G10', 'Missing non-empty @media (prefers-reduced-motion: reduce)', 'stylesheet',
      'Animations/transitions present without active reduced-motion rules');
  }

  if (!isScoped) {
    metrics.fontFamilies = Array.from(fontSet);
    if (metrics.fontFamilies.length > 2) {
      addFinding(p1, 'G11', 'Font families > 2', 'document', `families=${metrics.fontFamilies.join(', ')}`);
    }
    // G20: Display font real-load check (catch silent fallback to system fonts like Georgia/Segoe UI)
    const h1El = document.querySelector('h1');
    if (h1El) {
      const h1FamRaw = (getComputedStyle(h1El).fontFamily || '').split(',')[0].replace(/['"]/g, '').trim();
      const genericOrSystem = /^(?:sans-serif|serif|monospace|system-ui|ui-sans-serif|ui-monospace|segoe ui|arial|pingfang sc|microsoft yahei|georgia|times new roman)$/i;
      if (h1FamRaw && !genericOrSystem.test(h1FamRaw)) {
        let loaded = false;
        if (document.fonts) {
          for (const f of document.fonts) {
            if (f.family.replace(/['"]/g, '').trim().toLowerCase() === h1FamRaw.toLowerCase() && f.status === 'loaded') {
              loaded = true;
              break;
            }
          }
        }
        if (!loaded) {
          try {
            const c = document.createElement('canvas').getContext('2d');
            c.font = '72px monospace';
            const baseW = c.measureText('HMWQ0123456789').width;
            c.font = `72px "${h1FamRaw}", monospace`;
            const testW = c.measureText('HMWQ0123456789').width;
            if (Math.abs(testW - baseW) > 1.5) loaded = true;
          } catch {}
        }
        metrics.displayFontLoaded = { family: h1FamRaw, loaded };
        if (!loaded) {
          addFinding(p1, 'G20', 'Primary display font not loaded (silent fallback to system font)', 'h1', `declared="${h1FamRaw}"`);
        }
      }
    }
  }

  // G12: Dialog overscroll-behavior & table/KPI tabular-nums
  const dlgs = isScoped ? document.querySelectorAll(scopeSelector) : document.querySelectorAll('dialog, [role="dialog"]');
  for (const dlg of dlgs) {
    if (dlg.tagName !== 'DIALOG' && dlg.getAttribute('role') !== 'dialog') continue;
    const cs = getComputedStyle(dlg);
    if (cs.overscrollBehavior !== 'contain') {
      addFinding(p1, 'G12', 'Dialog missing overscroll-behavior: contain', selectorOf(dlg), cs.overscrollBehavior);
    }
  }
  const tbls = isScoped ? document.querySelectorAll(`${scopeSelector} table`) : document.querySelectorAll('table');
  for (const tbl of tbls) {
    const cs = getComputedStyle(tbl);
    if (!cs.fontVariantNumeric.includes('tabular-nums')) {
      addFinding(p1, 'G12', 'Table missing font-variant-numeric: tabular-nums', selectorOf(tbl), cs.fontVariantNumeric);
    }
  }
  const metricEls = isScoped ? document.querySelectorAll(`${scopeSelector} .kpi, ${scopeSelector} [data-ds-metric]`) : document.querySelectorAll('.kpi, [data-ds-metric]');
  for (const metric of metricEls) {
    const cs = getComputedStyle(metric);
    if (cs.display === 'none' || cs.visibility === 'hidden') continue;
    if (!cs.fontVariantNumeric.includes('tabular-nums')) {
      addFinding(p1, 'G12', 'KPI metric missing font-variant-numeric: tabular-nums', selectorOf(metric), cs.fontVariantNumeric);
    }
  }

  // G16: Image aspect ratio distortion guard (P0)
  const imgs = isScoped ? document.querySelectorAll(`${scopeSelector} img`) : document.querySelectorAll('img');
  for (const img of imgs) {
    const ics = getComputedStyle(img);
    if (ics.display === 'none' || ics.visibility === 'hidden') continue;
    const ir = img.getBoundingClientRect();
    if (img.complete && img.naturalWidth > 0 && img.naturalHeight > 0 && ir.width > 0 && ir.height > 0
        && ics.objectFit !== 'cover' && ics.objectFit !== 'contain') {
      const natRatio = img.naturalWidth / img.naturalHeight;
      const renRatio = ir.width / ir.height;
      const diff = Math.abs(natRatio - renRatio) / Math.max(natRatio, renRatio);
      if (diff > 0.15) {
        addFinding(p0, 'G16', 'Image aspect ratio distorted (>15%)', selectorOf(img),
          `natural=${img.naturalWidth}x${img.naturalHeight}, rendered=${Math.round(ir.width)}x${Math.round(ir.height)}`);
      }
    }
  }

  // G17: Form input font-size >= 16px
  const fieldQuery = 'input:not([type="checkbox"]):not([type="radio"]):not([type="hidden"]):not([type="range"]):not([type="button"]):not([type="submit"]), textarea, select';
  const fields = isScoped ? document.querySelectorAll(`${scopeSelector} ${fieldQuery}`) : document.querySelectorAll(fieldQuery);
  for (const field of fields) {
    const fcs = getComputedStyle(field);
    if (isHiddenInCurrentPass(field)) continue;
    const fsz = parseFloat(fcs.fontSize);
    if (fsz > 0 && fsz < 16) {
      addFinding(p1, 'G17', 'Form input font-size < 16px (triggers iOS auto-zoom)', selectorOf(field), `font-size=${fsz}px`);
    }
  }

  return {
    verdict: p0.length === 0 ? 'PASS' : 'FAIL',
    p0,
    p1,
    advisory,
    metrics,
  };
}

// ---------------------------------------------------------------------------
// 2. Static HTML/CSS fallback analyzer (v3.1: culori + var(--ds-*) + fixes)
// ---------------------------------------------------------------------------
function hexToRgb(hex) {
  let h = hex.replace('#', '').trim();
  if (h.length === 3 || h.length === 4) {
    h = h.slice(0, 3).split('').map((c) => c + c).join('');
  } else if (h.length === 8) {
    h = h.slice(0, 6);
  }
  if (h.length !== 6) return null;
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}

function srgbToOklchStatic(r255, g255, b255) {
  const toLin = (c) => {
    const v = c / 255;
    return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  const r = toLin(r255), g = toLin(g255), b = toLin(b255);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s;
  const a = 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s;
  const b_ = 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s;
  const C = Math.hypot(a, b_);
  let H = (Math.atan2(b_, a) * 180) / Math.PI;
  if (H < 0) H += 360;
  return { L, C, H };
}

function relLum(r, g, b) {
  const f = (c) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}

function resolveStaticCssVars(raw, tokenMap, depth = 0) {
  if (!raw || depth > 6) return raw;
  return raw.replace(/var\(\s*(--[a-z0-9-]+)(?:\s*,\s*([^)]+))?\s*\)/gi, (_, name, fb) => {
    const hit = tokenMap.get(name);
    if (hit !== undefined) return resolveStaticCssVars(hit, tokenMap, depth + 1);
    return fb ? resolveStaticCssVars(fb.trim(), tokenMap, depth + 1) : '';
  });
}

function parseStaticColor(raw, tokenMap) {
  const resolved = resolveStaticCssVars(String(raw || '').trim(), tokenMap);
  if (!resolved) return null;
  if (culoriMod) {
    try {
      const parsed = culoriMod.parse(resolved);
      if (parsed) {
        const toRgb = culoriMod.converter('rgb');
        const toOk = culoriMod.converter('oklch');
        const rgb = toRgb(parsed);
        const ok = toOk(parsed);
        return {
          rgb: [Math.round((rgb.r ?? 0) * 255), Math.round((rgb.g ?? 0) * 255), Math.round((rgb.b ?? 0) * 255)],
          alpha: parsed.alpha ?? 1,
          oklch: { L: ok.l ?? 0, C: ok.c ?? 0, H: ok.h ?? 0 }
        };
      }
    } catch {
      // fall through to manual parsers
    }
  }
  const hexMatch = resolved.match(/#[0-9a-f]{3,8}/i);
  if (hexMatch) {
    const rgb = hexToRgb(hexMatch[0]);
    if (rgb) return { rgb, alpha: 1, oklch: srgbToOklchStatic(rgb[0], rgb[1], rgb[2]) };
  }
  const okMatch = resolved.match(/oklch\(\s*([\d.]+)(%?)\s+([\d.]+)\s+([\d.]+)/i);
  if (okMatch) {
    let L = parseFloat(okMatch[1]);
    if (okMatch[2] === '%') L /= 100;
    return { rgb: null, alpha: 1, oklch: { L, C: parseFloat(okMatch[3]), H: parseFloat(okMatch[4]) } };
  }
  return null;
}

function runStaticAudit(html, opts = {}) {
  const p0 = [];
  const p1 = [];
  const advisory = [];
  const offlineMode = Boolean(opts && opts.offline);
  const strictTokens = Boolean(opts && opts.strictTokens);
  const fontTarget = offlineMode ? p0 : advisory;
  const metrics = {
    mode: 'static-fallback',
    culoriEnabled: Boolean(culoriMod),
    declaredTokens: {},
    deliberateBreaks: [],
    externalFonts: 0,
    hasFocusVisible: false,
    hasReducedMotion: false,
    distinctFontSizes: [],
    distinctRadii: [],
    blurCount: 0,
  };

  const deliberateTags = [];
  for (const m of html.matchAll(/<([a-z0-9-]+)\b([^>]*\bdata-ds-deliberate\s*=\s*["']([^"']*)["'][^>]*)>/gi)) {
    const tag = m[1].toLowerCase();
    const attrs = m[2];
    const reason = (m[3] || '').trim() || '(no reason)';
    const clsMatch = attrs.match(/\bclass\s*=\s*["']([^"']+)["']/i);
    const classes = clsMatch ? clsMatch[1].trim().split(/\s+/).map((c) => '.' + c.toLowerCase()) : [];
    deliberateTags.push({ tag, classes, reason });
    metrics.deliberateBreaks.push({ element: tag + (classes[0] || ''), reason });
  }
  const isStaticDeliberateTarget = (sel) => {
    if (deliberateTags.length === 0) return false;
    const s = sel.toLowerCase();
    return deliberateTags.some((t) => s === t.tag || t.classes.includes(s));
  };

  const styleBlocks = Array.from(html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)).map((m) => m[1]).join('\n');

  // Extract ALL custom properties from :root blocks into tokenMap
  const tokenMap = new Map();
  for (const rm of styleBlocks.matchAll(/:root\s*\{([^}]*)\}/gs)) {
    for (const dm of rm[1].matchAll(/(--[a-z0-9-]+)\s*:\s*([^;]+);/gi)) {
      const cleanVal = dm[2].replace(/\/\*[\s\S]*?\*\//g, '').trim();
      tokenMap.set(dm[1], cleanVal);
      if (dm[1].startsWith('--ds-') && cleanVal && !/^</.test(cleanVal)) {
        metrics.declaredTokens[dm[1]] = cleanVal;
      }
    }
  }

  // G00 Static: Check 9 core --ds-* tokens
  const missingCore = CORE_TOKEN_SLOTS.filter((slot) => !metrics.declaredTokens[slot]);
  if (missingCore.length > 0) {
    const target = strictTokens ? p0 : p1;
    target.push({
      id: 'G00',
      rule: strictTokens ? 'Missing required :root core --ds-* tokens (--strict-tokens)' : 'Missing :root core --ds-* tokens',
      element: ':root',
      detail: `missing(${missingCore.length}/${CORE_TOKEN_SLOTS.length}): ${missingCore.join(', ')}`
    });
  }

  // G04: External fonts
  const fontLinks = html.matchAll(/(?:href|src|@import\s+url)\s*[=(]["']?([^"')\s>]+)["')>]?/gi);
  for (const m of fontLinks) {
    if (/fonts\.googleapis\.com|fonts\.gstatic\.com|use\.typekit\.net|fonts\.bunny\.net/i.test(m[1])) {
      metrics.externalFonts += 1;
      fontTarget.push({ id: 'G04', rule: offlineMode ? 'External font request forbidden (--offline)' : 'External font request (advisory; use --offline to block)', element: 'link/import', detail: m[1] });
    }
  }

  // G01 & G02: Surface colors (supports oklch() and var(--ds-*))
  const bgRules = styleBlocks.matchAll(/(body|main|section|\.hero|\.page)\s*\{([^}]*)\}/gi);
  for (const m of bgRules) {
    const sel = m[1];
    const body = m[2];
    if (isStaticDeliberateTarget(sel)) continue;
    const colorMatch = body.match(/background(?:-color)?\s*:\s*([^;]+);/i);
    if (!colorMatch) continue;
    const parsed = parseStaticColor(colorMatch[1], tokenMap);
    if (!parsed) continue;
    const ok = parsed.oklch;
    if (ok.C > 0.02 && (sel === 'body' || ok.L >= 0.35)) {
      advisory.push({ id: 'G01', rule: 'Surface OKLCH chroma C > 0.02', element: sel, detail: `${colorMatch[1].trim()} -> C=${ok.C.toFixed(4)}` });
    }
    if (ok.C > 0.015 && ok.H >= 70 && ok.H <= 170) {
      advisory.push({ id: 'G02', rule: 'Green/Yellow surface hue advisory', element: sel, detail: `H=${ok.H.toFixed(1)}°, C=${ok.C.toFixed(4)}` });
    }
  }

  // G03: Dark bands
  const darkBandMatches = styleBlocks.match(/background(?:-color)?\s*:\s*#(?:0[0-9a-f]{5}|1[0-9a-f]{5}|2[0-9a-f]{5})/gi) || [];
  if (darkBandMatches.length > 2) {
    advisory.push({ id: 'G03', rule: 'Potential multiple dark bands (>1)', element: 'css', detail: `Found ${darkBandMatches.length} dark backgrounds` });
  }

  // G05: Non-empty :focus-visible rule
  const hasInteractive = /<(?:button|input|select|textarea)\b|<a\s+[^>]*href=|role=["']button["']/i.test(html);
  for (const rm of styleBlocks.matchAll(/([^{}]*:focus-visible[^{}]*)\{([^}]*)\}/gi)) {
    const body = rm[2].replace(/\/\*[\s\S]*?\*\//g, '').trim();
    if (body && !/^(?:outline\s*:\s*(?:none|0)(?:\s*!important)?\s*;?\s*)+$/i.test(body)) {
      metrics.hasFocusVisible = true;
      break;
    }
  }
  if (hasInteractive && !metrics.hasFocusVisible) {
    p0.push({ id: 'G05', rule: 'Missing non-empty :focus-visible rule', element: 'stylesheet', detail: 'Interactive controls present without visible :focus-visible rule' });
  }

  // G06: Static contrast check supporting hex, oklch(), and var(--ds-*)
  for (const m of styleBlocks.matchAll(/([^{}]+)\{([^}]+)\}/g)) {
    const sel = m[1].trim();
    const block = m[2];
    const fgDecl = block.match(/(?:^|;|\s)color\s*:\s*([^;]+);/i);
    const bgDecl = block.match(/background(?:-color)?\s*:\s*([^;]+);/i);
    if (fgDecl && bgDecl) {
      const fgC = parseStaticColor(fgDecl[1], tokenMap);
      const bgC = parseStaticColor(bgDecl[1], tokenMap);
      if (fgC && fgC.rgb && bgC && bgC.rgb && fgC.alpha > 0.2 && bgC.alpha > 0.5) {
        const l1 = relLum(fgC.rgb[0], fgC.rgb[1], fgC.rgb[2]);
        const l2 = relLum(bgC.rgb[0], bgC.rgb[1], bgC.rgb[2]);
        const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
        if (ratio < 4.5) {
          p0.push({ id: 'G06', rule: 'Contrast < 4.5:1', element: sel, detail: `${fgDecl[1].trim()} on ${bgDecl[1].trim()} = ${ratio.toFixed(2)}:1` });
        }
      }
    }
  }

  // G08: Icon/empty buttons (WU-10: respect inner img[alt], svg[aria-label], <title>)
  for (const m of html.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/gi)) {
    const attrs = m[1];
    const rawInner = m[2];
    const textInner = rawInner.replace(/<[^>]+>/g, '').trim();
    const hasInnerAlt = /<img\b[^>]*\balt\s*=\s*["'][^"']+["']/i.test(rawInner);
    const hasInnerAria = /<svg\b[^>]*\baria-label\s*=\s*["'][^"']+["']/i.test(rawInner) || /<title\b[^>]*>[^<]+<\/title>/i.test(rawInner);
    if (!textInner && !hasInnerAlt && !hasInnerAria && !/aria-label\s*=|aria-labelledby\s*=|title\s*=/i.test(attrs)) {
      p0.push({ id: 'G08', rule: 'Button missing accessible name', element: 'button', detail: `<button${attrs}>` });
    }
  }

  // G09: Thin font-weight & fractional px font-size
  for (const m of styleBlocks.matchAll(/font-weight\s*:\s*(100|200|300)\b/gi)) {
    p1.push({ id: 'G09', rule: 'Thin font-weight (<400)', element: 'css', detail: m[0] });
  }
  for (const m of styleBlocks.matchAll(/font-size\s*:\s*(\d+\.\d+)px/gi)) {
    p1.push({ id: 'G09', rule: 'Non-integer font-size', element: 'css', detail: m[0] });
  }

  // G10: Multi-property duration & non-empty prefers-reduced-motion
  let hasMotion = false;
  for (const m of styleBlocks.matchAll(/(?:transition|animation)(?:-duration)?\s*:\s*([^;{}]+)/gi)) {
    const declVal = m[1];
    if (/transition-property/i.test(m[0])) continue;
    for (const dm of declVal.matchAll(/(\d*\.?\d+)(ms|s)\b/gi)) {
      hasMotion = true;
      const sec = dm[2].toLowerCase() === 'ms' ? parseFloat(dm[1]) / 1000 : parseFloat(dm[1]);
      if (sec > 0.5) {
        p1.push({ id: 'G10', rule: 'Motion duration > 0.5s', element: 'css', detail: m[0].trim().slice(0, 80) });
        break;
      }
    }
  }
  for (const rm of styleBlocks.matchAll(/@media\s*\([^)]*prefers-reduced-motion[^)]*\)\s*\{([\s\S]*?\})\s*\}/gi)) {
    if (rm[1].replace(/\/\*[\s\S]*?\*\//g, '').trim().length > 0) {
      metrics.hasReducedMotion = true;
      break;
    }
  }
  if (!metrics.hasReducedMotion) {
    // Fallback for nested single-line rule inside @media prefers-reduced-motion
    const rmFallback = styleBlocks.match(/@media\s*\([^)]*prefers-reduced-motion[^)]*\)\s*\{([^@]*\{[^}]+\}[^}]*)\}/i);
    if (rmFallback && rmFallback[1].trim().length > 0) metrics.hasReducedMotion = true;
  }
  if (hasMotion && !metrics.hasReducedMotion) {
    p1.push({ id: 'G10', rule: 'Missing non-empty @media (prefers-reduced-motion: reduce)', element: 'css', detail: 'Motion rules present without active reduced-motion rules' });
  }

  // G11: transition: all
  if (/transition(?:-property)?\s*:\s*all\b/i.test(styleBlocks)) {
    p1.push({ id: 'G11', rule: 'transition-property: all forbidden', element: 'css', detail: 'Use explicit transform/opacity/color' });
  }

  // G12 static: Table/KPI/dialog
  if (/(?:<table\b|class\s*=\s*["'][^"']*\bkpi\b|data-ds-metric\b)/i.test(html) && !/tabular-nums/i.test(styleBlocks)) {
    p1.push({ id: 'G12', rule: 'Table/KPI missing font-variant-numeric: tabular-nums', element: 'css', detail: 'table/.kpi/[data-ds-metric] found without tabular-nums' });
  }

  // G13 static
  const staticFontSizes = new Set();
  for (const m of styleBlocks.matchAll(/font-size\s*:\s*(\d+(?:\.\d+)?)px/gi)) {
    const sz = Math.round(parseFloat(m[1]));
    if (sz > 0) staticFontSizes.add(sz);
    if (parseFloat(m[1]) < 12) {
      p1.push({ id: 'G13', rule: 'Font-size < 12px', element: 'css', detail: m[0] });
    }
  }
  metrics.distinctFontSizes = Array.from(staticFontSizes).sort((a, b) => a - b);
  if (staticFontSizes.size > 6) {
    advisory.push({ id: 'G13', rule: 'Too many distinct font sizes (>6 in CSS)', element: 'css', detail: `sizes=${metrics.distinctFontSizes.join(', ')}px` });
  }

  // G14 static
  const staticRadii = new Set();
  for (const m of styleBlocks.matchAll(/border-radius\s*:\s*(\d+(?:\.\d+)?)px/gi)) {
    const r = Math.round(parseFloat(m[1]));
    if (r >= 1 && r < 999) staticRadii.add(r);
  }
  metrics.distinctRadii = Array.from(staticRadii).sort((a, b) => a - b);
  if (staticRadii.size > 3) {
    advisory.push({ id: 'G14', rule: 'Inconsistent border-radius tokens (>3 distinct non-pill values)', element: 'css', detail: `radii=${metrics.distinctRadii.join(', ')}px` });
  }

  // G15 static
  let staticBlurCount = 0;
  for (const rm of styleBlocks.matchAll(/([^{}]+)\{([^}]+)\}/g)) {
    const sel = rm[1].trim();
    const block = rm[2];
    if (isStaticDeliberateTarget(sel)) continue;
    const bm = block.match(/backdrop-filter\s*:\s*[^;]*blur\(/gi);
    if (bm) staticBlurCount += bm.length;
    for (const gm of block.matchAll(/gradient\(([^;{}]+)\)/gi)) {
      let gpCount = 0;
      for (const hm of gm[1].matchAll(/#[0-9a-f]{3,8}/gi)) {
        const rgb = hexToRgb(hm[0]);
        if (rgb) {
          const ok = srgbToOklchStatic(rgb[0], rgb[1], rgb[2]);
          if (ok.C > 0.12 && ok.H >= 220 && ok.H <= 320) gpCount += 1;
        }
      }
      if (gpCount >= 2) {
        advisory.push({ id: 'G15', rule: 'AI-cliché blue/purple high-chroma gradient', element: sel, detail: gm[0].slice(0, 80) });
      }
    }
  }
  metrics.blurCount = staticBlurCount;
  if (metrics.blurCount >= 3) {
    advisory.push({ id: 'G15', rule: 'Excessive backdrop-filter blur (>=3)', element: 'css', detail: `count=${metrics.blurCount}` });
  }
  const staticEmojiRe = /[\u{1F680}\u{1F4A1}\u{26A1}\u{2728}\u{1F3AF}\u{1F525}\u{1F4C8}\u{1F4CA}\u{1F916}\u{1F31F}\u{1F48E}\u{1F389}]/u;
  for (const tm of html.matchAll(/<(h[1-4]|button|a)\b[^>]*>([\s\S]*?)<\/\1>/gi)) {
    const innerTxt = tm[2].replace(/<[^>]+>/g, '').trim();
    if (staticEmojiRe.test(innerTxt)) {
      p1.push({ id: 'G15', rule: 'Emoji used as UI icon in heading/button', element: tm[1].toLowerCase(), detail: innerTxt.slice(0, 40) });
    }
  }

  // G16 static: Per-image check for fixed width+height without object-fit or height:auto
  const globalImgSafe = /(?:^|\s|,)img(?:\s*:not\([^)]+\))?\s*\{[^}]*(?:object-fit\s*:|height\s*:\s*auto)/i.test(styleBlocks);
  const safeSelectors = new Set();
  for (const rm of styleBlocks.matchAll(/([^{}]+)\{([^}]+)\}/g)) {
    if (/object-fit\s*:|height\s*:\s*auto/i.test(rm[2])) {
      for (const part of rm[1].split(',')) safeSelectors.add(part.trim());
    }
  }
  if (!globalImgSafe) {
    for (const im of html.matchAll(/<img\b([^>]*)>/gi)) {
      const attrs = im[1];
      if (!(/\bwidth\s*=/i.test(attrs) && /\bheight\s*=/i.test(attrs))) continue;
      if (/object-fit\s*:|height\s*:\s*auto/i.test(attrs)) continue;
      const clsMatch = attrs.match(/\bclass\s*=\s*["']([^"']+)["']/i);
      const idMatch = attrs.match(/\bid\s*=\s*["']([^"']+)["']/i);
      const tokens = [
        ...(clsMatch ? clsMatch[1].trim().split(/\s+/).map((c) => `.${c}`) : []),
        ...(idMatch ? [`#${idMatch[1].trim()}`] : [])
      ];
      const matchedSafe = tokens.some((tk) => Array.from(safeSelectors).some((sel) => sel.includes(tk)));
      if (!matchedSafe) {
        p1.push({ id: 'G16', rule: 'Image fixed width/height without object-fit or height:auto (verify ratio in Playwright)', element: 'img', detail: attrs.trim().slice(0, 80) });
      }
    }
  }

  // G17 static: Form input font-size < 16px
  const hasTextInput = /<(?:textarea|select)\b|<input\b(?![^>]*type\s*=\s*["'](?:checkbox|radio|hidden|range|button|submit)["'])/i.test(html);
  if (hasTextInput) {
    for (const rm of styleBlocks.matchAll(/([^{}]+)\{([^}]+)\}/g)) {
      const sel = rm[1].trim();
      const block = rm[2];
      if (/(?:input|textarea|select)/i.test(sel)) {
        const fsm = block.match(/font-size\s*:\s*(\d+(?:\.\d+)?)px/i);
        if (fsm && parseFloat(fsm[1]) < 16) {
          p1.push({ id: 'G17', rule: 'Form input font-size < 16px (triggers iOS auto-zoom)', element: sel, detail: fsm[0] });
        }
      }
    }
  }

  return {
    verdict: p0.length === 0 ? 'PASS' : 'FAIL',
    p0,
    p1,
    advisory,
    metrics,
  };
}

// ---------------------------------------------------------------------------
// 3. Playwright deep probes: Real Tab G05, Hidden Overlays, Dark Mode
// ---------------------------------------------------------------------------
async function probeKeyboardTabFocus(page, vpRes) {
  const prepCount = await page.evaluate(() => {
    const sel = 'button, a[href], input:not([type="hidden"]), select, textarea, [role="button"], [tabindex="0"]';
    const els = Array.from(document.querySelectorAll(sel));
    window.__dsTabSnap = {};
    let idx = 0;
    const snapOf = (node) => {
      if (!node || node.nodeType !== 1) return null;
      const cs = getComputedStyle(node);
      return {
        outlineStyle: cs.outlineStyle,
        outlineWidth: cs.outlineWidth,
        outlineColor: cs.outlineColor,
        boxShadow: cs.boxShadow,
        borderTopColor: cs.borderTopColor,
        borderTopWidth: cs.borderTopWidth,
        backgroundColor: cs.backgroundColor,
      };
    };
    for (const el of els) {
      const cs = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      if (cs.display === 'none' || cs.visibility === 'hidden' || el.disabled || r.width === 0 || r.height === 0) continue;
      if (idx >= 12) break;
      const tid = String(idx++);
      el.setAttribute('data-ds-tid', tid);
      window.__dsTabSnap[tid] = {
        self: snapOf(el),
        p1: snapOf(el.parentElement),
        p2: snapOf(el.parentElement ? el.parentElement.parentElement : null)
      };
    }
    if (document.activeElement && document.activeElement !== document.body && document.activeElement.blur) {
      document.activeElement.blur();
    }
    return idx;
  });

  if (!prepCount) return;

  const testedTids = new Set();
  for (let step = 0; step < Math.min(8, prepCount * 2) && testedTids.size < 3; step++) {
    await page.keyboard.press('Tab');
    const probe = await page.evaluate(() => {
      const ae = document.activeElement;
      if (!ae || ae === document.body || ae === document.documentElement) return null;
      const tid = ae.getAttribute('data-ds-tid');
      if (!tid || !window.__dsTabSnap || !window.__dsTabSnap[tid]) return null;
      const snapOf = (node) => {
        if (!node || node.nodeType !== 1) return null;
        const cs = getComputedStyle(node);
        return {
          outlineStyle: cs.outlineStyle,
          outlineWidth: cs.outlineWidth,
          outlineColor: cs.outlineColor,
          boxShadow: cs.boxShadow,
          borderTopColor: cs.borderTopColor,
          borderTopWidth: cs.borderTopWidth,
          backgroundColor: cs.backgroundColor,
        };
      };
      const before = window.__dsTabSnap[tid];
      const after = {
        self: snapOf(ae),
        p1: snapOf(ae.parentElement),
        p2: snapOf(ae.parentElement ? ae.parentElement.parentElement : null)
      };
      const diffKey = (b, a) => {
        if (!b || !a) return false;
        const hasVisibleOutline = a.outlineStyle !== 'none' && parseFloat(a.outlineWidth) > 0;
        if (hasVisibleOutline && (a.outlineStyle !== b.outlineStyle || a.outlineWidth !== b.outlineWidth || a.outlineColor !== b.outlineColor)) return true;
        if (a.boxShadow !== b.boxShadow && a.boxShadow !== 'none') return true;
        if (a.borderTopColor !== b.borderTopColor || a.borderTopWidth !== b.borderTopWidth) return true;
        if (a.backgroundColor !== b.backgroundColor) return true;
        return false;
      };
      const changed = diffKey(before.self, after.self) || diffKey(before.p1, after.p1) || diffKey(before.p2, after.p2);
      const tag = ae.tagName.toLowerCase() + (ae.id ? `#${ae.id}` : '');
      return { tid, tag, changed, outline: `${after.self.outlineStyle} ${after.self.outlineWidth}` };
    });
    if (probe && !testedTids.has(probe.tid)) {
      testedTids.add(probe.tid);
      if (!probe.changed) {
        vpRes.p0.push({
          id: 'G05',
          rule: 'Keyboard Tab focus produced no visible indicator',
          element: probe.tag,
          detail: `Tab focus unchanged (outline=${probe.outline})`
        });
      }
    }
  }

  await page.evaluate(() => {
    for (const el of document.querySelectorAll('[data-ds-tid]')) el.removeAttribute('data-ds-tid');
    delete window.__dsTabSnap;
  });
  vpRes.metrics.keyboardTabTested = testedTids.size;
}

async function scanHiddenOverlays(page, vpRes, opts) {
  const hiddenCount = await page.evaluate(() => {
    const targets = Array.from(document.querySelectorAll('dialog:not([open]), [popover]'));
    let opened = 0;
    for (const el of targets) {
      if (el.tagName === 'DIALOG' && !el.hasAttribute('open')) {
        el.setAttribute('data-ds-probe-open', '1');
        try { el.showModal(); } catch { el.setAttribute('open', ''); }
        opened++;
      } else if (el.hasAttribute('popover') && !el.matches(':popover-open')) {
        el.setAttribute('data-ds-probe-open', '1');
        try { el.showPopover(); } catch { el.style.display = 'block'; el.setAttribute('data-ds-probe-style', '1'); }
        opened++;
      }
      if (opened >= 8) break;
    }
    return opened;
  });

  if (hiddenCount > 0) {
    await page.waitForTimeout(220);
    const overlayRes = await page.evaluate(runDesignGateInPage, { ...opts, scopeSelector: '[data-ds-probe-open="1"]' });
    const mergeUnique = (dest, src) => {
      for (const f of src) {
        const key = `${f.id}|${f.rule}|${f.element}`;
        if (!dest.some((d) => `${d.id}|${d.rule}|${d.element}` === key)) {
          dest.push({ ...f, element: `${f.element} [hidden-overlay]` });
        }
      }
    };
    mergeUnique(vpRes.p0, overlayRes.p0);
    mergeUnique(vpRes.p1, overlayRes.p1);
    mergeUnique(vpRes.advisory, overlayRes.advisory);

    await page.evaluate(() => {
      for (const el of document.querySelectorAll('[data-ds-probe-open]')) {
        if (el.tagName === 'DIALOG') {
          try { el.close(); } catch { el.removeAttribute('open'); }
        } else if (el.hasAttribute('popover')) {
          try { el.hidePopover(); } catch {}
          if (el.hasAttribute('data-ds-probe-style')) {
            el.style.display = '';
            el.removeAttribute('data-ds-probe-style');
          }
        }
        el.removeAttribute('data-ds-probe-open');
      }
    });
  }
  vpRes.metrics.scannedHiddenOverlays = hiddenCount;
}

async function scanDarkModeContrast(page, vpRes, opts) {
  if (!vpRes.metrics.hasDarkStyles) return;
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.evaluate(() => {
    document.documentElement.setAttribute('data-ds-prev-theme', document.documentElement.getAttribute('data-theme') || '');
    document.documentElement.setAttribute('data-theme', 'dark');
    document.documentElement.classList.add('dark');
  });
  await page.waitForTimeout(80);
  const darkRes = await page.evaluate(runDesignGateInPage, opts);
  for (const f of darkRes.p0) {
    const key = `${f.id}|${f.rule}|${f.element}`;
    if (!vpRes.p0.some((d) => `${d.id}|${d.rule}|${d.element}` === key)) {
      vpRes.p0.push({ ...f, element: `${f.element} [dark-mode]` });
    }
  }
  vpRes.metrics.darkModeScanned = true;
  await page.emulateMedia({ colorScheme: 'light' });
  await page.evaluate(() => {
    const prev = document.documentElement.getAttribute('data-ds-prev-theme');
    if (prev) document.documentElement.setAttribute('data-theme', prev);
    else document.documentElement.removeAttribute('data-theme');
    document.documentElement.removeAttribute('data-ds-prev-theme');
    document.documentElement.classList.remove('dark');
  });
}

// ---------------------------------------------------------------------------
// 4. CLI entry point
// ---------------------------------------------------------------------------
async function main() {
  const args = process.argv.slice(2);
  if (args.length === 0 || args.includes('--help')) {
    console.log('Usage: node tools/design-gate.mjs <file.html|url> [--static|--require-browser] [--offline] [--strict-tokens] [--inject] [--json]');
    process.exit(0);
  }
  const offline = args.includes('--offline');
  const strictTokens = args.includes('--strict-tokens');
  if (args.includes('--inject')) {
    console.log(`(${runDesignGateInPage.toString()})(${JSON.stringify({ offline, strictTokens, tokenSlots: TOKEN_SLOTS })})`);
    process.exit(0);
  }

  const target = args.find((a) => !a.startsWith('--'));
  const forceStatic = args.includes('--static');
  const requireBrowser = args.includes('--require-browser');

  let pw = null;
  if (!forceStatic) {
    const tryLoad = (id) => {
      try { return id ? require(id) : null; } catch { return null; }
    };
    pw = tryLoad('playwright')
      || tryLoad(process.env.PLAYWRIGHT_PATH)
      || tryLoad(process.env.APPDATA ? path.join(process.env.APPDATA, 'npm', 'node_modules', 'playwright') : null)
      || tryLoad(path.join(path.dirname(process.execPath), 'node_modules', 'playwright'));
    if (!pw) {
      try {
        const globalRoot = execSync('npm root -g', { encoding: 'utf8' }).trim();
        pw = tryLoad(path.join(globalRoot, 'playwright'));
      } catch { pw = null; }
    }
  }

  let browser;
  if (pw && target) {
    try {
      browser = await pw.chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined });
    } catch (error) {
      if (requireBrowser || process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH ||
          !fs.existsSync(target) || !error.message.includes("Executable doesn't exist")) throw error;
      console.error('Chromium 未安装，使用静态校验。完整浏览器验收请运行 npx playwright install chromium。');
    }
  }
  if (requireBrowser && !browser) {
    console.error('浏览器验收要求 Playwright 和 Chromium。');
    process.exitCode = 2;
    return;
  }
  if (browser) {
    const url = /^https?:\/\//i.test(target) ? target : pathToFileURL(path.resolve(target)).href;
    try {
      const results = {};
      for (const vp of [{ name: 'desktop', width: 1440, height: 900 }, { name: 'mobile', width: 390, height: 844 }]) {
        const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height } });
        await page.goto(url, { waitUntil: 'networkidle' });
        const evalOpts = { offline, strictTokens, tokenSlots: TOKEN_SLOTS };
        const res = await page.evaluate(runDesignGateInPage, evalOpts);
        await probeKeyboardTabFocus(page, res);
        await scanHiddenOverlays(page, res, evalOpts);
        if (vp.name === 'desktop') {
          await scanDarkModeContrast(page, res, evalOpts);
        }
        res.verdict = res.p0.length === 0 ? 'PASS' : 'FAIL';
        results[vp.name] = res;
        await page.close();
      }
      const overallPass = results.desktop.verdict === 'PASS' && results.mobile.verdict === 'PASS';
      console.log(JSON.stringify({ mode: 'playwright', verdict: overallPass ? 'PASS' : 'FAIL', results }, null, 2));
      process.exitCode = overallPass ? 0 : 1;
    } finally {
      await browser.close();
    }
  } else {
    if (!target || !fs.existsSync(target)) {
      console.error(`Error: File not found: ${target}`);
      process.exit(2);
    }
    const html = fs.readFileSync(target, 'utf8');
    const res = runStaticAudit(html, { offline, strictTokens });
    console.log(JSON.stringify(res, null, 2));
    process.exit(res.verdict === 'PASS' ? 0 : 1);
  }
}

const isDirectRun = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
if (isDirectRun) {
  main();
}
