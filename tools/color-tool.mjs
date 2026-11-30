#!/usr/bin/env node
/**
 * LIM DESIGN 确定性色彩与潘通匹配工具（color-tool.mjs v3.1，基于 culori）
 * 输出对齐 contract 与 design-gate.mjs 的双层 15-Token `:root` OKLCH 语义接口（9 核心 + 6 状态）。
 * 用法：
 *   node tools/color-tool.mjs --inspect "#3F88F8" [--json]
 *   node tools/color-tool.mjs --contrast "#101820" "#F4F5F0" [--json]
 *   node tools/color-tool.mjs --derive "#C8321C" [--mode light|dark|both] [--radius 6px] [--ease "cubic-bezier(0.22, 1, 0.36, 1)"] [--json]
 */
import { converter, differenceCiede2000, formatHex, parse, wcagContrast } from 'culori';

const toOklch = converter('oklch');
const diff2000 = differenceCiede2000();

// 已联网核验的 Pantone Solid Coated (C) / FHI (TCX) 常用基准色表（绝不编造）
const VERIFIED_PANTONE = [
  { code: 'PANTONE 11-0601 TCX', hex: '#F4F5F0', note: 'Bright White / 现代石白' },
  { code: 'PANTONE 663 C', hex: '#E6E2E5', note: '柔和浅灰白' },
  { code: 'PANTONE 7541 C', hex: '#D9E0E3', note: '冷白灰' },
  { code: 'PANTONE Cool Gray 1 C', hex: '#D9D9D6', note: '浅冷灰' },
  { code: 'PANTONE Warm Gray 1 C', hex: '#D7D2CB', note: '浅暖灰' },
  { code: 'PANTONE 7527 C', hex: '#D4D2C4', note: '暖石浅灰' },
  { code: 'PANTONE 427 C', hex: '#D0D3D4', note: '中性浅冷灰' },
  { code: 'PANTONE Cool Gray 6 C', hex: '#A7A8A9', note: '中冷灰' },
  { code: 'PANTONE Warm Gray 8 C', hex: '#8C8279', note: '中暖灰' },
  { code: 'PANTONE Warm Gray 11 C', hex: '#6E6259', note: '深暖灰' },
  { code: 'PANTONE Cool Gray 11 C', hex: '#53565A', note: '深冷灰' },
  { code: 'PANTONE Black 7 C', hex: '#3D3935', note: '暖炭黑' },
  { code: 'PANTONE 426 C', hex: '#25282A', note: '深钢灰' },
  { code: 'PANTONE Neutral Black C', hex: '#222223', note: '中性炭黑' },
  { code: 'PANTONE 419 C', hex: '#212322', note: '墨黑' },
  { code: 'PANTONE 433 C', hex: '#1D252D', note: '深钢蓝炭' },
  { code: 'PANTONE Black 6 C', hex: '#101820', note: '极深冷黑' },
  { code: 'PANTONE 2728 C', hex: '#0047BB', note: '钴蓝' },
  { code: 'PANTONE 285 C', hex: '#0072CE', note: '工程蓝' },
  { code: 'PANTONE 543 C', hex: '#A4C7E2', note: '粉蓝/浅天蓝' },
  { code: 'PANTONE 557 C', hex: '#85B09A', note: '灰绿/鼠尾草绿' },
  { code: 'PANTONE 380 C', hex: '#DBE442', note: '酸黄绿' },
  { code: 'PANTONE 387 C', hex: '#E3E836', note: '信号柠檬黄' },
  { code: 'PANTONE 156 C', hex: '#EFBE7D', note: '柔杏暖黄' },
  { code: 'PANTONE 164 C', hex: '#FF8040', note: '珊瑚橙' },
  { code: 'PANTONE 165 C', hex: '#FF6720', note: '工业安全橙' },
  { code: 'PANTONE 213 C', hex: '#E31C79', note: '抗议电光粉' },
  { code: 'PANTONE 806 C', hex: '#FF3EB5', note: '亮洋红' }
];

const args = process.argv.slice(2);
const opts = {
  inspect: '',
  contrast: [],
  derive: '',
  mode: 'light',
  radius: '6px',
  ease: 'cubic-bezier(0.22, 1, 0.36, 1)',
  json: false
};

for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === '--inspect' && args[i + 1]) opts.inspect = args[++i];
  else if (a === '--contrast' && args[i + 1] && args[i + 2]) opts.contrast = [args[++i], args[++i]];
  else if (a === '--derive' && args[i + 1]) opts.derive = args[++i];
  else if (a === '--mode' && args[i + 1]) opts.mode = args[++i].toLowerCase();
  else if (a === '--radius' && args[i + 1]) opts.radius = args[++i];
  else if (a === '--ease' && args[i + 1]) opts.ease = args[++i];
  else if (a === '--json') opts.json = true;
  else {
    console.error(`Error: 未知或缺失参数 "${a}"`);
    process.exit(1);
  }
}

function fmtOklch(c, alpha = null) {
  const l = (c.l ?? 0).toFixed(3);
  const ch = (c.c ?? 0).toFixed(4);
  const h = (c.h ?? 0).toFixed(1);
  return alpha === null ? `oklch(${l} ${ch} ${h})` : `oklch(${l} ${ch} ${h} / ${alpha})`;
}

function clampToHex(oklchObj) {
  return formatHex({ mode: 'oklch', l: oklchObj.l, c: oklchObj.c, h: oklchObj.h }).toUpperCase();
}

function nearestPantone(hex, top = 3) {
  return VERIFIED_PANTONE
    .map((p) => ({ ...p, deltaE: Number(diff2000(hex, p.hex).toFixed(2)) }))
    .sort((a, b) => a.deltaE - b.deltaE)
    .slice(0, top);
}

function adjustLightnessForContrast(baseOklch, bgHex, targetRatio, dir) {
  let l = baseOklch.l;
  for (let step = 0; step < 90; step++) {
    const candidateHex = clampToHex({ l, c: baseOklch.c, h: baseOklch.h });
    if (wcagContrast(candidateHex, bgHex) >= targetRatio) return candidateHex;
    l = Math.max(0.05, Math.min(0.985, l + dir * 0.015));
  }
  return clampToHex({ l, c: baseOklch.c, h: baseOklch.h });
}

function deriveModeTokens(seedHex, mode, radiusVal, easeVal, includeScalarCore = true) {
  const okSeed = toOklch(seedHex);
  const h = okSeed.h ?? 250;
  const isDark = mode === 'dark';

  // Neutral surface ladder with seed hue affinity and contract C <= 0.02
  const bgPage = clampToHex({ l: isDark ? 0.175 : 0.975, c: 0.006, h });
  const bgSubtle = clampToHex({ l: isDark ? 0.220 : 0.945, c: 0.008, h });
  const bgSurface = clampToHex({ l: isDark ? 0.260 : 0.992, c: 0.004, h });
  const border = adjustLightnessForContrast({ l: isDark ? 0.46 : 0.65, c: 0.012, h }, bgPage, 3.05, isDark ? 1 : -1);
  const textMuted = adjustLightnessForContrast({ l: isDark ? 0.72 : 0.48, c: 0.014, h }, bgPage, 4.6, isDark ? 1 : -1);
  const textPrimary = adjustLightnessForContrast({ l: isDark ? 0.94 : 0.19, c: 0.012, h }, bgPage, 11.0, isDark ? 1 : -1);

  const accent = seedHex.toUpperCase();
  const cWhite = wcagContrast(accent, '#FFFFFF');
  const cInk = wcagContrast(accent, '#09090B');
  const onAccent = cInk >= cWhite ? '#09090B' : '#FFFFFF';
  const accentHover = clampToHex({
    l: Math.max(0.16, Math.min(0.92, (okSeed.l ?? 0.55) + (isDark ? 0.06 : -0.06))),
    c: okSeed.c ?? 0.14,
    h
  });
  const borderSubtle = clampToHex({ l: isDark ? 0.30 : 0.87, c: 0.008, h });
  const danger = adjustLightnessForContrast({ l: isDark ? 0.68 : 0.52, c: 0.19, h: 27 }, bgPage, 4.6, isDark ? 1 : -1);
  const scrimAlpha = isDark ? '0.72' : '0.62';
  const scrimOklch = fmtOklch({ l: 0.14, c: 0.005, h }, scrimAlpha);

  const colorEntries = [
    { layer: 'core', slot: '--ds-bg-page', role: '页面主底 (C<=0.02)', hex: bgPage },
    { layer: 'core', slot: '--ds-bg-subtle', role: '次级微底 (C<=0.02)', hex: bgSubtle },
    { layer: 'core', slot: '--ds-bg-surface', role: '卡片/浮层底 (C<=0.02)', hex: bgSurface },
    { layer: 'core', slot: '--ds-border', role: '控件描边/焦点环 (>=3:1)', hex: border },
    { layer: 'core', slot: '--ds-accent', role: '唯一主强调色', hex: accent },
    { layer: 'core', slot: '--ds-text-muted', role: '次要文字 (>=4.5:1)', hex: textMuted },
    { layer: 'core', slot: '--ds-text-primary', role: '核心正文/标题 (>=7:1)', hex: textPrimary },
    { layer: 'state', slot: '--ds-on-accent', role: '强调色上文字', hex: onAccent, vsHex: accent },
    { layer: 'state', slot: '--ds-accent-hover', role: '强调色悬停态', hex: accentHover },
    { layer: 'state', slot: '--ds-border-subtle', role: '弱分隔发丝线', hex: borderSubtle },
    { layer: 'state', slot: '--ds-danger', role: '唯一错误警示色 (>=4.5:1)', hex: danger }
  ].map((t) => {
    const cleanHex = t.hex.toUpperCase();
    const ok = toOklch(cleanHex);
    const refBg = t.vsHex || bgPage;
    return {
      layer: t.layer,
      slot: t.slot,
      role: t.role,
      value: fmtOklch(ok),
      hex: cleanHex,
      oklch: fmtOklch(ok),
      contrast: Number(wcagContrast(cleanHex, refBg).toFixed(2)),
      contrastRef: t.vsHex ? 'vs --ds-accent' : 'vs --ds-bg-page',
      nearestPantone: nearestPantone(cleanHex, 1)[0]
    };
  });

  const nonHexEntries = [
    ...(includeScalarCore ? [
      { layer: 'core', slot: '--ds-radius-unit', role: '圆角派生基数', value: radiusVal },
      { layer: 'core', slot: '--ds-ease', role: '全站唯一缓动性格', value: easeVal }
    ] : []),
    { layer: 'state', slot: '--ds-scrim', role: '弹窗/压图遮罩', value: scrimOklch },
    { layer: 'state', slot: '--ds-disabled-opacity', role: '统一禁用态透明度', value: '0.5' }
  ];

  const allTokens = [...colorEntries, ...nonHexEntries];
  const lines = [
    ...colorEntries.map((t) => `  ${t.slot}: ${t.value}; /* ${t.hex} | ~${t.nearestPantone.code} (ΔE=${t.nearestPantone.deltaE}) | ${t.contrastRef} ${t.contrast}:1 */`),
    ...nonHexEntries.map((t) => `  ${t.slot}: ${t.value}; /* ${t.role} */`)
  ];

  return { tokens: allTokens, cssLines: lines };
}

if (opts.inspect) {
  const parsed = parse(opts.inspect);
  if (!parsed) { console.error(`Error: 非法颜色 "${opts.inspect}"`); process.exit(1); }
  const hex = formatHex(parsed).toUpperCase();
  const ok = toOklch(parsed);
  const matches = nearestPantone(hex, 3);
  const surfacePass = (ok.c ?? 0) <= 0.02;
  const out = {
    input: opts.inspect,
    hex,
    oklch: fmtOklch(ok),
    chroma: Number((ok.c ?? 0).toFixed(4)),
    surfaceChromaWithinContract: surfacePass,
    nearestPantone: matches,
    verifyHint: matches[0].deltaE > 5 ? 'ΔE > 5，本地基准表无极近色号，写入正式笔记前请联网核验更接近的官方潘通色号' : 'ΔE <= 5，可直接参考匹配'
  };
  if (opts.json) console.log(JSON.stringify(out, null, 2));
  else {
    console.log(`Inspect ${hex} | ${out.oklch} | 底面彩度 C<=0.02: ${surfacePass ? 'PASS' : 'EXCEED'}`);
    console.log('最接近的已核验潘通色号 (CIE ΔE 2000):');
    for (const m of matches) console.log(`  - ${m.code} (${m.hex}, ΔE=${m.deltaE}) — ${m.note}`);
    console.log(`提示: ${out.verifyHint}`);
  }
  process.exit(0);
}

if (opts.contrast.length === 2) {
  const [c1, c2] = opts.contrast;
  if (!parse(c1) || !parse(c2)) { console.error('Error: 非法颜色输入'); process.exit(1); }
  const ratio = Number(wcagContrast(c1, c2).toFixed(2));
  const out = {
    color1: formatHex(parse(c1)).toUpperCase(),
    color2: formatHex(parse(c2)).toUpperCase(),
    ratio,
    passTextAA: ratio >= 4.5,
    passLargeOrUI: ratio >= 3.0
  };
  if (opts.json) console.log(JSON.stringify(out, null, 2));
  else console.log(`WCAG Contrast ${out.color1} vs ${out.color2}: ${ratio}:1 | 正文(>=4.5): ${out.passTextAA ? 'PASS' : 'FAIL'} | 控件/大字(>=3.0): ${out.passLargeOrUI ? 'PASS' : 'FAIL'}`);
  process.exit(0);
}

if (opts.derive) {
  const seed = parse(opts.derive);
  if (!seed) { console.error(`Error: 非法种子色 "${opts.derive}"`); process.exit(1); }
  if (!['light', 'dark', 'both'].includes(opts.mode)) {
    console.error('Error: --mode 仅支持 light、dark 或 both');
    process.exit(1);
  }
  const seedHex = formatHex(seed).toUpperCase();

  if (opts.mode === 'both') {
    const light = deriveModeTokens(seedHex, 'light', opts.radius, opts.ease, true);
    const dark = deriveModeTokens(seedHex, 'dark', opts.radius, opts.ease, false);
    const cssBlock = [
      `:root { /* LIM DESIGN 9+6 Token Block — Light (${seedHex}) */`,
      ...light.cssLines,
      '}',
      '',
      `[data-theme="dark"], .dark { /* Dark Mode Overrides (${seedHex}) */`,
      ...dark.cssLines,
      '}'
    ].join('\n');
    if (opts.json) console.log(JSON.stringify({ mode: 'both', seed: seedHex, light: light.tokens, dark: dark.tokens, cssBlock }, null, 2));
    else console.log(cssBlock);
  } else {
    const res = deriveModeTokens(seedHex, opts.mode, opts.radius, opts.ease, true);
    const cssBlock = [
      `:root { /* LIM DESIGN 9+6 Token Block — ${opts.mode} (${seedHex}) */`,
      ...res.cssLines,
      '}'
    ].join('\n');
    if (opts.json) console.log(JSON.stringify({ mode: opts.mode, seed: seedHex, tokens: res.tokens, cssBlock }, null, 2));
    else console.log(cssBlock);
  }
  process.exit(0);
}

console.log('Usage:\n  node tools/color-tool.mjs --inspect "#3F88F8"\n  node tools/color-tool.mjs --contrast "#101820" "#F4F5F0"\n  node tools/color-tool.mjs --derive "#C8321C" --mode both');
