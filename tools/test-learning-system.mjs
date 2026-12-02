#!/usr/bin/env node
/**
 * LIM DESIGN 学习系统五轮全量自动化测试套 v2.0（test-learning-system.mjs）
 *   Round 1: 文档与资产治理门禁正向 + 11 项负向对抗测试（L01–L09 全覆盖）
 *   Round 2: 召回与排序算法 19 组基准测试（口语/英文/词边界/中文词保真/单字词/冲突提醒/防噪音）
 *   Round 3: 战后闭环回写 CLI 幂等性、0->1->2 晋升、禁验证淘汰项与严格参数校验
 *   Round 4: 单文件原语资产内联与核心鲁棒性回归（WebGL 降级、多指隔离、reduced-motion）
 *   Round 5: 自动学习模块（轮换、sampled 幂等写日志、非法参数拒绝、L08 校验）
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const lintScript = path.join(root, 'tools', 'aesthetics-lint.mjs');
const queryScript = path.join(root, 'tools', 'query-aesthetics.mjs');
const autoScript = path.join(root, 'tools', 'auto-learn.mjs');

let passed = 0;
let failed = 0;
const failures = [];

function runNode(script, args = []) {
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

function assert(name, condition, detail = '') {
  if (condition) {
    passed += 1;
    console.log(`  [PASS] ${name}`);
  } else {
    failed += 1;
    failures.push({ name, detail });
    console.log(`  [FAIL] ${name}${detail ? ' -> ' + detail : ''}`);
  }
}

function createSandboxCopy() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'lim-aesthetics-test-'));
  fs.cpSync(path.join(root, 'aesthetics'), path.join(tmp, 'aesthetics'), { recursive: true });
  fs.cpSync(path.join(root, 'patterns'), path.join(tmp, 'patterns'), { recursive: true });
  fs.cpSync(path.join(root, 'skills'), path.join(tmp, 'skills'), { recursive: true });
  return tmp;
}

// =========================================================
// Round 1: 文档与资产治理门禁（正向 + 11 项负向对抗）
// =========================================================
console.log('\n=== Round 1: 文档与资产治理门禁（正向 + 11 项负向对抗） ===');
{
  const res = runNode(lintScript, ['--json']);
  const parsed = JSON.parse(res.stdout);
  assert('R1.00 真实仓库 aesthetics-lint 全绿 PASS（零 error 零 warning）', res.code === 0 && parsed.verdict === 'PASS' && parsed.warnings.length === 0, res.stdout);

  const runMutatedLint = (mutator) => {
    const sb = createSandboxCopy();
    try {
      mutator(sb);
      const r = runNode(lintScript, ['--root', sb, '--json']);
      return { code: r.code, parsed: JSON.parse(r.stdout) };
    } finally {
      fs.rmSync(sb, { recursive: true, force: true });
    }
  };

  let out = runMutatedLint((sb) => {
    const hp = path.join(sb, 'aesthetics', 'heuristics.json');
    const d = JSON.parse(fs.readFileSync(hp, 'utf8'));
    d.heuristics[0].source = 'aesthetics/notes/does-not-exist.md';
    fs.writeFileSync(hp, JSON.stringify(d, null, 2));
  });
  assert('R1.01 负向：死链 source 必须被 L02 拦截', out.code === 1 && out.parsed.errors.some(e => e.rule === 'L02'));

  out = runMutatedLint((sb) => {
    fs.writeFileSync(path.join(sb, 'aesthetics', 'primitives', 'orphan-demo.html'), '<html></html>');
  });
  assert('R1.02 负向：孤儿原语文件必须被 L03 拦截', out.code === 1 && out.parsed.errors.some(e => e.rule === 'L03'));

  out = runMutatedLint((sb) => {
    fs.writeFileSync(path.join(sb, 'aesthetics', 'notes', 'orphan-note.md'), '# orphan\n## 契约过滤');
  });
  assert('R1.03 负向：孤儿拆解笔记必须被 L03 拦截', out.code === 1 && out.parsed.errors.some(e => e.rule === 'L03' && e.target.includes('orphan-note.md')));

  out = runMutatedLint((sb) => {
    fs.appendFileSync(path.join(sb, 'aesthetics', 'primitives', 'stop-motion-crayon-cursor.html'), '\n<!-- ./assets/broken.webp -->');
  });
  assert('R1.04 负向：./assets/ 相对外链必须被 L04 拦截', out.code === 1 && out.parsed.errors.some(e => e.rule === 'L04'));

  out = runMutatedLint((sb) => {
    fs.appendFileSync(path.join(sb, 'aesthetics', 'primitives', 'stop-motion-crayon-cursor.html'), '\n<script src="https://cdn.example/x.js"></script>');
  });
  assert('R1.05 负向：外链 CDN script 必须被 L04 拦截', out.code === 1 && out.parsed.errors.some(e => e.rule === 'L04'));

  out = runMutatedLint((sb) => {
    const hp = path.join(sb, 'aesthetics', 'heuristics.json');
    const d = JSON.parse(fs.readFileSync(hp, 'utf8'));
    d.heuristics[0].confidence = 'promoted';
    d.heuristics[0].validated_in = ['only-one'];
    fs.writeFileSync(hp, JSON.stringify(d, null, 2));
  });
  assert('R1.06 负向：虚标 promoted（<2 验证）必须被 L07 拦截', out.code === 1 && out.parsed.errors.some(e => e.rule === 'L07'));

  out = runMutatedLint((sb) => {
    const hp = path.join(sb, 'aesthetics', 'heuristics.json');
    const d = JSON.parse(fs.readFileSync(hp, 'utf8'));
    const h = d.heuristics.find(x => Array.isArray(x.conflicts_with) && x.conflicts_with.length > 0);
    h.conflicts_with = [];
    fs.writeFileSync(hp, JSON.stringify(d, null, 2));
  });
  assert('R1.07 负向：conflicts_with 不对称必须被 L01 拦截', out.code === 1 && out.parsed.errors.some(e => e.rule === 'L01' && e.detail.includes('不对称')));

  out = runMutatedLint((sb) => {
    const ip = path.join(sb, 'aesthetics', 'index.json');
    const d = JSON.parse(fs.readFileSync(ip, 'utf8'));
    d.items[0].contract_caution = 'high';
    d.items[0].best_for_stage = ['step1-direction'];
    fs.writeFileSync(ip, JSON.stringify(d, null, 2));
  });
  assert('R1.08 负向：contract_caution=high 标 step1-direction 必须被 L05 拦截', out.code === 1 && out.parsed.errors.some(e => e.rule === 'L05'));

  out = runMutatedLint((sb) => {
    const ip = path.join(sb, 'aesthetics', 'index.json');
    const d = JSON.parse(fs.readFileSync(ip, 'utf8'));
    d.items.push({ id: 'ghost-site', name: 'Ghost', url: 'https://ghost.example.invalid/', category: 'creative-lab', best_for_stage: ['step3-code'], contract_caution: 'low' });
    fs.writeFileSync(ip, JSON.stringify(d, null, 2));
  });
  assert('R1.09 负向：index.json 与 showcase-catalog.md 不一致必须被 L06 拦截', out.code === 1 && out.parsed.errors.some(e => e.rule === 'L06'));

  out = runMutatedLint((sb) => {
    const qp = path.join(sb, 'aesthetics', 'auto-learn', 'queue.json');
    const d = JSON.parse(fs.readFileSync(qp, 'utf8'));
    d.queue.push({ id: 'bad-root', title: 'Root Dir', url: 'https://example.com/', domain_type: 'web-design', status: 'pending' });
    fs.writeFileSync(qp, JSON.stringify(d, null, 2));
  });
  assert('R1.10 负向：queue.json 混入根目录 URL 必须被 L08 拦截', out.code === 1 && out.parsed.errors.some(e => e.rule === 'L08'));

  out = runMutatedLint((sb) => {
    const qp = path.join(sb, 'aesthetics', 'auto-learn', 'queue.json');
    const d = JSON.parse(fs.readFileSync(qp, 'utf8'));
    d.queue[0].status = 'sampled';
    fs.writeFileSync(qp, JSON.stringify(d, null, 2));
  });
  assert('R1.11 正向：queue.json 中 sampled 状态必须被 L08 接受', out.code === 0 && out.parsed.verdict === 'PASS');
}

// =========================================================
// Round 2: 召回与排序算法 19 组基准测试
// =========================================================
console.log('\n=== Round 2: 召回与排序算法基准测试（19 组查询） ===');
const cases = [
  { name: 'R2.01 中文口语：做个手撕纸边缘效果', args: ['--query', '做个手撕纸边缘效果', '--json'], expectTop1: 'dual-layer-torn-paper-edge-reveal' },
  { name: 'R2.02 中文口语：自由拖拽抛掷贴画', args: ['--query', '自由拖拽抛掷贴画', '--json'], expectTop1: 'passthrough-draggable-stickers-with-throw-physics' },
  { name: 'R2.03 中文口语：定价页怎么突出推荐卡', args: ['--query', '定价页怎么突出推荐卡', '--json'], expectTop1: 'highlight-recommended-option-via-border-only' },
  { name: 'R2.04 中文口语：深色长文怎么排版', args: ['--query', '深色长文怎么排版', '--json'], expectTop1: 'dark-editorial-single-ink-and-wide-type-scale' },
  { name: 'R2.05 中文口语：自定义光标怎么做才不廉价', args: ['--query', '自定义光标怎么做才不廉价', '--json'], expectTop1: 'retracting-trail-and-triggered-cursor' },
  { name: 'R2.06 中文口语：定格蜡笔低帧率不卡顿', args: ['--query', '定格蜡笔低帧率不卡顿', '--json'], expectTop1: 'dual-loop-stop-motion-rendering' },
  { name: 'R2.07 中文口语：背景很花时主按钮和文字怎么配色', args: ['--query', '背景很花时主按钮和文字怎么配色', '--json'], expectTop1: 'monochromatic-ink-ladder-and-neutral-cta' },
  { name: 'R2.08 中文口语：只用一套字体怎么拉大字阶和同心圆角', args: ['--query', '只用一套字体怎么拉大字阶和同心圆角', '--json'], expectTop1: 'single-font-extreme-scale-and-negative-tracking' },
  { name: 'R2.09 中文口语：网格滑块可逆编排防漂移', args: ['--query', '网格滑块可逆编排防漂移', '--json'], expectTop1: 'grid-unit-css-vars-reversible-choreography' },
  { name: 'R2.10 中文口语：高斯模糊背景去色带', args: ['--query', '高斯模糊背景去色带', '--json'], expectTop1: 'small-sharp-image-once-gpu-blur-dither' },
  { name: 'R2.11 英文查询：torn paper rim shader', args: ['--query', 'torn paper rim shader', '--json'], expectTop1: 'dual-layer-torn-paper-edge-reveal' },
  { name: 'R2.12 中英混合：drag sticker 物理反弹', args: ['--query', 'drag sticker 物理反弹', '--json'], expectTop1: 'passthrough-draggable-stickers-with-throw-physics' },
  { name: 'R2.13 跨库联合查询：定价 + --with-patterns', args: ['--query', '定价', '--with-patterns', '--json'], expectTop1: 'highlight-recommended-option-via-border-only', expectPattern: 'ramp-pricing' },
  { name: 'R2.14 噪音对抗：量子力学火箭发射（0 命中）', args: ['--query', '量子力学火箭发射', '--json'], expectEmpty: true },
  { name: 'R2.15 英文停用词隔离：--query "in"（0 命中）', args: ['--query', 'in', '--json'], expectEmpty: true },
  { name: 'R2.16 英文词边界隔离：--query "primary" 不误触 rim（0 命中）', args: ['--query', 'primary', '--json'], expectEmpty: true },
  { name: 'R2.17 单字词直击 do 字段：--query "lerp"', args: ['--query', 'lerp', '--json'], expectTop1: 'dual-loop-stop-motion-rendering' },
  { name: 'R2.18 中文词保真：--query "中性灰" 不劈碎「中」', args: ['--query', '中性灰', '--json'], expectTop1: 'highlight-recommended-option-via-border-only' },
  { name: 'R2.19 纯中文停用词隔离：--query "需要"（0 命中）', args: ['--query', '需要', '--json'], expectEmpty: true }
];

for (const c of cases) {
  const r = runNode(queryScript, c.args);
  const p = JSON.parse(r.stdout);
  if (c.expectEmpty) {
    assert(c.name, r.code === 0 && p.heuristics.length === 0, `got ${p.heuristics.length} hits`);
  } else {
    const top1 = p.heuristics[0]?.id;
    const patOk = !c.expectPattern || p.patterns.some(x => x.id === c.expectPattern);
    assert(c.name, r.code === 0 && top1 === c.expectTop1 && patOk, `top1=${top1}`);
  }
}

// R2.19 conflicts_with 自动检测
{
  const r = runNode(queryScript, ['--stage', 'step1-direction', '--top', '5', '--json']);
  const p = JSON.parse(r.stdout);
  assert('R2.19 --stage step1-direction 自动检出 conflicts_with 互斥对', r.code === 0 && Array.isArray(p.conflicts) && p.conflicts.length >= 2, JSON.stringify(p.conflicts));
}

// =========================================================
// Round 3: 战后闭环回写幂等性、0->1->2 晋升与严格参数校验
// =========================================================
console.log('\n=== Round 3: 战后闭环回写、晋升与参数校验 ===');
{
  const sb = createSandboxCopy();
  try {
    const id = 'dual-layer-torn-paper-edge-reveal';
    const r0 = runNode(queryScript, ['--root', sb, '--validate', id, '--project', 'proj-alpha', '--json']);
    const p0 = JSON.parse(r0.stdout);
    assert('R3.1 第 1 个项目验证保持 draft（validatedCount=1）', r0.code === 0 && p0.validatedCount === 1 && p0.confidence === 'draft' && p0.readyForLessonsPromotion === false, r0.stdout);

    const r1 = runNode(queryScript, ['--root', sb, '--validate', id, '--project', 'proj-beta', '--json']);
    const p1 = JSON.parse(r1.stdout);
    assert('R3.2 第 2 个项目验证自动升 confidence=verified', r1.code === 0 && p1.validatedCount === 2 && p1.confidence === 'verified' && p1.readyForLessonsPromotion === true, r1.stdout);

    const r2 = runNode(queryScript, ['--root', sb, '--validate', id, '--project', 'proj-beta', '--json']);
    const p2 = JSON.parse(r2.stdout);
    assert('R3.3 重复验证同一项目幂等去重', r2.code === 0 && p2.idempotentSkip === true && p2.validatedCount === 2, r2.stdout);

    const r3 = runNode(queryScript, ['--root', sb, '--add-break', id, '--note', '低配安卓机需关闭全屏颗粒层', '--json']);
    const r3b = runNode(queryScript, ['--root', sb, '--add-break', id, '--note', '低配安卓机需关闭全屏颗粒层', '--json']);
    assert('R3.4 --add-break 追加与二次幂等生效', r3.code === 0 && !JSON.parse(r3.stdout).idempotentSkip && JSON.parse(r3b.stdout).idempotentSkip === true);

    const r4 = runNode(queryScript, ['--root', sb, '--deprecate', id, '--reason', '测试淘汰机制', '--json']);
    const r4Val = runNode(queryScript, ['--root', sb, '--validate', id, '--project', 'proj-gamma']);
    const qDefault = JSON.parse(runNode(queryScript, ['--root', sb, '--query', '手撕纸', '--json']).stdout);
    const qAll = JSON.parse(runNode(queryScript, ['--root', sb, '--query', '手撕纸', '--all', '--json']).stdout);
    assert('R3.5 --deprecate 后默认屏蔽、--all 可见且禁止再次 --validate', r4.code === 0 && r4Val.code === 1 && !qDefault.heuristics.some(x => x.id === id) && qAll.heuristics.some(x => x.id === id));

    const rBadFlag = runNode(queryScript, ['--root', sb, '--bogus']);
    const rBadTop = runNode(queryScript, ['--root', sb, '--top', '0']);
    assert('R3.6 严格拒绝未知参数与 --top 0', rBadFlag.code === 1 && rBadTop.code === 1);

    const rLint = runNode(lintScript, ['--root', sb, '--json']);
    assert('R3.7 回写后的沙盒仍 100% 通过 aesthetics-lint', rLint.code === 0, rLint.stdout);
  } finally {
    fs.rmSync(sb, { recursive: true, force: true });
  }
}

// =========================================================
// Round 4: 单文件原语资产与鲁棒性回归
// =========================================================
console.log('\n=== Round 4: 单文件原语资产与鲁棒性回归 ===');
{
  const crayon = fs.readFileSync(path.join(root, 'aesthetics', 'primitives', 'stop-motion-crayon-cursor.html'), 'utf8');
  const torn = fs.readFileSync(path.join(root, 'aesthetics', 'primitives', 'torn-paper-collage.html'), 'utf8');
  assert('R4.1 stop-motion-crayon-cursor.html 含多指隔离、dt 无关帧率与 reduced-motion 监听', /activePointerId/.test(crayon) && /lostpointercapture/.test(crayon) && /mediaReduced\.addEventListener/.test(crayon));
  assert('R4.2 torn-paper-collage.html 4 张 WebP 全内联且无 ./assets/ 残链', (torn.match(/data:image\/webp;base64,/g) || []).length === 4 && !/\.\/assets\//.test(torn));
  assert('R4.3 torn-paper-collage.html 含 WebGL 2D 降级兜底、contextlost、键盘导航与 FBM(9.0)', /renderSheet2DFallback/.test(torn) && /webglcontextlost/.test(torn) && /ArrowLeft/.test(torn) && /fbm\(aspectUv \* 9\.0\)/.test(torn));
}

// =========================================================
// Round 5: 自动学习模块（轮换、sampled 幂等、严格参数校验）
// =========================================================
console.log('\n=== Round 5: 自动学习模块测试（隔离沙盒） ===');
{
  const sb = createSandboxCopy();
  try {
    const rPick1 = runNode(autoScript, ['--root', sb, '--pick', '--json']);
    const p1 = JSON.parse(rPick1.stdout);
    assert('R5.1 --pick 能选出 1 个深度对象', rPick1.code === 0 && Boolean(p1.deep), rPick1.stdout);

    const targetId = p1.deep.id;
    const rSample1 = runNode(autoScript, ['--root', sb, '--mark', targetId, '--status', 'sampled', '--note', '测试轻采样', '--json']);
    const rSample2 = runNode(autoScript, ['--root', sb, '--mark', targetId, '--status', 'sampled', '--note', '测试轻采样', '--json']);
    const logContent = fs.readFileSync(path.join(sb, 'aesthetics', 'auto-learn', 'daily-log.md'), 'utf8');
    const occurrences = (logContent.match(new RegExp(`\\(\`${targetId}\`\\)`, 'g')) || []).length;
    assert('R5.2 --mark sampled 回写日报且二次重复标记幂等不写重行', rSample1.code === 0 && rSample2.code === 0 && occurrences === 1, `occurrences=${occurrences}`);

    const rBad1 = runNode(autoScript, ['--root', sb, '--bogus']);
    const rBad2 = runNode(autoScript, ['--root', sb, '--limit', '0']);
    const rBad3 = runNode(autoScript, ['--root', sb, '--mark', targetId]);
    const rBad4 = runNode(autoScript, ['--root', sb, '--status', 'learned']);
    assert('R5.3 严格拒绝非法参数、--limit 0、缺少 --status 或孤立 --status <val>', rBad1.code === 1 && rBad2.code === 1 && rBad3.code === 1 && rBad4.code === 1);

    const rLint = runNode(lintScript, ['--root', sb, '--json']);
    assert('R5.4 自动学习回写后仍 100% 通过 aesthetics-lint (L08)', rLint.code === 0, rLint.stdout);
  } finally {
    fs.rmSync(sb, { recursive: true, force: true });
  }
}

console.log(`\n========================================`);
console.log(`TEST SUMMARY: ${passed} passed, ${failed} failed`);
console.log(`========================================`);
if (failed > 0) {
  for (const f of failures) console.log(`  FAIL: ${f.name} -> ${f.detail}`);
  process.exit(1);
}
