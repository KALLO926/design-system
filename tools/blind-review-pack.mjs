#!/usr/bin/env node
/**
 * blind-review-pack.mjs — LIM DESIGN v3.1 Automated Blind Review Packager (WU-11 · Gate 5)
 *
 * 解决人工截图与提示词带偏痛点，强制执行 MLLM-as-a-Judge 双盲消偏＋反例锚点校准：
 *   1. 单页验收模式：
 *      node tools/blind-review-pack.mjs --target <index.html|url> [--project <dir>] [--out <dir>] [--json]
 *      - 自动截取 1440×900 首屏（未滚动初始态）+ 按实际步进滚动拼接全页（确保滚动显现区块不呈淡隐误读）+ 390×844 手机首屏
 *   2. 双方向成对比较模式（L1b / L2 切片筛选，消除位置偏见）：
 *      node tools/blind-review-pack.mjs --pair <a.html> <b.html> [--project <dir>] [--out <dir>] [--json]
 *      - 自动生成 (Pair 1: A左 / B右) 与 (Pair 2: B左 / A右) 两张交换对比拼接图
 *   3. 自动抽取项目 PRODUCT.md（核心焦点 / 不及格线 / Anti-Brief）与 contract/anchors/ 反例锚点，
 *      输出零过程上下文的 ≤30 行校准盲审 Prompt 文件（blind-review-prompt.md）。
 */

import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { createRequire } from 'node:module';
import sharp from 'sharp';

const require = createRequire(import.meta.url);
const REPO_ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');

function loadPlaywright() {
  const tryLoad = (id) => {
    try { return id ? require(id) : null; } catch { return null; }
  };
  let pw = tryLoad('playwright')
    || tryLoad(process.env.PLAYWRIGHT_PATH)
    || tryLoad(process.env.APPDATA ? path.join(process.env.APPDATA, 'npm', 'node_modules', 'playwright') : null)
    || tryLoad(path.join(path.dirname(process.execPath), 'node_modules', 'playwright'));
  if (!pw) {
    try {
      const globalRoot = execSync('npm root -g', { encoding: 'utf8' }).trim();
      pw = tryLoad(path.join(globalRoot, 'playwright'));
    } catch { pw = null; }
  }
  return pw;
}

function toUrl(target) {
  return /^https?:\/\//i.test(target) ? target : `file://${path.resolve(target).replace(/\\/g, '/')}`;
}

function extractProjectContext(projectDir) {
  const res = {
    projectDir: projectDir ? path.relative(REPO_ROOT, path.resolve(projectDir)).replace(/\\/g, '/') : '(unspecified)',
    level: 'L1b/L2',
    surface: 'Showcase/Tool',
    heroFocus: '以项目 PRODUCT.md 为准（未自动提取到独立焦点行）',
    failLines: [],
    antiPairs: [],
  };
  if (!projectDir) return res;
  const prdPath = path.join(projectDir, 'PRODUCT.md');
  if (!fs.existsSync(prdPath)) return res;

  const md = fs.readFileSync(prdPath, 'utf8').replace(/\r\n/g, '\n');
  const lvM = md.match(/(?:任务)?(?:级别|分级)\*{0,2}[:：]\s*\*{0,2}`?(L1a|L1b|L2)`?/i);
  if (lvM) res.level = lvM[1].toUpperCase();

  const typeM = md.match(/页面类型\*{0,2}[:：]\s*([^\n]+)/i);
  if (typeM) res.surface = typeM[1].trim();

  const focusM = md.match(/第一眼唯一核心焦点\*{0,2}[:：]\s*([^\n]+)/i);
  if (focusM) res.heroFocus = focusM[1].trim();

  const failSec = md.match(/可判定的不及格线\*{0,2}[:：]([\s\S]*?)(?:\n-\s*\*\*开工前|\n##|$)/);
  if (failSec) {
    res.failLines = failSec[1]
      .split('\n')
      .map((l) => l.replace(/^\s*[-*]\s*/, '').trim())
      .filter((l) => l.length > 0)
      .slice(0, 3);
  }

  const antiSec = md.match(/##\s+7\.[^\n]*\n([\s\S]*?)(?:\n##|$)/);
  const antiSrc = antiSec ? antiSec[1] : md;
  for (const m of antiSrc.matchAll(/^\s*\|\s*([^|\n]+?)\s*\|\s*([^|\n]+?)\s*\|$/gm)) {
    const c1 = m[1].trim();
    const c2 = m[2].trim();
    if (/明确避免|^:?-{2,}:?$/.test(c1)) continue;
    res.antiPairs.push(`${c1} → 改用: ${c2}`);
  }
  return res;
}

function listAntiAnchors() {
  const dir = path.join(REPO_ROOT, 'contract', 'anchors');
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir)
    .filter((f) => /\.(webp|png|jpe?g)$/i.test(f) && /^anti-/i.test(f))
    .sort()
    .map((f) => path.join(dir, f).replace(/\\/g, '/'));
}

async function captureScrollStitchedFull(page, width, vpHeight) {
  const totalHeight = await page.evaluate(() => Math.max(document.documentElement.scrollHeight, document.body.scrollHeight));
  if (totalHeight <= vpHeight) {
    return await page.screenshot({ type: 'png' });
  }
  await page.evaluate(() => {
    for (const el of document.querySelectorAll('header, .site-header, nav')) {
      const pos = getComputedStyle(el).position;
      if (pos === 'sticky' || pos === 'fixed') {
        el.setAttribute('data-ds-prev-pos', pos);
        el.style.position = 'relative';
      }
    }
  });

  const stride = Math.max(200, Math.round(vpHeight * 0.72));
  const overlap = vpHeight - stride;
  const slices = [];
  let y = 0;
  while (y < totalHeight) {
    const remaining = totalHeight - y;
    const targetY = y === 0
      ? 0
      : Math.max(0, Math.min(totalHeight - vpHeight, y - overlap));
    await page.evaluate((pos) => window.scrollTo({ top: pos, behavior: 'instant' }), targetY);
    await page.waitForTimeout(520);
    const buf = await page.screenshot({ type: 'png' });
    const sliceOffsetInVp = y - targetY;
    const takeH = y === 0 ? vpHeight : Math.min(stride, remaining, vpHeight - sliceOffsetInVp);
    const cropped = (sliceOffsetInVp > 0 || takeH < vpHeight)
      ? await sharp(buf).extract({ left: 0, top: sliceOffsetInVp, width, height: takeH }).toBuffer()
      : buf;
    slices.push({ input: cropped, top: y, left: 0 });
    y += takeH;
  }
  await page.evaluate(() => {
    for (const el of document.querySelectorAll('[data-ds-prev-pos]')) {
      el.style.position = el.getAttribute('data-ds-prev-pos');
      el.removeAttribute('data-ds-prev-pos');
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  });
  await page.waitForTimeout(200);
  return await sharp({
    create: { width, height: totalHeight, channels: 4, background: { r: 243, g: 244, b: 246, alpha: 1 } }
  }).composite(slices).png().toBuffer();
}

async function captureSingleTarget(browser, targetUrl, prefix, outDir) {
  // Desktop 1440x900
  const dPage = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await dPage.goto(targetUrl, { waitUntil: 'networkidle' });
  await dPage.waitForTimeout(300);
  const heroPng = path.join(outDir, `${prefix}-desktop-hero.png`);
  await dPage.screenshot({ path: heroPng, type: 'png' });

  const fullBuf = await captureScrollStitchedFull(dPage, 1440, 900);
  const fullPng = path.join(outDir, `${prefix}-desktop-full.png`);
  fs.writeFileSync(fullPng, fullBuf);
  await dPage.close();

  // Mobile 390x844
  const mPage = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await mPage.goto(targetUrl, { waitUntil: 'networkidle' });
  await mPage.waitForTimeout(300);
  const mobilePng = path.join(outDir, `${prefix}-mobile-hero.png`);
  await mPage.screenshot({ path: mobilePng, type: 'png' });
  await mPage.close();

  return { heroPng, fullPng, mobilePng };
}

async function buildSideBySide(leftPng, rightPng, leftLabel, rightLabel, outPath) {
  const lMeta = await sharp(leftPng).metadata();
  const rMeta = await sharp(rightPng).metadata();
  const lw = lMeta.width || 1440;
  const rw = rMeta.width || 1440;
  const lh = lMeta.height || 900;
  const rh = rMeta.height || 900;
  const gap = 32;
  const headerH = 56;
  const totalW = lw + gap + rw;
  const totalH = headerH + Math.max(lh, rh);

  const labelSvg = Buffer.from(`
    <svg width="${totalW}" height="${headerH}">
      <rect width="100%" height="100%" fill="#1A1D22"/>
      <text x="${Math.round(lw / 2)}" y="35" text-anchor="middle" font-family="Segoe UI, Microsoft YaHei, sans-serif" font-size="22" font-weight="700" fill="#FFFFFF">${leftLabel}</text>
      <text x="${lw + gap + Math.round(rw / 2)}" y="35" text-anchor="middle" font-family="Segoe UI, Microsoft YaHei, sans-serif" font-size="22" font-weight="700" fill="#FFFFFF">${rightLabel}</text>
    </svg>
  `);

  await sharp({
    create: { width: totalW, height: totalH, channels: 4, background: { r: 229, g: 233, b: 240, alpha: 1 } }
  }).composite([
    { input: labelSvg, top: 0, left: 0 },
    { input: leftPng, top: headerH, left: 0 },
    { input: rightPng, top: headerH, left: lw + gap },
  ]).png().toFile(outPath);
}

function buildBlindReviewPrompt({ mode, ctx, anchors, files }) {
  const anchorLines = anchors.length
    ? anchors.map((a) => `  - ${a}`).join('\n')
    : '  - （无锚点图，严格按以下禁区文本自查）';
  const failStr = ctx.failLines.length ? ctx.failLines.join('；') : '退化为通用软件模板或跨区几何不一致';
  const avoidStr = ctx.antiPairs.slice(0, 2).join(' ｜ ') || 'AI 墨绿/米黄默认底或同构 3 列卡片';

  if (mode === 'pair') {
    return `# 受控成对盲审指令（严格禁止泄露开发对话与源码）
任务目录：${ctx.projectDir}（级别：${ctx.level} · 语境：${ctx.surface}）
请先独立查看两张交换位置的成对拼图，分别做出一次选择，最后合并判定是否一致性胜出：
- Pair 1（左 A / 右 B）：${files.pairAB.replace(/\\/g, '/')}
- Pair 2（左 B / 右 A）：${files.pairBA.replace(/\\/g, '/')}
- 反例锚点图（严禁踩中以下任一样态）：
${anchorLines}

## 评审标尺（≤30 行校准版，严禁向单一通用风格收敛）
1. 位置消偏验证：Pair 1 与 Pair 2 是否指向同一个物理方案（即一轮选左、互换后选右）？矛盾则判定 INCONCLUSIVE。
2. 第一眼焦点（须命中）：${ctx.heroFocus}
3. 明确避免对比：${avoidStr}
4. 不及格红线（命中即否决）：${failStr}；PPT 横带堆叠、假交互空壳、压图不可读、三轴未实质分化（只换配色不算）。
5. 场景密度匹配：按「${ctx.surface}」评估留白或信息效率，不默认越空越极简越好。
输出格式：仅输出 Pair 1 判断 + Pair 2 判断 + 最终胜出方（A / B / 均退回重做）与 ≤3 条可定位证据。`;
  }

  return `# 受控交付盲审指令（严格禁止接触制作源码与过程对话）
项目：${ctx.projectDir}（级别：${ctx.level} · 语境：${ctx.surface}）
待审默认态真实截图：
- 桌面首屏（1440×900）：${files.heroPng.replace(/\\/g, '/')}
- 桌面全页（实际滚动拼接）：${files.fullPng.replace(/\\/g, '/')}
- 手机首屏（390×844）：${files.mobilePng.replace(/\\/g, '/')}
反例锚点图（仅对照反例防踩坑，勿套单一好图模板）：
${anchorLines}

## 三阶段受控评审标尺（先看图盲读，再核对上方项目基准）
- 第一阶段 · 盲读反推（不看代码先回答）：
  1. 第一眼最先落到哪里？（对照基准：${ctx.heroFocus}，偏离即 FAIL）
  2. 遮住品牌名像什么品类与价格档次？有无套用换皮模板感？
  3. 画面在当前「${ctx.surface}」语境下是否过空（贫瘠）或过杂（喧宾夺主）？
- 第二阶段 · 硬禁区 P0 二值表（对照 anti-*.webp，任一 FAIL 标具体坐标驳回）：
  1. 纸面/复古风、PPT 横带堆叠、无依据墨绿/米黄/蓝紫光晕套路（避坑：${avoidStr}）
  2. 多图几何/光影割裂、压图压视频文字不可读、代码简笔画冒充实体资产、中文单字孤字断行
  3. 不及格线检验：${failStr}
- 第三阶段 · 首屏延续与移动端核对：
  1. 桌面全页下方各幕是否延续首屏工艺档次，有无退化成通用三列卡片？
  2. 390px 手机端是否有字号过小、文字挤撞、水平截断或主重心丢失？
结论格式：先给最终裁决「PASS / FAIL」，后列具体发现证据；无则仅答 PASS 与 3 条盲读观察。`;
}

async function main() {
  const args = process.argv.slice(2);
  if (args.length === 0 || args.includes('--help')) {
    console.log('Usage:\n  node tools/blind-review-pack.mjs --target <file.html> [--project <dir>] [--out <dir>] [--json]\n  node tools/blind-review-pack.mjs --pair <a.html> <b.html> [--project <dir>] [--out <dir>] [--json]');
    process.exit(0);
  }

  let target = '';
  let pairA = '';
  let pairB = '';
  let projectDir = '';
  let outDir = '';
  let asJson = false;

  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === '--target' && args[i + 1]) target = args[++i];
    else if (a === '--pair' && args[i + 1] && args[i + 2]) { pairA = args[++i]; pairB = args[++i]; }
    else if (a === '--project' && args[i + 1]) projectDir = args[++i];
    else if (a === '--out' && args[i + 1]) outDir = args[++i];
    else if (a === '--json') asJson = true;
    else {
      console.error(`Error: 未知或缺失参数 "${a}"`);
      process.exit(1);
    }
  }

  if (!target && (!pairA || !pairB)) {
    console.error('Error: 必须指定 --target <file.html> 或 --pair <a.html> <b.html>');
    process.exit(1);
  }

  if (!projectDir) {
    const refFile = target || pairA;
    if (!/^https?:\/\//i.test(refFile)) {
      projectDir = path.dirname(path.resolve(refFile));
    }
  }
  if (!outDir) {
    outDir = path.join(projectDir || REPO_ROOT, '.blind-review-pack');
  }
  fs.mkdirSync(outDir, { recursive: true });

  const pw = loadPlaywright();
  if (!pw) {
    console.error('Error: Playwright 未安装，无法自动截取多视口 blind-review 截图包');
    process.exit(2);
  }

  const ctx = extractProjectContext(projectDir);
  const anchors = listAntiAnchors();
  const browser = await pw.chromium.launch();

  try {
    let manifest;
    if (pairA && pairB) {
      const capA = await captureSingleTarget(browser, toUrl(pairA), 'dir-a', outDir);
      const capB = await captureSingleTarget(browser, toUrl(pairB), 'dir-b', outDir);
      const pairAB = path.join(outDir, 'pair-ab-hero.png');
      const pairBA = path.join(outDir, 'pair-ba-hero.png');
      await buildSideBySide(capA.heroPng, capB.heroPng, 'CANDIDATE LEFT: A', 'CANDIDATE RIGHT: B', pairAB);
      await buildSideBySide(capB.heroPng, capA.heroPng, 'CANDIDATE LEFT: B', 'CANDIDATE RIGHT: A', pairBA);
      const files = { capA, capB, pairAB, pairBA };
      const promptText = buildBlindReviewPrompt({ mode: 'pair', ctx, anchors, files });
      const promptPath = path.join(outDir, 'blind-review-prompt.md');
      fs.writeFileSync(promptPath, promptText, 'utf8');
      manifest = { mode: 'pair', project: ctx.projectDir, outDir, promptPath, files, anchors };
    } else {
      const files = await captureSingleTarget(browser, toUrl(target), 'review', outDir);
      const promptText = buildBlindReviewPrompt({ mode: 'single', ctx, anchors, files });
      const promptPath = path.join(outDir, 'blind-review-prompt.md');
      fs.writeFileSync(promptPath, promptText, 'utf8');
      manifest = { mode: 'single', project: ctx.projectDir, outDir, promptPath, files, anchors };
    }

    if (asJson) {
      console.log(JSON.stringify(manifest, null, 2));
    } else {
      console.log(`BLIND_REVIEW_PACK_READY | mode=${manifest.mode} | out=${outDir}`);
      console.log(`Prompt: ${manifest.promptPath}`);
      if (manifest.mode === 'single') {
        console.log(`Screenshots: ${manifest.files.heroPng}, ${manifest.files.fullPng}, ${manifest.files.mobilePng}`);
      } else {
        console.log(`Swapped Pairs: ${manifest.files.pairAB}, ${manifest.files.pairBA}`);
      }
    }
  } finally {
    await browser.close();
  }
}

main();
