#!/usr/bin/env node
/**
 * LIM DESIGN 周五量化复盘与观测账本 CLI v3.1（weekly-report.mjs，零外部依赖）
 *
 * 用法：
 *   1. 记录项目验收数据并自动回填 heuristics.json / patterns/index.json：
 *      node tools/weekly-report.mjs --record --project lianxi/knoba-01 --version v3.1 \
 *        --level L2 --surface showcase --prd-gate pass --design-gate-p0 0 --design-gate-p1 0 \
 *        --blind-rounds 2 --kk-first-pass pending --used-heuristics single-font-extreme-scale-and-negative-tracking
 *
 *   2. 输出周五 4 项量化指标与治理预警建议：
 *      node tools/weekly-report.mjs --summary [--days all|7|30] [--root <dir>] [--json]
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const defaultRoot = path.resolve(__dirname, '..');

const VALID_LEVELS = new Set(['L0', 'L1a', 'L1b', 'L2']);
const VALID_SURFACES = new Set(['showcase', 'tool', 'both']);
const VALID_PRD = new Set(['pass', 'fail', 'na']);

function parseArgs(argv) {
  const opts = {
    root: defaultRoot,
    record: false,
    summary: false,
    json: false,
    days: 'all',
    project: '',
    version: '',
    date: '',
    level: 'L1b',
    surface: 'showcase',
    prdGate: 'na',
    designGateP0: null,
    designGateP1: null,
    blindRounds: null,
    kkFirstPass: 'pending',
    usedHeuristics: [],
    usedPatterns: [],
    usedRecipes: [],
    notes: ''
  };

  function needVal(flag, i) {
    const val = argv[i + 1];
    if (val === undefined || val.startsWith('--')) {
      console.error(`Error: ${flag} 缺少参数值`);
      process.exit(1);
    }
    return val;
  }

  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--help' || a === '-h') {
      console.log('Usage:\n  node tools/weekly-report.mjs --record --project <name> [options] [--json]\n  node tools/weekly-report.mjs --summary [--days all|7|30] [--root <dir>] [--json]');
      process.exit(0);
    } else if (a === '--root') { opts.root = path.resolve(needVal(a, i)); i++; }
    else if (a === '--record') opts.record = true;
    else if (a === '--summary') opts.summary = true;
    else if (a === '--json') opts.json = true;
    else if (a === '--days') { opts.days = needVal(a, i).trim().toLowerCase(); i++; }
    else if (a === '--project') { opts.project = needVal(a, i).trim(); i++; }
    else if (a === '--version') { opts.version = needVal(a, i).trim(); i++; }
    else if (a === '--date') { opts.date = needVal(a, i).trim(); i++; }
    else if (a === '--level') { opts.level = needVal(a, i).trim(); i++; }
    else if (a === '--surface') { opts.surface = needVal(a, i).trim().toLowerCase(); i++; }
    else if (a === '--prd-gate') { opts.prdGate = needVal(a, i).trim().toLowerCase(); i++; }
    else if (a === '--design-gate-p0') { opts.designGateP0 = Number(needVal(a, i)); i++; }
    else if (a === '--design-gate-p1') { opts.designGateP1 = Number(needVal(a, i)); i++; }
    else if (a === '--blind-rounds') { opts.blindRounds = Number(needVal(a, i)); i++; }
    else if (a === '--kk-first-pass') { opts.kkFirstPass = needVal(a, i).trim().toLowerCase(); i++; }
    else if (a === '--used-heuristics') {
      opts.usedHeuristics = needVal(a, i).split(',').map((s) => s.trim()).filter(Boolean);
      i++;
    } else if (a === '--used-patterns') {
      opts.usedPatterns = needVal(a, i).split(',').map((s) => s.trim()).filter(Boolean);
      i++;
    } else if (a === '--used-recipes') {
      opts.usedRecipes = needVal(a, i).split(',').map((s) => {
        const t = s.trim();
        return /^\d+$/.test(t) ? Number(t) : t;
      }).filter((x) => x !== '');
      i++;
    } else if (a === '--notes') { opts.notes = needVal(a, i).trim(); i++; }
    else {
      console.error(`Error: 未知参数 "${a}"`);
      process.exit(1);
    }
  }

  return opts;
}

function todayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function writeAtomic(filePath, content) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const tmpPath = `${filePath}.${process.pid}.tmp`;
  fs.writeFileSync(tmpPath, content, 'utf8');
  fs.renameSync(tmpPath, filePath);
}

function readLedger(ledgerPath) {
  if (!fs.existsSync(ledgerPath)) return [];
  const raw = fs.readFileSync(ledgerPath, 'utf8');
  const rows = [];
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    rows.push(JSON.parse(trimmed));
  }
  return rows;
}

function writeLedger(ledgerPath, rows) {
  const content = rows.map((r) => JSON.stringify(r)).join('\n') + (rows.length ? '\n' : '');
  writeAtomic(ledgerPath, content);
}

function backfillKnowledge(root, project, heuristicIds, patternIds) {
  const backfill = { heuristicsUpdated: [], heuristicsPromoted: [], heuristicsWarnings: [], patternsUpdated: [], patternsWarnings: [] };
  const today = todayISO();

  if (heuristicIds.length > 0) {
    const hp = path.join(root, 'aesthetics', 'heuristics.json');
    if (fs.existsSync(hp)) {
      const hData = JSON.parse(fs.readFileSync(hp, 'utf8'));
      let changed = false;
      for (const hid of heuristicIds) {
        const item = (hData.heuristics || []).find((h) => h.id === hid);
        if (!item) {
          backfill.heuristicsWarnings.push(`未找到 heuristic id="${hid}"`);
          continue;
        }
        if (item.status === 'deprecated') {
          backfill.heuristicsWarnings.push(`跳过已淘汰 heuristic id="${hid}"`);
          continue;
        }
        item.validated_in = Array.isArray(item.validated_in) ? item.validated_in : [];
        if (!item.validated_in.includes(project)) {
          item.validated_in.push(project);
          item.updated = today;
          changed = true;
          backfill.heuristicsUpdated.push(hid);
        }
        const uniqueCount = new Set(item.validated_in).size;
        if (uniqueCount >= 2 && item.confidence === 'draft') {
          item.confidence = 'verified';
          item.updated = today;
          changed = true;
          backfill.heuristicsPromoted.push(hid);
        }
      }
      if (changed) {
        hData.updated = today;
        writeAtomic(hp, JSON.stringify(hData, null, 2) + '\n');
      }
    }
  }

  if (patternIds.length > 0) {
    const pp = path.join(root, 'patterns', 'index.json');
    if (fs.existsSync(pp)) {
      const pList = JSON.parse(fs.readFileSync(pp, 'utf8'));
      let changed = false;
      for (const pid of patternIds) {
        const item = pList.find((p) => p.id === pid);
        if (!item) {
          backfill.patternsWarnings.push(`未找到 pattern id="${pid}"`);
          continue;
        }
        item.used_in = Array.isArray(item.used_in) ? item.used_in : [];
        if (!item.used_in.includes(project)) {
          item.used_in.push(project);
          changed = true;
          backfill.patternsUpdated.push(pid);
        }
      }
      if (changed) {
        writeAtomic(pp, JSON.stringify(pList, null, 2) + '\n');
      }
    }
  }

  return backfill;
}

function handleRecord(opts) {
  if (!opts.project) {
    console.error('Error: --record 必须提供 --project <项目名>');
    process.exit(1);
  }
  const normLevel = opts.level.toUpperCase() === 'L1A' ? 'L1a' : opts.level.toUpperCase() === 'L1B' ? 'L1b' : opts.level.toUpperCase();
  if (!VALID_LEVELS.has(normLevel)) {
    console.error(`Error: 非法 --level "${opts.level}"，允许 L0 / L1a / L1b / L2`);
    process.exit(1);
  }
  if (!VALID_SURFACES.has(opts.surface)) {
    console.error(`Error: 非法 --surface "${opts.surface}"，允许 showcase / tool / both`);
    process.exit(1);
  }
  if (!VALID_PRD.has(opts.prdGate)) {
    console.error(`Error: 非法 --prd-gate "${opts.prdGate}"，允许 pass / fail / na`);
    process.exit(1);
  }

  let kkVal = null;
  if (opts.kkFirstPass === 'true' || opts.kkFirstPass === 'yes' || opts.kkFirstPass === '1') kkVal = true;
  else if (opts.kkFirstPass === 'false' || opts.kkFirstPass === 'no' || opts.kkFirstPass === '0') kkVal = false;
  else if (opts.kkFirstPass !== 'pending' && opts.kkFirstPass !== 'null') {
    console.error(`Error: 非法 --kk-first-pass "${opts.kkFirstPass}"，允许 true / false / pending`);
    process.exit(1);
  }

  if (opts.designGateP0 !== null && (!Number.isInteger(opts.designGateP0) || opts.designGateP0 < 0)) {
    console.error('Error: --design-gate-p0 必须为非负整数');
    process.exit(1);
  }
  if (opts.designGateP1 !== null && (!Number.isInteger(opts.designGateP1) || opts.designGateP1 < 0)) {
    console.error('Error: --design-gate-p1 必须为非负整数');
    process.exit(1);
  }
  if (opts.blindRounds !== null && (!Number.isInteger(opts.blindRounds) || opts.blindRounds < 0)) {
    console.error('Error: --blind-rounds 必须为非负整数');
    process.exit(1);
  }

  const recordDate = opts.date || todayISO();
  const key = `${opts.project}@${opts.version || recordDate}`;
  const entry = {
    id: key,
    date: recordDate,
    project: opts.project,
    version: opts.version || null,
    level: normLevel,
    surface: opts.surface,
    prd_gate: opts.prdGate,
    design_gate_p0: opts.designGateP0,
    design_gate_p1: opts.designGateP1,
    blind_rounds: opts.blindRounds,
    kk_first_pass: kkVal,
    used_heuristics: [...new Set(opts.usedHeuristics)],
    used_patterns: [...new Set(opts.usedPatterns)],
    used_recipes: [...new Set(opts.usedRecipes)],
    notes: opts.notes || ''
  };

  const ledgerPath = path.join(opts.root, 'contract', 'metrics-ledger.jsonl');
  const rows = readLedger(ledgerPath);
  const existingIdx = rows.findIndex((r) => r.id === key);
  const action = existingIdx >= 0 ? 'updated' : 'inserted';
  if (existingIdx >= 0) rows[existingIdx] = entry;
  else rows.push(entry);

  writeLedger(ledgerPath, rows);
  const backfill = backfillKnowledge(opts.root, opts.project, entry.used_heuristics, entry.used_patterns);

  const output = { action, ledgerTotal: rows.length, entry, backfill };
  if (opts.json) {
    console.log(JSON.stringify(output, null, 2));
  } else {
    console.log(`[${action.toUpperCase()}] ${entry.id} (ledger=${rows.length})`);
    if (backfill.heuristicsUpdated.length) console.log(`  heuristics.validated_in 回填: ${backfill.heuristicsUpdated.join(', ')}`);
    if (backfill.heuristicsPromoted.length) console.log(`  heuristics 自动晋升 verified: ${backfill.heuristicsPromoted.join(', ')}`);
    if (backfill.patternsUpdated.length) console.log(`  patterns.used_in 回填: ${backfill.patternsUpdated.join(', ')}`);
    for (const w of [...backfill.heuristicsWarnings, ...backfill.patternsWarnings]) console.log(`  ⚠️ ${w}`);
  }
}

/**
 * 确定性映射《design-contract.md》硬规范条款与现有代码门禁（design-gate G00–G19 / prd-gate）。
 */
function analyzeRuleCodification(root) {
  const contractPath = path.join(root, 'contract', 'design-contract.md');
  const designGatePath = path.join(root, 'tools', 'design-gate.mjs');
  const prdGatePath = path.join(root, 'tools', 'prd-gate.mjs');
  const lintPath = path.join(root, 'tools', 'aesthetics-lint.mjs');

  const gRules = fs.existsSync(designGatePath)
    ? [...new Set([...fs.readFileSync(designGatePath, 'utf8').matchAll(/'(G\d{2})'/g)].map((m) => m[1]))].sort()
    : [];
  const lRules = fs.existsSync(lintPath)
    ? [...new Set([...fs.readFileSync(lintPath, 'utf8').matchAll(/'(L\d{2})'/g)].map((m) => m[1]))].sort()
    : [];
  const hasPrdGate = fs.existsSync(prdGatePath);

  if (!fs.existsSync(contractPath)) {
    return {
      contractLines: 0,
      contractChars: 0,
      marginLines: 95,
      totalClauses: 0,
      codifiedClauses: 0,
      codificationRate: null,
      gateRules: { designGate: gRules, aestheticsLint: lRules, hasPrdGate },
      clauses: []
    };
  }

  const md = fs.readFileSync(contractPath, 'utf8').replace(/\r\n/g, '\n');
  const lines = md.split('\n');
  const contractLines = lines[lines.length - 1] === '' ? lines.length - 1 : lines.length;
  const contractChars = md.length;
  const marginLines = 95 - contractLines;

  // 逐条解析规范条款（跳过总纲/晋升元数据，仅计设计规范与验收硬条文）
  const CODABLE_PATTERNS = [
    { re: /PRD|DESIGN\.md|独立定调/i, gate: 'prd-gate + G00' },
    { re: /中性色.*85%|C\s*≤\s*0\.02|C<=0\.02|双层语义色表|15|9 核心/i, gate: 'G00/G13/G14' },
    { re: /AI 默认色|墨绿.*米黄/i, gate: 'G13/G14' },
    { re: /网红模板|渐变.*光晕|蓝紫/i, gate: 'G12/G13' },
    { re: /排版|字体.*2|font|字重|tabular-nums|16px|75ch|12px/i, gate: 'G01/G02/G03/G04/G15' },
    { re: /嵌套|溢出/i, gate: 'G11/G18' },
    { re: /焦点|focus-visible|对比度|contrast|4\.5:1|3:1|disabled|opacity:\s*0\.5|24×24px/i, gate: 'G05/G06/G08/G09/G17/G19' },
    { re: /prefers-reduced-motion|0\.5s|缓动/i, gate: 'G10' },
    { re: /外链|字体|降级/i, gate: 'G07' },
    { re: /照片|图片|proportion|object-fit/i, gate: 'G16' },
    { re: /design-gate\.mjs/i, gate: 'G00–G19' }
  ];

  let section = '';
  const clauses = [];
  for (const raw of lines) {
    if (raw.startsWith('## ')) {
      section = raw.replace(/^##\s+/, '').trim();
      continue;
    }
    if (section === '总纲' || section.startsWith('晋升规则')) continue;
    if (/^(?:-|\d+\.)\s+\*\*/.test(raw) || /^\s{2}\d+\.\s+/.test(raw)) {
      const hit = CODABLE_PATTERNS.find((p) => p.re.test(raw));
      clauses.push({
        section,
        text: raw.trim().slice(0, 72),
        codifiedBy: hit ? hit.gate : null
      });
    }
  }

  const codifiedClauses = clauses.filter((c) => c.codifiedBy !== null).length;
  const totalClauses = clauses.length;
  const codificationRate = totalClauses > 0 ? Number(((codifiedClauses / totalClauses) * 100).toFixed(1)) : null;

  return {
    contractLines,
    contractChars,
    marginLines,
    totalClauses,
    codifiedClauses,
    codificationRate,
    gateRules: { designGate: gRules, aestheticsLint: lRules, hasPrdGate },
    clauses
  };
}

function collectKnowledgeStats(root) {
  const hp = path.join(root, 'aesthetics', 'heuristics.json');
  const pp = path.join(root, 'patterns', 'index.json');
  const rp = path.join(root, 'research', 'recipes-index.json');

  const heuristics = hp && fs.existsSync(hp) ? (JSON.parse(fs.readFileSync(hp, 'utf8')).heuristics || []) : [];
  const activeH = heuristics.filter((h) => h.status === 'active');
  const validatedH = activeH.filter((h) => Array.isArray(h.validated_in) && h.validated_in.length > 0);
  const verifiedH = activeH.filter((h) => h.confidence === 'verified' || h.confidence === 'promoted');

  const patterns = pp && fs.existsSync(pp) ? JSON.parse(fs.readFileSync(pp, 'utf8')) : [];
  const usedP = patterns.filter((p) => Array.isArray(p.used_in) && p.used_in.length > 0);
  const bySurface = { showcase: 0, tool: 0, both: 0, unspecified: 0 };
  for (const p of patterns) {
    if (bySurface[p.surface] !== undefined) bySurface[p.surface] += 1;
    else bySurface.unspecified += 1;
  }

  const recipes = rp && fs.existsSync(rp) ? JSON.parse(fs.readFileSync(rp, 'utf8')) : [];
  const visibleR = recipes.filter((r) => r.default_visible !== false);
  const vanillaAll = recipes.filter((r) => r.stack === 'html-native' || r.vanilla_ready === true);
  const vanillaVisible = visibleR.filter((r) => r.stack === 'html-native' || r.vanilla_ready === true);

  return {
    heuristics: { total: activeH.length, validated: validatedH.length, verified: verifiedH.length },
    patterns: { total: patterns.length, used: usedP.length, bySurface },
    recipes: {
      total: recipes.length,
      defaultVisible: visibleR.length,
      vanillaReadyTotal: vanillaAll.length,
      vanillaReadyTotalPct: recipes.length ? Number(((vanillaAll.length / recipes.length) * 100).toFixed(1)) : 0,
      vanillaReadyVisible: vanillaVisible.length,
      vanillaReadyVisiblePct: visibleR.length ? Number(((vanillaVisible.length / visibleR.length) * 100).toFixed(1)) : 0
    }
  };
}

function handleSummary(opts) {
  const ledgerPath = path.join(opts.root, 'contract', 'metrics-ledger.jsonl');
  const allRows = readLedger(ledgerPath);

  let rows = allRows;
  if (opts.days !== 'all') {
    const daysNum = Number(opts.days);
    if (!Number.isFinite(daysNum) || daysNum < 1) {
      console.error(`Error: 非法 --days "${opts.days}"，允许 all 或正整数`);
      process.exit(1);
    }
    const cutoff = Date.now() - daysNum * 86400 * 1000;
    rows = allRows.filter((r) => {
      const ts = Date.parse(r.date || '');
      return Number.isFinite(ts) && ts >= cutoff;
    });
  }

  const decidedKk = rows.filter((r) => typeof r.kk_first_pass === 'boolean');
  const pendingKk = rows.filter((r) => r.kk_first_pass === null || r.kk_first_pass === undefined);
  const kkPassed = decidedKk.filter((r) => r.kk_first_pass === true).length;
  const kkFirstPassRate = decidedKk.length > 0 ? Number(((kkPassed / decidedKk.length) * 100).toFixed(1)) : null;

  const withRounds = rows.filter((r) => typeof r.blind_rounds === 'number');
  const avgBlindRounds = withRounds.length > 0
    ? Number((withRounds.reduce((acc, r) => acc + r.blind_rounds, 0) / withRounds.length).toFixed(2))
    : null;

  const consumed = rows.filter((r) =>
    (Array.isArray(r.used_heuristics) && r.used_heuristics.length > 0) ||
    (Array.isArray(r.used_patterns) && r.used_patterns.length > 0) ||
    (Array.isArray(r.used_recipes) && r.used_recipes.length > 0)
  ).length;
  const consumptionRate = rows.length > 0 ? Number(((consumed / rows.length) * 100).toFixed(1)) : null;

  const codification = analyzeRuleCodification(opts.root);
  const knowledge = collectKnowledgeStats(opts.root);

  const alerts = [];
  if (kkFirstPassRate !== null && kkFirstPassRate < 70) {
    alerts.push(`kk 一次通过率 ${kkFirstPassRate}% < 70% → 补齐标尺包/锚点图/反例库`);
  }
  if (avgBlindRounds !== null && avgBlindRounds > 1.5) {
    alerts.push(`盲审平均返工 ${avgBlindRounds} 轮 > 1.5 → 将高频驳回项下沉至 tools/design-gate.mjs`);
  }
  if (codification.marginLines < 20) {
    alerts.push(`契约余量仅 ${codification.marginLines} 行 < 20 行 → 立刻压缩或归档过时条款`);
  }
  if (consumptionRate !== null && consumptionRate < 30) {
    alerts.push(`内库消费率 ${consumptionRate}% < 30% → 优先优化检索字段并强制 Gate 2 召回`);
  }
  if (knowledge.patterns.bySurface.tool < 4) {
    alerts.push(`B 端 tool 模式仅 ${knowledge.patterns.bySurface.tool} 条 → 优先补充高密度后台模式`);
  }

  const report = {
    window: opts.days,
    totalRecordsInLedger: allRows.length,
    matchedRecords: rows.length,
    kpis: {
      kkFirstPassRatePct: kkFirstPassRate,
      kkDecidedCount: decidedKk.length,
      kkPendingCount: pendingKk.length,
      avgBlindReviewRounds: avgBlindRounds,
      blindReviewSampleCount: withRounds.length,
      ruleCodificationRatePct: codification.codificationRate,
      codifiedClauses: codification.codifiedClauses,
      totalClauses: codification.totalClauses,
      contractLines: codification.contractLines,
      contractChars: codification.contractChars,
      contractMarginLines: codification.marginLines,
      internalConsumptionRatePct: consumptionRate,
      consumedProjectsCount: consumed
    },
    gateRules: codification.gateRules,
    knowledge,
    alerts,
    recentProjects: rows.slice(-5)
  };

  if (opts.json) {
    console.log(JSON.stringify(report, null, 2));
    return;
  }

  console.log(`=== LIM DESIGN 观测统计报告（窗口: ${opts.days} | 记录: ${rows.length}/${allRows.length}）===\n`);
  console.log(`1. kk 一次通过率：${kkFirstPassRate === null ? `暂无已签收记录（待签收 ${pendingKk.length} 条）` : `${kkFirstPassRate}% (${kkPassed}/${decidedKk.length}，待签收 ${pendingKk.length} 条)`}`);
  console.log(`2. 盲审平均返工轮次：${avgBlindRounds === null ? '暂无记录' : `${avgBlindRounds} 轮 (样本 ${withRounds.length})`}`);
  console.log(`3. 规则代码化率：${codification.codificationRate ?? 'N/A'}% (${codification.codifiedClauses}/${codification.totalClauses} 条硬条款已机检覆盖；门禁 ${codification.gateRules.designGate.length} G-rules + ${codification.gateRules.aestheticsLint.length} L-rules；契约 ${codification.contractLines}/95 行，余量 ${codification.marginLines} 行)`);
  console.log(`4. 内库消费率：${consumptionRate === null ? '暂无记录' : `${consumptionRate}% (${consumed}/${rows.length} 个交付项目实际引用内库)`}`);

  console.log('\n--- 资产库实时盘点 ---');
  console.log(`- 启发式经验 (heuristics)：${knowledge.heuristics.total} 条（已验证项目回填 ${knowledge.heuristics.validated} 条，verified+ ${knowledge.heuristics.verified} 条）`);
  console.log(`- 模式库 (patterns)：${knowledge.patterns.total} 条（tool=${knowledge.patterns.bySurface.tool}, showcase=${knowledge.patterns.bySurface.showcase}, both=${knowledge.patterns.bySurface.both}, 已落地项目=${knowledge.patterns.used}）`);
  console.log(`- 做法卡 (recipes)：${knowledge.recipes.total} 张（默认可见 ${knowledge.recipes.defaultVisible} 张；原生/CSS·WAAPI 就绪 ${knowledge.recipes.vanillaReadyTotal}/${knowledge.recipes.total}=${knowledge.recipes.vanillaReadyTotalPct}%，默认可见就绪 ${knowledge.recipes.vanillaReadyVisible}/${knowledge.recipes.defaultVisible}=${knowledge.recipes.vanillaReadyVisiblePct}%）`);

  if (alerts.length > 0) {
    console.log('\n--- 治理预警 ---');
    for (const a of alerts) console.log(`  ⚠️ ${a}`);
  } else {
    console.log('\n治理状态：✅ 全部阈值健康');
  }
}

const opts = parseArgs(process.argv.slice(2));
if (!opts.record && !opts.summary) opts.summary = true;
if (opts.record && opts.summary) {
  console.error('Error: --record 与 --summary 不能同时使用');
  process.exit(1);
}

if (opts.record) handleRecord(opts);
else handleSummary(opts);
