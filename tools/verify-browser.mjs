#!/usr/bin/env node
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { once } from 'node:events';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { chromium } from 'playwright';
import { readPatternExample, readPatterns } from './pattern-library.mjs';

const run = promisify(execFile);
const root = fileURLToPath(new URL('../', import.meta.url));
const fixtures = new Map();
for (const pattern of readPatterns(root).filter((entry) => entry.browser_checks?.length)) {
  fixtures.set(`/${pattern.id}.html`, readPatternExample(root, pattern));
}

fixtures.set('/recipes.html', `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0">
<title>WU-15 Vanilla Recipes Harness</title>
<style>
  :root {
    --ds-bg-page: oklch(0.976 0.0057 264.5);
    --ds-bg-subtle: oklch(0.945 0.0075 260.7);
    --ds-bg-surface: oklch(0.991 0.0041 271.4);
    --ds-border: oklch(0.636 0.0115 261.8);
    --ds-accent: oklch(0.488 0.2172 264.4);
    --ds-text-muted: oklch(0.481 0.0138 264.4);
    --ds-text-primary: oklch(0.190 0.0112 260.7);
    --ds-radius-unit: 6px;
    --ds-ease: cubic-bezier(0.22, 1, 0.36, 1);
    --ds-on-accent: oklch(1.000 0.0000 0.0);
    --ds-accent-hover: oklch(0.428 0.2171 264.3);
    --ds-border-subtle: oklch(0.869 0.0089 264.5);
    --ds-danger: oklch(0.520 0.1902 27.0);
    --ds-scrim: oklch(0.140 0.0050 264.4 / 0.62);
    --ds-disabled-text: var(--ds-text-muted);
  }
  *, *::before, *::after { box-sizing: border-box; }
  body { margin: 0; padding: 24px 16px 64px; background: var(--ds-bg-page); color: var(--ds-text-primary); font-family: system-ui, sans-serif; font-size: 16px; line-height: 1.5; }
  button { font: inherit; color: inherit; }
  :focus-visible { outline: 2px solid var(--ds-accent); outline-offset: 2px; }
  :focus:not(:focus-visible) { outline: none; }
  .progress-bar { position: fixed; top: 0; left: 0; right: 0; height: 3px; background: var(--ds-accent); transform-origin: left center; transform: scaleX(var(--p, 0)); }
  .wrap { max-width: 780px; margin: 0 auto; display: grid; gap: 16px; }
  .card { background: var(--ds-bg-surface); border: 1px solid var(--ds-border-subtle); border-radius: calc(var(--ds-radius-unit) * 1.5); padding: 16px; }
  .kpi { font-variant-numeric: tabular-nums; font-size: 28px; font-weight: 700; }
  /* #21 弹性开关 */
  .sw { appearance: none; width: 48px; height: 28px; padding: 3px; border-radius: 999px; border: 1.5px solid var(--ds-border); background: var(--ds-bg-subtle); position: relative; cursor: pointer; }
  .sw::after { content: ""; display: block; width: 18px; height: 18px; border-radius: 50%; background: var(--ds-text-primary); transition: transform 240ms cubic-bezier(0.34,1.56,0.64,1); }
  .sw:checked { background: var(--ds-accent); border-color: var(--ds-accent); }
  .sw:checked::after { transform: translateX(20px); background: var(--ds-on-accent); }
  /* #23 对比滑块 */
  .cmp-box { position: relative; height: 120px; border: 1px solid var(--ds-border); border-radius: var(--ds-radius-unit); overflow: hidden; --pos: 50%; }
  .cmp-under { position: absolute; inset: 0; background: var(--ds-bg-subtle); display: grid; place-items: center; }
  .cmp-over { position: absolute; inset: 0; background: var(--ds-bg-surface); clip-path: inset(0 calc(100% - var(--pos)) 0 0); display: grid; place-items: center; border-right: 2px solid var(--ds-accent); }
  .cmp-range { position: relative; z-index: 2; width: 100%; height: 100%; margin: 0; opacity: 0.01; cursor: ew-resize; }
  /* #24 滑动胶囊 Tabs（静态选中自持实底，瞬态 WAAPI 胶囊桥接） */
  .tabs { position: relative; display: inline-flex; gap: 4px; padding: 4px; background: var(--ds-bg-subtle); border: 1px solid var(--ds-border); border-radius: var(--ds-radius-unit); }
  .tab-pill { position: absolute; top: 4px; bottom: 4px; left: 4px; width: 72px; border-radius: 4px; background: var(--ds-accent); pointer-events: none; opacity: 0; }
  .tab-btn { position: relative; z-index: 1; min-height: 30px; min-width: 72px; padding: 0 12px; border: 0; border-radius: 4px; background: transparent; cursor: pointer; font-size: 14px; font-weight: 500; color: var(--ds-text-primary); }
  .tab-btn[aria-selected="true"] { background: var(--ds-accent); color: var(--ds-on-accent); }
  .tabs.is-animating .tab-pill { opacity: 1; }
  .tabs.is-animating .tab-btn[aria-selected="true"] { background: transparent; }
  /* #47 details 手风琴 */
  details.acc { border-bottom: 1px solid var(--ds-border-subtle); padding: 8px 0; }
  details.acc summary { min-height: 32px; display: flex; align-items: center; justify-content: space-between; cursor: pointer; font-weight: 500; }
  /* #34 Popover Toast */
  .toast-btn { min-height: 34px; padding: 0 14px; border: 1px solid var(--ds-border); background: var(--ds-bg-surface); border-radius: var(--ds-radius-unit); cursor: pointer; }
  #toastPop { margin: 0; inset: auto 20px 20px auto; padding: 12px 16px; border: 1px solid var(--ds-accent); border-radius: var(--ds-radius-unit); background: var(--ds-bg-surface); color: var(--ds-text-primary); }
  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
  }
</style>
</head>
<body>
<div class="progress-bar" id="pBar" aria-hidden="true"></div>
<main class="wrap">
  <section class="card"><h1>WU-15 原生配方集成验真</h1><div class="kpi" id="ticker" data-target="1280">0</div></section>
  <section class="card"><label><input type="checkbox" role="switch" class="sw" id="sw1" aria-label="启用实时监控"> 启用实时监控</label></section>
  <section class="card"><div class="cmp-box" id="cmpBox"><div class="cmp-under">对比后态</div><div class="cmp-over">对比前态</div><input type="range" min="0" max="100" value="50" class="cmp-range" id="cmpRange" aria-label="对比百分比"></div></section>
  <section class="card"><div class="tabs" role="tablist"><span class="tab-pill" id="tabPill" aria-hidden="true"></span><button type="button" role="tab" class="tab-btn" aria-selected="true">概览</button><button type="button" role="tab" class="tab-btn" aria-selected="false">指标</button></div></section>
  <section class="card"><details class="acc" name="faq" open><summary>条目一</summary><p>原生 details 互斥内容。</p></details><details class="acc" name="faq"><summary>条目二</summary><p>第二项展开时第一项自动闭合。</p></details></section>
  <section class="card"><button type="button" class="toast-btn" id="openToast">触发 Popover Toast</button><div id="toastPop" popover="manual" role="status">操作已完成</div></section>
</main>
<script>
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ticker = document.getElementById('ticker');
  const target = Number(ticker.dataset.target);
  if (reduced) ticker.textContent = target.toLocaleString('zh-CN');
  else {
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - start) / 220);
      const eased = 1 - Math.pow(1 - t, 3);
      ticker.textContent = Math.round(target * eased).toLocaleString('zh-CN');
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
  const cmpBox = document.getElementById('cmpBox');
  document.getElementById('cmpRange').addEventListener('input', (e) => cmpBox.style.setProperty('--pos', e.target.value + '%'));
  const tabsWrap = document.querySelector('.tabs');
  const pill = document.getElementById('tabPill');
  const tabBtns = Array.from(document.querySelectorAll('.tab-btn'));
  tabBtns.forEach((b) => b.addEventListener('click', () => {
    const prev = tabBtns.find((x) => x.getAttribute('aria-selected') === 'true');
    const oldX = prev ? prev.offsetLeft - 4 : 0;
    const newX = b.offsetLeft - 4;
    tabBtns.forEach((x) => x.setAttribute('aria-selected', String(x === b)));
    if (!reduced && prev && prev !== b && typeof pill.animate === 'function') {
      tabsWrap.classList.add('is-animating');
      const anim = pill.animate([{ transform: \`translateX(\${oldX}px)\` }, { transform: \`translateX(\${newX}px)\` }], { duration: 200, easing: 'cubic-bezier(0.22,1,0.36,1)' });
      anim.onfinish = () => {
        pill.style.transform = \`translateX(\${newX}px)\`;
        tabsWrap.classList.remove('is-animating');
      };
    }
  }));
  document.getElementById('openToast').addEventListener('click', () => document.getElementById('toastPop').showPopover());
</script>
</body>
</html>`);

async function runTool(script, args) {
  return run(process.execPath, [path.join(root, 'tools', script), ...args], { cwd: root });
}

async function verifyProjectInputs() {
  const workspace = mkdtempSync(path.join(tmpdir(), 'lim-project-flow-'));
  try {
    const product = path.join(workspace, 'PRODUCT.md');
    const design = path.join(workspace, 'DESIGN.md');
    const scenarios = [
      {
        surface: 'tool',
        title: '工单巡检台',
        audience: '值班工程师在窄屏笔记本核查超时节点并返回队列。',
        scope: '单页可排序数据表和一个详情抽屉。',
        flow: '按延迟排序后选中记录，打开详情核对信息，关闭后回到原按钮。'
      },
      {
        surface: 'showcase',
        title: '北岸录音室',
        audience: '独立乐队制作人在手机上查找可以录制现场演奏的录音室。',
        scope: '用一页介绍录音空间和预约前需确认的信息。',
        flow: '先说明房间的用途和可容纳的演奏形式，再引导查看录音安排。'
      }
    ];
    for (const scenario of scenarios) {
      writeFileSync(product, [
        `# ${scenario.title}`,
        `## 1. 任务定位\n- 任务级别：L1a\n- ${scenario.audience}\n- ${scenario.scope}`,
        `## 2. 页面语境\n- 页面类型：${scenario.surface}\n- 按当前设备、内容和操作密度设定节奏。`,
        `## 3. 信息动线\n- ${scenario.flow}`, ''
      ].join('\n\n'));
      const { stdout } = await runTool('prd-gate.mjs', [product, '--level', 'L1a', '--json']);
      assert.equal(JSON.parse(stdout).verdict, 'PASS', scenario.title);
    }

    for (const [request, expectedId] of [
      ['高密度数据表排序', 'data-table-dense'],
      ['详情抽屉关闭焦点归还', 'detail-sheet-drawer']
    ]) {
      const { stdout } = await runTool('query-aesthetics.mjs', [
        '--mode', 'craft', '--surface', 'tool', '--stage', 'step3-code',
        '--with-patterns', '--query', request, '--json'
      ]);
      const hit = JSON.parse(stdout).patterns[0];
      assert.equal(hit.id, expectedId);
      assert.equal(hit.example.command, `npm run --silent pattern:example -- ${expectedId}`);
      const output = await runTool('pattern-example.mjs', [hit.id]);
      assert.equal(output.stdout.trim(), fixtures.get(`/${hit.id}.html`).trim());
    }

    const { stdout } = await runTool('query-aesthetics.mjs', [
      '--mode', 'craft', '--surface', 'showcase', '--stage', 'step1-direction',
      '--with-patterns', '--with-recipes', '--query', '品牌展示首屏 产品空间', '--json'
    ]);
    const result = JSON.parse(stdout);
    assert.ok(result.heuristics.length > 0);
    assert.ok(result.heuristics.every((entry) => entry.inferred_surface !== 'tool' && !('do' in entry)));
    assert.deepEqual(result.recipes, []);

    const tokens = await runTool('color-tool.mjs', ['--derive', '#284F88', '--mode', 'both']);
    writeFileSync(design, `# 北岸录音室\n\n用深蓝标记行动，页面主重心是录音空间说明。\n\n\`\`\`css\n${tokens.stdout.trim()}\n\`\`\`\n`);
    const projectCSS = readFileSync(design, 'utf8').match(/```css\n([\s\S]*?)\n```/)?.[1];
    assert.ok(projectCSS);
    const starter = readFileSync(path.join(root, 'master/templates/starter-compliance.css'), 'utf8');
    fixtures.set('/showcase-flow.html', `<!doctype html>
<html lang="zh-CN">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>北岸录音室</title>
<style>
${projectCSS}
${starter}
body { margin: 0; font: 16px/1.6 system-ui, sans-serif; color: var(--ds-text-primary); background: var(--ds-bg-page); }
main { max-width: 64rem; padding: clamp(24px, 8vw, 96px); margin: auto; }
h1 { font-size: clamp(42px, 8vw, 92px); line-height: 1; margin: 0; }
p { max-width: 36ch; }
section + section { margin-top: clamp(80px, 16vw, 240px); }
a {
  display: inline-flex;
  align-items: center;
  min-height: 32px;
  padding: 0 12px;
  color: var(--ds-on-accent);
  background: var(--ds-accent);
}
</style>
<main>
  <section aria-labelledby="studio-title">
    <h1 id="studio-title">北岸录音室</h1>
    <p>给排练过的歌留一间房。乐队可以同室演奏，也可以分轨录制。</p>
    <a href="#session">查看录音安排</a>
  </section>
  <section id="session" aria-labelledby="session-title">
    <h2 id="session-title">进棚前</h2>
    <p>请准备曲目顺序和编制清单，进棚前与录音师核对乐器和话筒需求。</p>
  </section>
</main>
</html>`);
    console.log('[PASS] 工具场景与品牌场景 PRD、按需检索、示例导出与项目 Token');
  } finally {
    rmSync(workspace, { recursive: true, force: true });
  }
}

await verifyProjectInputs();

const server = createServer((request, response) => {
  const html = fixtures.get(request.url);
  response.writeHead(html === undefined ? 404 : 200, { 'Content-Type': 'text/html; charset=utf-8' });
  response.end(html);
});

const viewports = [{ width: 1440, height: 900 }, { width: 390, height: 844 }];
const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined;
const browser = await chromium.launch({ executablePath });
try {
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const base = `http://127.0.0.1:${server.address().port}`;
  const gate = fileURLToPath(new URL('./design-gate.mjs', import.meta.url));

  for (const route of fixtures.keys()) {
    const { stdout } = await run(process.execPath, [gate, base + route, '--strict-tokens', '--offline', '--require-browser', '--json'])
      .catch((error) => {
        throw new Error(`${route}: design-gate 失败\n${error.stdout || ''}${error.stderr || error.message}`);
      });
    const result = JSON.parse(stdout);
    assert.equal(result.mode, 'playwright', route);
    assert.equal(result.verdict, 'PASS', route);
    assert.ok(result.results.desktop && result.results.mobile, `${route}: 缺少双视口结果`);
    if (route === '/recipes.html' || route === '/showcase-flow.html') {
      assert.deepEqual(result.results.desktop.p1, [], route);
      assert.deepEqual(result.results.mobile.p1, [], route);
    }
    console.log(`[PASS] ${route} 桌面与移动端 design-gate`);
  }

  for (const viewport of viewports) {
    const page = await browser.newPage({ viewport });
    try {
      await page.goto(base + '/data-table-dense.html');
      const retry = page.locator('#btnBatchRetry');
      const firstRow = page.locator('#tableBody .id-code').first();
      const firstId = await firstRow.innerText();
      assert.equal(await retry.isDisabled(), true);
      assert.equal(await retry.evaluate((button) => getComputedStyle(button).opacity), '1');

      await page.locator('[data-sort="latency"]').click();
      assert.equal(await page.locator('[data-col="latency"]').getAttribute('aria-sort'), 'ascending');
      assert.notEqual(await firstRow.innerText(), firstId);
      await page.locator('#tableBody .row-chk').first().check();
      assert.equal(await page.locator('#tableBody tr[data-selected="true"]').count(), 1);
      assert.equal(await retry.isEnabled(), true);
      assert.equal(await page.locator('#selectAll').evaluate((input) => input.indeterminate), true);
      await page.locator('#btnClearSel').click();
      assert.equal(await page.locator('#tableBody tr[data-selected="true"]').count(), 0);
      assert.equal(await retry.isDisabled(), true);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
      console.log(`[PASS] 数据表 ${viewport.width}px 排序、选中、清空与页面宽度`);

      await page.goto(base + '/detail-sheet-drawer.html');
      const trigger = page.locator('[data-open="CHG-893"]');
      await trigger.focus();
      await page.keyboard.press('Enter');
      assert.equal(await page.locator('#detailDrawer').evaluate((dialog) => dialog.open), true);
      assert.equal(await page.locator('#drawerClose').evaluate((button) => button === document.activeElement), true);
      await page.keyboard.press('Tab');
      assert.equal(await page.evaluate(() => document.querySelector('#detailDrawer').contains(document.activeElement)), true);
      await page.keyboard.press('Escape');
      await page.waitForFunction(() => !document.querySelector('#detailDrawer').open &&
        document.activeElement === document.querySelector('[data-open="CHG-893"]'));
      console.log(`[PASS] 详情抽屉 ${viewport.width}px 键盘打开、焦点约束、Esc 关闭与焦点归还`);
    } finally {
      await page.close();
    }
  }

  const page = await browser.newPage({ viewport: viewports[0] });
  await page.goto(base + '/recipes.html');
  await page.waitForFunction(() => document.querySelector('#ticker').textContent === '1,280');
  await page.locator('#cmpRange').fill('75');
  await page.locator('#cmpRange').dispatchEvent('input');
  assert.equal(await page.locator('#cmpBox').evaluate((element) => element.style.getPropertyValue('--pos')), '75%');
  await page.locator('.tab-btn').nth(1).click();
  assert.equal(await page.locator('.tab-btn').nth(1).getAttribute('aria-selected'), 'true');
  await page.locator('#openToast').click();
  assert.equal(await page.locator('#toastPop').evaluate((element) => element.matches(':popover-open')), true);
  console.log('[PASS] 原生配方计数、滑块、标签与 Toast');
} finally {
  try {
    await browser.close();
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}
