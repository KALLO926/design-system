#!/usr/bin/env node
/**
 * LIM DESIGN v3.1 扩展能力回归测试套（verify-v31-suite.mjs）
 * 覆盖：
 *   Suite 1: WU-12 观测账本与 weekly-report CLI（隔离沙盒记录、幂等更新、二次验证自动晋升、预警与校验）
 *   Suite 2: WU-13 统一检索器 v3.1（--surface tool|showcase、--with-recipes、--vanilla-only、B2B 同义词）
 *   Suite 3: WU-14 五类 B 端高密度模式文件结构与 Playwright 真机 design-gate 全态核验
 *   Suite 4: WU-15 78 张做法卡 line_range 100% 对齐 + 15 张 CSS/WAAPI 双轨交互与 design-gate 实测
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, execSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const require = createRequire(import.meta.url);

let passed = 0;
let failed = 0;
const failures = [];

function assert(name, cond, detail = '') {
  if (cond) {
    passed += 1;
    console.log(`  [PASS] ${name}`);
  } else {
    failed += 1;
    failures.push({ name, detail });
    console.log(`  [FAIL] ${name}${detail ? ' -> ' + detail : ''}`);
  }
}

function runNode(relScript, args = []) {
  const script = path.join(root, relScript);
  try {
    const stdout = execFileSync(process.execPath, [script, ...args], {
      cwd: root,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe']
    });
    return { code: 0, stdout, stderr: '' };
  } catch (e) {
    return {
      code: e.status ?? 1,
      stdout: (e.stdout || '').toString(),
      stderr: (e.stderr || '').toString()
    };
  }
}

function makeSandbox() {
  const sb = fs.mkdtempSync(path.join(os.tmpdir(), 'lim-v31-test-'));
  for (const dir of ['aesthetics', 'patterns', 'research', 'contract', 'skills', 'tools']) {
    fs.cpSync(path.join(root, dir), path.join(sb, dir), { recursive: true });
  }
  return sb;
}

// =========================================================
// Suite 1: WU-12 观测账本与 weekly-report.mjs
// =========================================================
console.log('\n=== Suite 1: WU-12 weekly-report.mjs & metrics-ledger ===');
{
  const sb = makeSandbox();
  try {
    fs.writeFileSync(path.join(sb, 'contract', 'metrics-ledger.jsonl'), '', 'utf8');
    const hid = 'high-density-list-single-axis-selection';
    const r1 = runNode('tools/weekly-report.mjs', [
      '--root', sb, '--record', '--project', 'ops-console-1', '--version', 'v1',
      '--level', 'L1b', '--surface', 'tool', '--prd-gate', 'pass',
      '--design-gate-p0', '0', '--design-gate-p1', '0', '--blind-rounds', '2',
      '--kk-first-pass', 'false', '--used-heuristics', hid, '--used-patterns', 'data-table-dense',
      '--used-recipes', '33,47', '--json'
    ]);
    const p1 = JSON.parse(r1.stdout);
    assert('S1.1 首次入账生成记录并回填 heuristics.validated_in 与 patterns.used_in',
      r1.code === 0 && p1.action === 'inserted' && p1.backfill.heuristicsUpdated.includes(hid) && p1.backfill.patternsUpdated.includes('data-table-dense'),
      r1.stdout
    );

    const r1Repeat = runNode('tools/weekly-report.mjs', [
      '--root', sb, '--record', '--project', 'ops-console-1', '--version', 'v1',
      '--level', 'L1b', '--surface', 'tool', '--prd-gate', 'pass',
      '--design-gate-p0', '0', '--design-gate-p1', '0', '--blind-rounds', '2',
      '--kk-first-pass', 'false', '--used-heuristics', hid, '--used-patterns', 'data-table-dense', '--json'
    ]);
    const p1r = JSON.parse(r1Repeat.stdout);
    assert('S1.2 相同 project+version 重复入账幂等更新（total=1）',
      r1Repeat.code === 0 && p1r.action === 'updated' && p1r.ledgerTotal === 1
    );

    const r2 = runNode('tools/weekly-report.mjs', [
      '--root', sb, '--record', '--project', 'ops-console-2', '--version', 'v1',
      '--level', 'L1a', '--surface', 'tool', '--prd-gate', 'pass',
      '--design-gate-p0', '0', '--design-gate-p1', '0', '--blind-rounds', '1',
      '--kk-first-pass', 'true', '--used-heuristics', hid, '--used-patterns', 'data-table-dense', '--json'
    ]);
    const p2 = JSON.parse(r2.stdout);
    assert('S1.3 第二个不同项目回填后自动晋升 heuristic confidence=verified',
      r2.code === 0 && p2.backfill.heuristicsPromoted.includes(hid)
    );

    const sumRes = runNode('tools/weekly-report.mjs', ['--root', sb, '--summary', '--json']);
    const sJson = JSON.parse(sumRes.stdout);
    assert('S1.4 --summary 精确统计 4 项指标（kk 50% 触发告警，盲审 avg=1.5，消费率 100%）',
      sumRes.code === 0 &&
      sJson.kpis.kkFirstPassRatePct === 50 &&
      sJson.kpis.avgBlindReviewRounds === 1.5 &&
      sJson.kpis.internalConsumptionRatePct === 100 &&
      sJson.alerts.some((a) => a.includes('70%'))
    );

    const bad = runNode('tools/weekly-report.mjs', ['--root', sb, '--record', '--project', 'x', '--surface', 'bogus']);
    assert('S1.5 严格拒绝非法 --surface 参数', bad.code === 1);

    const lintSb = runNode('tools/aesthetics-lint.mjs', ['--root', sb, '--json']);
    assert('S1.6 自动回填晋升后沙盒仍 100% 通过 aesthetics-lint', lintSb.code === 0);
  } finally {
    fs.rmSync(sb, { recursive: true, force: true });
  }
}

// =========================================================
// Suite 2: WU-13 query-aesthetics v3.1 统一检索器
// =========================================================
console.log('\n=== Suite 2: WU-13 query-aesthetics v3.1 (--surface / --with-recipes / --vanilla-only) ===');
{
  const rTool = runNode('tools/query-aesthetics.mjs', [
    '--surface', 'tool', '--with-patterns', '--with-recipes', '--top', '20', '--json'
  ]);
  const jTool = JSON.parse(rTool.stdout);
  const patIds = jTool.patterns.map((p) => p.id);
  assert('S2.1 --surface tool 返回全量 tool/both 模式且排除纯 showcase 模式（ramp-pricing / stripe-press-article）',
    rTool.code === 0 &&
    patIds.includes('data-table-dense') &&
    patIds.includes('detail-sheet-drawer') &&
    !patIds.includes('ramp-pricing') &&
    !patIds.includes('stripe-press-article')
  );

  const rTable = runNode('tools/query-aesthetics.mjs', [
    '--query', '高密度数据表排序', '--surface', 'tool', '--with-patterns', '--with-recipes', '--json'
  ]);
  const jTable = JSON.parse(rTable.stdout);
  assert('S2.2 --query 高密度数据表排序 精确召回 data-table-dense',
    rTable.code === 0 && jTable.patterns[0]?.id === 'data-table-dense'
  );

  const rVanilla = runNode('tools/query-aesthetics.mjs', [
    '--vanilla-only', '--with-recipes', '--top', '50', '--json'
  ]);
  const jVanilla = JSON.parse(rVanilla.stdout);
  assert('S2.3 --vanilla-only 仅返回 html-native 或 vanilla_ready=true 且默认零高危项',
    rVanilla.code === 0 &&
    jVanilla.recipes.length === 23 &&
    jVanilla.recipes.every((r) => r.default_visible !== false && (r.stack === 'html-native' || r.vanilla_ready === true))
  );

  const rBadSurf = runNode('tools/query-aesthetics.mjs', ['--surface', 'unknown']);
  assert('S2.4 拒绝非法 --surface 参数', rBadSurf.code === 1);

  const rCraft = runNode('tools/query-aesthetics.mjs', [
    '--mode', 'craft', '--stage', 'step1-direction', '--top', '10', '--json'
  ]);
  const jCraft = JSON.parse(rCraft.stdout || '{}');
  const craftNoSkin = Array.isArray(jCraft.heuristics) && jCraft.heuristics.length > 0 &&
    jCraft.heuristics.every((h) => !('archetype_skeleton' in h) && !('pantone_formula' in h) && !('visual_slices' in h));
  const craftSourceCounts = new Map();
  for (const h of jCraft.heuristics || []) {
    const s = h.source || 'unknown';
    craftSourceCounts.set(s, (craftSourceCounts.get(s) || 0) + 1);
  }
  const craftSourceCapped = Array.from(craftSourceCounts.values()).every((c) => c <= 2);
  assert('S2.5 --mode craft 自动剥离整站皮肤字段并限制同源条目 <=2',
    rCraft.code === 0 && jCraft.mode === 'craft' && craftNoSkin && craftSourceCapped
  );

  const rBadMode = runNode('tools/query-aesthetics.mjs', ['--mode', 'invalid']);
  assert('S2.6 拒绝非法 --mode 参数', rBadMode.code === 1);
}

// =========================================================
// Suite 3 & 4: WU-14 五大 B 端模式 & WU-15 做法卡校准与真机验证
// =========================================================
console.log('\n=== Suite 3 & 4: WU-14 B 端 5 模式 & WU-15 做法卡真实核验 ===');
{
  // 校验全部 78 张卡片 line_range 是否精确指向 ## <id>.
  const recipesIdx = JSON.parse(fs.readFileSync(path.join(root, 'research', 'recipes-index.json'), 'utf8'));
  const mdLines = fs.readFileSync(path.join(root, 'research', 'component-recipes.md'), 'utf8').replace(/\r\n/g, '\n').split('\n');
  let rangeOk = recipesIdx.length === 78;
  for (const entry of recipesIdx) {
    const startText = mdLines[(entry.line_range?.[0] || 0) - 1] || '';
    if (!startText.startsWith(`## ${entry.id}. `)) {
      rangeOk = false;
      break;
    }
  }
  const vanillaUpgraded = recipesIdx.filter((x) => x.vanilla_ready === true && x.stack === 'react-motion' && x.default_visible === true && x.contract_risk === false);
  const totalVanillaUsable = recipesIdx.filter((x) => x.stack === 'html-native' || x.vanilla_ready === true);
  assert('S4.1 research/recipes-index.json 78 条 line_range 100% 精确对齐且零依赖可用达 25/78 (32.1%)',
    rangeOk && vanillaUpgraded.length === 15 && totalVanillaUsable.length === 25
  );

  // Playwright 加载真实 vanilla-ready CSS/WAAPI 原生组合台并过 design-gate
  const tryLoad = (id) => { try { return id ? require(id) : null; } catch { return null; } };
  const globalRoot = (() => { try { return execSync('npm root -g', { encoding: 'utf8' }).trim(); } catch { return ''; } })();
  const pw = tryLoad('playwright')
    || tryLoad(process.env.PLAYWRIGHT_PATH)
    || tryLoad(globalRoot ? path.join(globalRoot, 'playwright') : null)
    || tryLoad(path.join(path.dirname(process.execPath), 'node_modules', 'playwright'));

  if (!pw) {
    console.log('  [WARN] Playwright 未安装，跳过浏览器实测');
  } else {
    const sb = fs.mkdtempSync(path.join(os.tmpdir(), 'lim-wu15-demo-'));
    try {
      // 对 5 大 B 端模式第 6 节抽样跑 design-gate
      const b2bIds = ['data-table-dense', 'filter-command-bar', 'inline-validation-form', 'detail-sheet-drawer', 'async-states-trio'];
      let b2bAllGreen = true;
      for (const bid of b2bIds) {
        const md = fs.readFileSync(path.join(root, 'patterns', `${bid}.md`), 'utf8');
        const sec6 = md.split(/^##\s+6\./m)[1] || '';
        const m = sec6.match(/```html\r?\n([\s\S]*?)\r?\n```/);
        if (!m) { b2bAllGreen = false; break; }
        const f = path.join(sb, `${bid}.html`);
        fs.writeFileSync(f, m[1], 'utf8');
        const g = runNode('tools/design-gate.mjs', [f, '--strict-tokens', '--offline', '--json']);
        const gj = JSON.parse(g.stdout || '{}');
        if (g.code !== 0 || gj.verdict !== 'PASS') { b2bAllGreen = false; break; }
      }
      assert('S3.1 全部 5 份 B 端模式文档第 6 节独立 HTML 实测通过 Playwright design-gate --strict-tokens --offline (0 P0)', b2bAllGreen);

      // 构造代表性 WU-15 CSS/WAAPI 零依赖集成验证页 (#5, #21, #23, #24, #34, #47, #78)
      const demoPath = path.join(sb, 'wu15-vanilla-recipes.html');
      fs.writeFileSync(demoPath, `<!DOCTYPE html>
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
    --ds-disabled-opacity: 0.5;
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
</html>`, 'utf8');

      const demoGate = runNode('tools/design-gate.mjs', [demoPath, '--strict-tokens', '--offline', '--json']);
      const demoJson = JSON.parse(demoGate.stdout || '{}');
      assert('S4.2 WU-15 原生配方示例页通过 Playwright design-gate (0 P0, 0 P1)',
        demoGate.code === 0 && demoJson.verdict === 'PASS' &&
        (demoJson.results?.desktop?.p1?.length ?? 1) === 0 &&
        (demoJson.results?.mobile?.p1?.length ?? 1) === 0,
        demoGate.stdout);

      const browser = await pw.chromium.launch();
      try {
        const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
        await page.goto(`file://${demoPath.replace(/\\/g, '/')}`, { waitUntil: 'networkidle' });
        await page.waitForTimeout(300);
        const tickText = await page.locator('#ticker').innerText();
        await page.locator('#cmpRange').fill('75');
        await page.locator('#cmpRange').dispatchEvent('input');
        const posVar = await page.locator('#cmpBox').evaluate((el) => el.style.getPropertyValue('--pos'));
        await page.locator('.tab-btn').nth(1).click();
        const selTab = await page.locator('.tab-btn').nth(1).getAttribute('aria-selected');
        await page.locator('#openToast').click();
        const popOpen = await page.locator('#toastPop').evaluate((el) => el.matches(':popover-open'));
        assert('S4.3 Playwright 实测 #5计数/#23滑块/#24WAAPI标签/#34原生Toast 全部交互正常',
          tickText === '1,280' && posVar === '75%' && selTab === 'true' && popOpen === true,
          JSON.stringify({ tickText, posVar, selTab, popOpen })
        );
      } finally {
        await browser.close();
      }
    } finally {
      fs.rmSync(sb, { recursive: true, force: true });
    }
  }
}

console.log(`\n========================================`);
console.log(`V3.1 VERIFICATION SUMMARY: ${passed} passed, ${failed} failed`);
console.log(`========================================`);
if (failed > 0) {
  for (const f of failures) console.log(`  FAIL: ${f.name} -> ${f.detail}`);
  process.exit(1);
}
