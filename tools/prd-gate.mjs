#!/usr/bin/env node
/**
 * prd-gate.mjs — LIM DESIGN v3.0 Deterministic PRD Readiness Gate (Step 0/1)
 *
 * 用途：在进入灵感发散与写代码前，确定性校验项目 `PRODUCT.md`（轻量设计 PRD）：
 *   - 拦截未替换的模板尖括号占位符 `<例：...>` / `<名称>` 等
 *   - 拦截受众与品牌气质中的空泛套话词（所有人、年轻用户、高级感、科技感、现代极简、赋能等）
 *   - 按任务级别（L1a vs L1b/L2）核验必填章节完整性
 *   - 对 L1b/L2 强制核验：≥2 条 `REQ-*` + `Done When`、≥2 条 `No-Gos`、≥1 条 `Rabbit Holes`、
 *     ≥2 组「明确避免 → 取而代之」以及第 8 节硬体检勾选数 ≥ 5/6（L1a 自动豁免第 4–8 节）
 *
 * 用法：
 *   node tools/prd-gate.mjs <path/to/PRODUCT.md> [--level L1a|L1b|L2] [--json]
 */

import fs from 'node:fs';
import path from 'node:path';

const VALID_LEVELS = ['L1A', 'L1B', 'L2'];

const PLACEHOLDER_PATTERNS = [
  /<例[:：][^>\n]+>/g,
  /<(?:名称|具体是谁|当前痛点|本次愿意|具体可感|核心职责|可客观检验|含正常流转|默认初始|异步耗时|零数据|表单非法|首屏视线)[^>\n]*>/g,
  /<L1a\s*\/\s*L1b\s*\/\s*L2>/gi,
  /<全中文\s*\/\s*英文\s*\/\s*双语>/g,
  /<离线单文件[^>\n]*>/g,
  /<\.{3,}>/g,
];

const VAGUE_AUDIENCE_REGEX = /(所有人|全体用户|大众用户|所有年轻用户|广大用户|任何用户)/;
const BANNED_BUZZWORDS_REGEX = /(高级感|科技感|现代极简|时尚大气|高端大气|赋能|抓手|颠覆性|生态闭环)/g;

function parseArgs(argv) {
  const args = { file: null, level: null, json: false, help: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '-h' || a === '--help') args.help = true;
    else if (a === '--json') args.json = true;
    else if (a === '--level' && argv[i + 1]) args.level = argv[++i].toUpperCase();
    else if (a.startsWith('--level=')) args.level = a.slice(8).toUpperCase();
    else if (!a.startsWith('--') && !args.file) args.file = a;
  }
  return args;
}

function stripCodeFences(md) {
  return md.replace(/\r\n/g, '\n').replace(/```[\s\S]*?```/g, '');
}

function extractSection(md, secNum) {
  const norm = md.replace(/\r\n/g, '\n');
  const headerRe = /^##\s+(\d+)\.[^\n]*$/gm;
  const headers = [];
  let m;
  while ((m = headerRe.exec(norm)) !== null) {
    headers.push({ num: Number(m[1]), start: m.index + m[0].length, headerIndex: m.index });
  }
  const idx = headers.findIndex((h) => h.num === secNum);
  if (idx === -1) return '';
  const end = idx + 1 < headers.length ? headers[idx + 1].headerIndex : norm.length;
  return norm.slice(headers[idx].start, end);
}

export function auditPrdContent(rawMd, explicitLevel = null) {
  const p0 = [];
  const p1 = [];
  const cleanMd = stripCodeFences(rawMd);
  const lines = rawMd.split(/\r?\n/);

  // 1. Detect level
  let detectedLevel = explicitLevel ? explicitLevel.toUpperCase() : null;
  if (!detectedLevel) {
    const lvMatch = cleanMd.match(/(?:任务)?(?:级别|分级)\*{0,2}[:：]\s*\*{0,2}`?(L1a|L1b|L2)`?/i);
    if (lvMatch) detectedLevel = lvMatch[1].toUpperCase();
  }
  const level = VALID_LEVELS.includes(detectedLevel) ? detectedLevel : 'L1B';
  if (explicitLevel && !VALID_LEVELS.includes(explicitLevel.toUpperCase())) {
    p0.push({ id: 'PRD00', rule: 'Invalid --level flag', detail: `Expected L1a | L1b | L2, got ${explicitLevel}` });
  }

  // 2. Check unfilled template placeholders (only inspect required sections for L1a)
  const targetTextForPlaceholders = level === 'L1A'
    ? [1, 2, 3].map((n) => extractSection(cleanMd, n)).join('\n')
    : cleanMd;

  const placeholderHits = [];
  for (const pat of PLACEHOLDER_PATTERNS) {
    const matches = targetTextForPlaceholders.match(pat);
    if (matches) placeholderHits.push(...matches);
  }
  if (placeholderHits.length > 0) {
    p0.push({
      id: 'PRD01',
      rule: 'Unfilled template placeholders (<...>)',
      detail: Array.from(new Set(placeholderHits)).slice(0, 6).join(', '),
    });
  }

  // 3. Check required sections 1..3 (L1a+)
  for (const sec of [1, 2, 3]) {
    const body = extractSection(cleanMd, sec).trim();
    if (!body || body.length < 20) {
      p0.push({ id: 'PRD02', rule: `Missing or empty Section ${sec}`, detail: `Section ${sec} is mandatory for ${level}` });
    }
  }

  // 4. Check vague audience & banned cliché buzzwords
  const sec1 = extractSection(cleanMd, 1);
  const sec2 = extractSection(cleanMd, 2);
  const audMatch = sec1.match(VAGUE_AUDIENCE_REGEX);
  if (audMatch) {
    p0.push({ id: 'PRD03', rule: 'Vague target audience forbidden', detail: `Hit "${audMatch[1]}" in Section 1` });
  }
  const buzzMatches = (sec1 + '\n' + sec2).match(BANNED_BUZZWORDS_REGEX);
  if (buzzMatches) {
    p0.push({
      id: 'PRD04',
      rule: 'Empty buzzwords forbidden in positioning/tone',
      detail: `Hit: ${Array.from(new Set(buzzMatches)).join(', ')}`,
    });
  }

  // 5. L1b / L2 deeper structural checks
  let reqCount = 0;
  let antiPairCount = 0;
  let checkedBoxes = 0;

  if (level === 'L1B' || level === 'L2') {
    for (const sec of [4, 5, 6, 7, 8]) {
      const body = extractSection(cleanMd, sec).trim();
      if (!body || body.length < 20) {
        p0.push({ id: 'PRD02', rule: `Missing or empty Section ${sec}`, detail: `Section ${sec} is mandatory for ${level}` });
      }
    }

    // REQ-* rows with non-empty Done When
    const sec4 = extractSection(cleanMd, 4);
    const reqRows = sec4
      .split(/\r?\n/)
      .filter((line) => /\|\s*`?REQ-\d+`?\s*\|/i.test(line));
    reqCount = reqRows.length;
    if (reqCount < 2) {
      p0.push({ id: 'PRD05', rule: 'Insufficient REQ-* rows (< 2)', detail: `Found ${reqCount} REQ rows in Section 4` });
    } else {
      for (const row of reqRows) {
        const cols = row.split('|').map((c) => c.trim()).filter(Boolean);
        const doneWhen = cols[cols.length - 1] || '';
        if (doneWhen.length < 4 || /^<.*>$/.test(doneWhen)) {
          p0.push({ id: 'PRD05', rule: 'Empty Done When criteria on REQ row', detail: row.slice(0, 70) });
        }
      }
    }

    // No-Gos (>=2) & Rabbit Holes (>=1)
    const noGosBlock = sec4.match(/No-Gos[\s\S]*?(?=Rabbit Holes|兔子洞|$)/i)?.[0] || '';
    const noGoBullets = (noGosBlock.match(/^\s*-\s+\S+/gm) || []).filter((l) => !l.includes('No-Gos'));
    if (noGoBullets.length < 2) {
      p0.push({ id: 'PRD06', rule: 'No-Gos requires >= 2 explicit items', detail: `Found ${noGoBullets.length}` });
    }

    const rabbitBlock = sec4.match(/(?:Rabbit Holes|兔子洞)[\s\S]*$/i)?.[0] || '';
    const rabbitBullets = (rabbitBlock.match(/^\s*-\s+\S+/gm) || []).filter((l) => !/Rabbit Holes|兔子洞/i.test(l));
    if (rabbitBullets.length < 1) {
      p0.push({ id: 'PRD06', rule: 'Rabbit Holes requires >= 1 explicit item', detail: `Found ${rabbitBullets.length}` });
    }

    // Section 7 Anti-Brief pairs (>= 2 data rows in table)
    const sec7 = extractSection(cleanMd, 7);
    const tableRows = sec7
      .split(/\r?\n/)
      .filter((l) => l.trim().startsWith('|') && !/明确避免|---/.test(l));
    antiPairCount = tableRows.length;
    if (antiPairCount < 2) {
      p0.push({ id: 'PRD07', rule: 'Anti-Brief requires >= 2 paired rows', detail: `Found ${antiPairCount}` });
    }

    // Section 8 Readiness Gate checkboxes (>= 5 checked)
    const sec8 = extractSection(cleanMd, 8);
    checkedBoxes = (sec8.match(/^\s*-\s*\[x\]/gim) || []).length;
    if (checkedBoxes < 5) {
      p0.push({
        id: 'PRD08',
        rule: 'Readiness Gate requires >= 5/6 checked items',
        detail: `Checked ${checkedBoxes}/6`,
      });
    }
  }

  // 6. Length bloat warning (P1)
  if (lines.length > 140) {
    p1.push({
      id: 'PRD09',
      rule: 'PRD length > 140 lines (keep lean to protect Agent attention)',
      detail: `lines=${lines.length}`,
    });
  }

  return {
    verdict: p0.length === 0 ? 'PASS' : 'FAIL',
    level,
    p0,
    p1,
    metrics: {
      lines: lines.length,
      reqCount,
      antiPairCount,
      checkedBoxes: level === 'L1A' ? 'EXEMPT' : checkedBoxes,
    },
  };
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help || !args.file) {
    console.log('Usage: node tools/prd-gate.mjs <path/to/PRODUCT.md> [--level L1a|L1b|L2] [--json]');
    process.exit(args.help ? 0 : 1);
  }
  const abs = path.resolve(args.file);
  if (!fs.existsSync(abs)) {
    console.error(`[prd-gate] File not found: ${abs}`);
    process.exit(1);
  }
  const content = fs.readFileSync(abs, 'utf8');
  const result = auditPrdContent(content, args.level);
  console.log(JSON.stringify({ file: args.file, ...result }, null, 2));
  process.exit(result.verdict === 'PASS' ? 0 : 1);
}

if (import.meta.url && process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'))) {
  main();
}
