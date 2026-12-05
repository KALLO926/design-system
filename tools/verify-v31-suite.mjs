#!/usr/bin/env node
/**
 * LIM DESIGN v3.1 扩展能力回归测试套（verify-v31-suite.mjs）
 * 覆盖：
 *   Suite 1: WU-12 观测账本与 weekly-report CLI（隔离沙盒记录、幂等更新、二次验证自动晋升、预警与校验）
 *   Suite 2: WU-13 统一检索器 v3.1（--surface tool|showcase、--with-recipes、--vanilla-only、B2B 同义词）
 *   Suite 3: Token 生成与合规底板一致性
 *   Suite 4: WU-15 做法卡索引及原生能力核验
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { TOKEN_SLOTS } from './token-slots.mjs';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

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
    const pid = 'data-table-dense';
    const record = (project, ...args) => runNode('tools/weekly-report.mjs', [
      '--root', sb, '--record', '--project', project, '--version', 'v1', '--surface', 'tool',
      '--used-heuristics', hid, '--used-patterns', pid, ...args, '--json'
    ]);
    const view = () => JSON.parse(runNode('tools/query-aesthetics.mjs', [
      '--root', sb, '--with-patterns', '--query', '高密度数据表排序', '--top', '10', '--json'
    ]).stdout);
    const usage = () => view().patterns.find((item) => item.id === pid);
    const evidence = ['--validated-heuristics', hid, '--validated-patterns', pid,
      '--evidence', '在操作台验证列表选中与排序'];
    const r1 = record('ops-console-1', '--kk-first-pass', 'false', '--blind-rounds', '2');
    const p1 = JSON.parse(r1.stdout);
    assert('S1.1 引用待签收项目只增加 used_in', r1.code === 0 && p1.action === 'inserted' &&
      usage()?.used_in.includes('ops-console-1') && usage()?.validated_in.length === 0);

    const beforeRetry = fs.readFileSync(path.join(sb, 'contract/metrics-ledger.jsonl'), 'utf8');
    const r1Repeat = record('ops-console-1', '--kk-first-pass', 'false', '--blind-rounds', '2');
    assert('S1.2 相同项目和版本幂等，原始账本不重复追加', r1Repeat.code === 0 &&
      JSON.parse(r1Repeat.stdout).ledgerTotal === 1 &&
      beforeRetry === fs.readFileSync(path.join(sb, 'contract/metrics-ledger.jsonl'), 'utf8'));

    const noEvidence = record('ops-console-2', '--validated-patterns', pid);
    assert('S1.3 缺少验证证据时拒绝写入', noEvidence.code === 1 && /--evidence/.test(noEvidence.stderr));
    const r2 = record('ops-console-2', '--kk-first-pass', 'true', '--blind-rounds', '1', '--signoff', 'accepted', ...evidence);
    assert('S1.4 显式证据只验证指定项目和资产，签收单独记录', r2.code === 0 &&
      JSON.parse(r2.stdout).entry.signoff === 'accepted' &&
      usage()?.validated_in.join() === 'ops-console-2');

    const sumRes = runNode('tools/weekly-report.mjs', ['--root', sb, '--summary', '--json']);
    const summary = JSON.parse(sumRes.stdout);
    assert('S1.5 报告分开统计一次通过、签收和消费', sumRes.code === 0 &&
      summary.kpis.kkFirstPassRatePct === 50 && summary.kpis.avgBlindReviewRounds === 1.5 &&
      summary.kpis.internalConsumptionRatePct === 100 && summary.signoff.accepted === 1);

    record('ops-console-1', ...evidence);
    const promoted = view().heuristics.find((item) => item.id === hid)?.confidence;
    record('ops-console-2');
    const corrected = view();
    assert('S1.6 两个项目显式验证后晋升，更正记录后重新降级', promoted === 'verified' &&
      corrected.heuristics.find((item) => item.id === hid)?.confidence === 'draft' &&
      corrected.patterns.find((item) => item.id === pid)?.validated_in.join() === 'ops-console-1');

    const retracted = runNode('tools/weekly-report.mjs', ['--root', sb, '--retract', 'ops-console-1@v1', '--json']);
    const remaining = usage();
    assert('S1.7 撤回记录后恢复正确引用和验证列表', retracted.code === 0 &&
      JSON.parse(retracted.stdout).retracted && remaining?.used_in.join() === 'ops-console-2' &&
      remaining?.validated_in.length === 0);

    const bad = runNode('tools/weekly-report.mjs', ['--root', sb, '--record', '--project', 'x', '--surface', 'bogus']);
    assert('S1.8 严格拒绝非法 --surface 参数', bad.code === 1);

    const lintSb = runNode('tools/aesthetics-lint.mjs', ['--root', sb, '--json']);
    assert('S1.9 更正与撤回后经验库仍通过 aesthetics-lint', lintSb.code === 0);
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
    jVanilla.recipes.length > 0 &&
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

  const drawer = JSON.parse(runNode('tools/query-aesthetics.mjs', [
    '--mode', 'craft', '--surface', 'tool', '--stage', 'step3-code',
    '--with-patterns', '--with-recipes', '--query', '抽屉关闭焦点归还', '--json'
  ]).stdout);
  assert('S2.7 工具页从查询直接定位抽屉示例与验收内容', drawer.patterns[0]?.id === 'detail-sheet-drawer' &&
    drawer.patterns[0]?.example?.command.endsWith('detail-sheet-drawer') &&
    drawer.patterns[0]?.example?.browser_verification.checks.some((check) => check.includes('焦点归还')) &&
    !('key_tokens' in drawer.patterns[0]) && drawer.recipes.every((recipe) => recipe.stage === 'step3-code'));

  const showcaseArgs = ['--mode', 'craft', '--surface', 'showcase', '--stage', 'step1-direction',
    '--with-patterns', '--with-recipes', '--query', '产品官网首屏品牌展示', '--top', '10', '--json'];
  const showcase = JSON.parse(runNode('tools/query-aesthetics.mjs', showcaseArgs).stdout);
  const detail = JSON.parse(runNode('tools/query-aesthetics.mjs', [...showcaseArgs, '--details']).stdout);
  assert('S2.8 品牌首屏检索按场景和阶段筛选，按需展示实现细节',
    showcase.heuristics.length > 0 && showcase.heuristics.every((item) =>
      item.stage === 'step1-direction' && item.inferred_surface !== 'tool' && !('do' in item)) &&
    showcase.recipes.length === 0 && showcase.patterns.every((item) => item.stage === 'step1-direction') &&
    detail.heuristics.some((item) => item.do));
  const refs = JSON.parse(runNode('tools/query-aesthetics.mjs', [
    '--surface', 'showcase', '--stage', 'step1-direction', '--with-patterns', '--all', '--json'
  ]).stdout);
  assert('S2.9 研究案例按需可查，且不提供生产示例入口',
    ['linear-home-hero', 'oatly-home-hero', 'raycast-extension-showcase'].every((id) =>
      refs.patterns.some((item) => item.id === id && item.status === 'reference' && !item.example)));

  const rBadMode = runNode('tools/query-aesthetics.mjs', ['--mode', 'invalid']);
  assert('S2.6 拒绝非法 --mode 参数', rBadMode.code === 1);
}

// =========================================================
// Suite 3 & 4: Token 契约与做法卡索引
// =========================================================
console.log('\n=== Suite 3 & 4: Token 契约与做法卡索引 ===');
{
  const colorResult = runNode('tools/color-tool.mjs', ['--derive', '#1D4ED8', '--mode', 'both', '--json']);
  const generated = JSON.parse(colorResult.stdout || '{}');
  const lightSlots = generated.light?.map(({ slot }) => slot);
  const darkSlots = generated.dark?.map(({ slot }) => slot);
  const starter = fs.readFileSync(path.join(root, 'master/templates/starter-compliance.css'), 'utf8');
  assert('S3.1 主题生成与底板采用同一套 Token，禁用态使用文字色', colorResult.code === 0 &&
    JSON.stringify(lightSlots) === JSON.stringify(Object.keys(TOKEN_SLOTS)) &&
    JSON.stringify(darkSlots) === JSON.stringify(Object.keys(TOKEN_SLOTS).filter((slot) => !TOKEN_SLOTS[slot].sharedAcrossThemes)) &&
    generated.light.find(({ slot }) => slot === '--ds-disabled-text')?.value === 'var(--ds-text-muted)' &&
    starter.includes('color: var(--ds-disabled-text, var(--ds-text-muted, GrayText))') &&
    !starter.includes('--ds-disabled-opacity')
  );

  // 校验索引范围及代表性的原生做法卡。
  const recipesIdx = JSON.parse(fs.readFileSync(path.join(root, 'research', 'recipes-index.json'), 'utf8'));
  const mdLines = fs.readFileSync(path.join(root, 'research', 'component-recipes.md'), 'utf8').replace(/\r\n/g, '\n').split('\n');
  let rangeOk = recipesIdx.length > 0 && new Set(recipesIdx.map(({ id }) => id)).size === recipesIdx.length;
  for (const entry of recipesIdx) {
    const startText = mdLines[(entry.line_range?.[0] || 0) - 1] || '';
    if (!startText.startsWith(`## ${entry.id}. `)) {
      rangeOk = false;
      break;
    }
  }
  const vanillaUpgraded = recipesIdx.filter((x) => x.vanilla_ready === true && x.stack === 'react-motion' && x.default_visible === true && x.contract_risk === false);
  assert('S4.1 做法卡索引 ID 与章节匹配，保留原生交互测试所需条目',
    rangeOk && [5, 23, 24, 34].every((id) => recipesIdx.some((recipe) =>
      recipe.id === id && (recipe.stack === 'html-native' || vanillaUpgraded.includes(recipe))))
  );

}

console.log(`\n========================================`);
console.log(`V3.1 VERIFICATION SUMMARY: ${passed} passed, ${failed} failed`);
console.log(`========================================`);
if (failed > 0) {
  for (const f of failures) console.log(`  FAIL: ${f.name} -> ${f.detail}`);
  process.exit(1);
}
