#!/usr/bin/env node
/**
 * LIM DESIGN 审美经验、模式库与动效配方统一检索引擎 v3.1（零依赖）
 *
 * v3.1 升级点（保留全部 v3.0 参数与 JSON 字段向后兼容）：
 *   1. 新增 `--surface showcase|tool|both` 场景过滤（统一过滤 heuristics / patterns / recipes）
 *   2. 新增 `--with-recipes` 与 `--vanilla-only`（联合检索 research/recipes-index.json，默认屏蔽 default_visible:false 高危项，可用 `--allow-risk` 放开）
 *   3. 新增 B2B/工具端同义词组（表格/筛选/表单校验/抽屉/空加载报错三态）
 *   4. 保留闭环回写 CLI（--validate / --add-break / --deprecate）原子写入与严格幂等
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { appendLedger, heuristicEvidence, patternEvidence, readLedger } from './asset-evidence.mjs';
import { readPatterns, STAGES } from './pattern-library.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const defaultRoot = path.resolve(__dirname, '..');

const VALID_SURFACES = new Set(['showcase', 'tool', 'both']);
const VALID_MODES = new Set(['all', 'craft']);

const args = process.argv.slice(2);
const opts = {
  root: defaultRoot,
  stage: '',
  kind: '',
  surface: '',
  mode: 'all',
  details: false,
  query: '',
  top: 5,
  all: false,
  withPatterns: false,
  withRecipes: false,
  vanillaOnly: false,
  allowRisk: false,
  json: false,
  validateId: '',
  project: '',
  addBreakId: '',
  note: '',
  deprecateId: '',
  reason: ''
};

function requireVal(flag, i) {
  const val = args[i + 1];
  if (val === undefined || val.startsWith('--')) {
    console.error(`Error: ${flag} 缺少有效参数值`);
    process.exit(1);
  }
  return val;
}

for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === '--root') { opts.root = path.resolve(requireVal(a, i)); i++; }
  else if (a === '--stage') {
    opts.stage = requireVal(a, i).trim().toLowerCase();
    if (!STAGES.includes(opts.stage)) {
      console.error(`Error: 非法 --stage "${opts.stage}"`);
      process.exit(1);
    }
    i++;
  }
  else if (a === '--kind') { opts.kind = requireVal(a, i).trim().toLowerCase(); i++; }
  else if (a === '--surface') {
    const val = requireVal(a, i).trim().toLowerCase();
    if (!VALID_SURFACES.has(val)) {
      console.error(`Error: 非法 --surface "${val}"，允许 showcase / tool / both`);
      process.exit(1);
    }
    opts.surface = val;
    i++;
  } else if (a === '--mode') {
    const val = requireVal(a, i).trim().toLowerCase();
    if (!VALID_MODES.has(val)) {
      console.error(`Error: 非法 --mode "${val}"，允许 all / craft`);
      process.exit(1);
    }
    opts.mode = val;
    i++;
  } else if (a === '--query' || a === '-q') { opts.query = requireVal(a, i).trim(); i++; }
  else if (a === '--top') {
    const n = Number(requireVal(a, i));
    if (!Number.isInteger(n) || n < 1) { console.error('Error: --top 必须为正整数'); process.exit(1); }
    opts.top = n; i++;
  }
  else if (a === '--all') opts.all = true;
  else if (a === '--with-patterns') opts.withPatterns = true;
  else if (a === '--with-recipes') opts.withRecipes = true;
  else if (a === '--vanilla-only') { opts.vanillaOnly = true; opts.withRecipes = true; }
  else if (a === '--allow-risk') opts.allowRisk = true;
  else if (a === '--details') opts.details = true;
  else if (a === '--json') opts.json = true;
  else if (a === '--validate') { opts.validateId = requireVal(a, i).trim(); i++; }
  else if (a === '--project') { opts.project = requireVal(a, i).trim(); i++; }
  else if (a === '--add-break') { opts.addBreakId = requireVal(a, i).trim(); i++; }
  else if (a === '--note') { opts.note = requireVal(a, i).trim(); i++; }
  else if (a === '--deprecate') { opts.deprecateId = requireVal(a, i).trim(); i++; }
  else if (a === '--reason') { opts.reason = requireVal(a, i).trim(); i++; }
  else if (a === '--help' || a === '-h') {
    console.log('Usage: node tools/query-aesthetics.mjs [--stage step1-direction|step2-design|step3-code] [--kind ...] [--surface showcase|tool|both] [--mode all|craft] [--query "..."] [--with-patterns] [--with-recipes] [--vanilla-only] [--allow-risk] [--details] [--top N] [--json]');
    process.exit(0);
  } else {
    console.error(`Error: 未知参数 "${a}"`);
    process.exit(1);
  }
}

const writeActions = [opts.validateId, opts.addBreakId, opts.deprecateId].filter(Boolean);
if (writeActions.length > 1) {
  console.error('Error: 不能同时组合多个回写操作（--validate / --add-break / --deprecate）');
  process.exit(1);
}

const heuristicsPath = path.join(opts.root, 'aesthetics', 'heuristics.json');
const patternsPath = path.join(opts.root, 'patterns', 'index.json');
const recipesPath = path.join(opts.root, 'research', 'recipes-index.json');

if (!fs.existsSync(heuristicsPath)) {
  console.error(`Error: 未找到知识库文件 ${heuristicsPath}`);
  process.exit(1);
}

let data;
let evidenceRows;
try {
  data = JSON.parse(fs.readFileSync(heuristicsPath, 'utf8'));
  if (!Array.isArray(data.heuristics)) throw new Error('缺少 heuristics 数组');
  evidenceRows = readLedger(opts.root);
} catch (e) {
  console.error(`Error: 读取经验库或验证账本失败: ${e.message}`);
  process.exit(1);
}

function todayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function saveHeuristicsAtomic() {
  data.updated = todayISO();
  const tmpPath = `${heuristicsPath}.${process.pid}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2) + '\n', 'utf8');
  fs.renameSync(tmpPath, heuristicsPath);
}

// =========================================================
// 闭环回写模式（原子写入 + 严格幂等 + 禁止验证已淘汰项）
// =========================================================
if (writeActions.length === 1) {
  const targetId = writeActions[0];
  const item = data.heuristics.find((h) => h.id === targetId);
  if (!item) {
    console.error(`Error: 未找到经验条目 id="${targetId}"`);
    process.exit(1);
  }

  let actionResult = {};
  if (opts.validateId) {
    if (!opts.project) { console.error('Error: --validate 必须提供 --project <项目名>'); process.exit(1); }
    if (item.status === 'deprecated') { console.error(`Error: 禁止验证已淘汰条目 id="${item.id}"`); process.exit(1); }
    const current = heuristicEvidence(item, evidenceRows);
    const recordId = `manual:${item.id}@${opts.project}`;
    const existed = current.validated_in.includes(opts.project);
    if (!existed) {
      const evidence = {
        id: recordId,
        source: 'manual',
        date: todayISO(),
        project: opts.project,
        validated_heuristics: [item.id],
        validation_evidence: opts.note || '通过 query --validate 显式确认项目验证'
      };
      appendLedger(opts.root, evidence);
      evidenceRows.push(evidence);
    }
    const next = heuristicEvidence(item, evidenceRows);
    actionResult = {
      action: 'validate',
      id: item.id,
      project: opts.project,
      recordId,
      idempotentSkip: existed,
      validatedCount: next.validated_in.length,
      confidence: next.confidence,
      readyForLessonsPromotion: current.confidence === 'draft' && next.confidence === 'verified'
    };
  } else if (opts.addBreakId) {
    if (!opts.note) { console.error('Error: --add-break 必须提供 --note "<边界说明>"'); process.exit(1); }
    const currentBreak = item.break_when || '';
    const already = currentBreak.includes(opts.note);
    if (!already) {
      item.break_when = currentBreak ? `${currentBreak.replace(/[；;。\s]+$/, '')}；${opts.note}` : opts.note;
      item.updated = todayISO();
      saveHeuristicsAtomic();
    }
    actionResult = { action: 'add-break', id: item.id, idempotentSkip: already, break_when: item.break_when };
  } else if (opts.deprecateId) {
    if (!opts.reason) { console.error('Error: --deprecate 必须提供 --reason "<淘汰原因>"'); process.exit(1); }
    const already = item.status === 'deprecated' && item.deprecated_reason === opts.reason;
    if (!already) {
      item.status = 'deprecated';
      item.deprecated_reason = opts.reason;
      item.updated = todayISO();
      saveHeuristicsAtomic();
    }
    actionResult = { action: 'deprecate', id: item.id, idempotentSkip: already, status: item.status, reason: opts.reason };
  }

  if (opts.json) console.log(JSON.stringify(actionResult, null, 2));
  else console.log(`Updated [${actionResult.action}] ${actionResult.id}:`, JSON.stringify(actionResult));
  process.exit(0);
}

// =========================================================
// Surface 推断与过滤
// =========================================================
function matchesSurface(entrySurface, targetSurface) {
  if (!targetSurface || targetSurface === 'both') return true;
  if (!entrySurface || entrySurface === 'both') return true;
  return entrySurface === targetSurface;
}

function inferHeuristicSurface(item) {
  if (item.surface && VALID_SURFACES.has(item.surface)) return item.surface;
  const ctx = (item.context || []).join(',').toLowerCase();
  if (/command-palette|search-dropdown|high-density-list/.test(ctx)) return 'tool';
  const brk = item.break_when || '';
  if (/(高密度(工具|操作台|业务后台|B\s*端)|常规生产力界面|高信息吞吐)/.test(brk)) return 'showcase';
  if (/showcase|creative-hero|hardware-launch|long-form-article/.test(ctx)) return 'showcase';
  return 'both';
}

function inferRecipeSurface(r) {
  if (r.surface && VALID_SURFACES.has(r.surface)) return r.surface;
  const cat = r.category || '';
  if (/AI 界面|反馈与加载|数字与数据|按钮与材质/.test(cat)) return 'both';
  if (/悬停与光标|背景与氛围|滚动叙事|展示与轮播|连线与图形|开场/.test(cat)) return 'showcase';
  return 'both';
}

// =========================================================
// 检索与加权排序引擎 v3.1
// =========================================================
const EN_STOPWORDS = new Set([
  'a', 'an', 'the', 'in', 'on', 'at', 'to', 'of', 'for', 'by', 'with', 'from',
  'as', 'is', 'are', 'be', 'or', 'and', 'not', 'no', 'how', 'what', 'when',
  'use', 'using', 'make', 'do', 'does', 'can', 'ui', 'ux', 'web', 'page', 'site'
]);

const SYNONYM_GROUPS = [
  ['撕纸', '手撕', '纸边', '锯齿', '毛边', '拼贴', '纸纹', '揭幕', 'torn', 'paper', 'rim', 'collage', 'reveal'],
  ['拖拽', '拖动', '抛掷', '甩手', '贴画', '贴片', '贴纸', '穿透', '反弹', '倾角', 'drag', 'draggable', 'throw', 'sticker', 'physics'],
  ['配色', '色板', '色彩', '颜色', '墨色', '主按钮', '强调色', '潘通', 'color', 'palette', 'ink', 'cta', 'neutral', 'pantone'],
  ['排版', '字体', '字阶', '字号', '字距', '行高', 'typography', 'font', 'scale', 'tracking'],
  ['海报', '双联画', '分栏', '高反差', '药丸', '规格标签', '四角元数据', 'poster', 'diptych', 'pill', 'spec', 'split'],
  ['定价', '套餐', '推荐', '卡片', '边框', 'pricing', 'plan', 'card', 'highlight', 'border'],
  ['光标', '鼠标', '拖尾', '笔触', '回缩', '粒子', 'cursor', 'trail', 'retract', 'pointer'],
  ['定格', '蜡笔', '手绘', '低帧率', '双循环', 'stop-motion', 'crayon', 'fps', 'boil', 'canvas'],
  ['目录', '索引', '无边框', '无阴影', '明度阶梯', 'directory', 'catalog', 'borderless', 'surface'],
  ['深色', '暗色', '长文', '编辑部', '单墨色', 'dark', 'editorial', 'article', 'long-form'],
  ['命令面板', '搜索框', '高密度', '选中态', '键盘', 'command-palette', 'cmdk', 'command', 'selection', 'keyboard'],
  ['同心圆角', '圆角', '表单', 'radius', 'concentric'],
  ['网格动画', '滑块', '可逆编排', '防漂移', 'grid', 'tiles', 'reversible', 'choreography'],
  ['模糊背景', '去色带', '抖动', 'blur', 'dither', 'banding', 'backdrop'],
  ['折叠', '手风琴', 'accordion'],
  ['开关', 'switch', 'toggle'],
  // v3.1 新增 B 端/工具组件与动效检索同义词
  ['数据表', '表格', '粘性表头', '批量选中', '排序', 'tabular-nums', 'data-table', 'table', 'sort', 'sticky', 'bulk'],
  ['筛选', '过滤器', '命令条', '条件栏', '标签移除', 'filter', 'command-bar', 'chip', 'facet'],
  ['校验', '验证', '报错', '错误态', '输入框', 'validation', 'inline-error', 'form', 'input', 'invalid'],
  ['抽屉', '详情面板', '侧边栏', '弹窗', 'drawer', 'sheet', 'dialog', 'modal', 'slide-over'],
  ['空状态', '空态', '骨架屏', '加载态', '重试', '异步', 'empty', 'skeleton', 'loading', 'error-recovery', 'async', 'toast'],
  ['原生', '零依赖', 'waapi', 'vanilla', 'html-native', 'css'],
  ['轻量化', '轻量', '体积', '反差', '空间', '翻译', 'lightweight', 'spatial', 'scale', 'translate']
];

const CN_STOPWORDS = /(怎么|如何|做一个|做个|效果|样式|设计|页面|网站|风格|才能|不显得|廉价|可以|以及|需要|想要|一个|的|了)/g;

function escapeRe(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function isAsciiToken(t) {
  return /^[a-z0-9-]+$/i.test(t);
}

function fieldContains(fieldText, token) {
  if (!token) return false;
  if (isAsciiToken(token)) {
    const re = new RegExp(`(?:^|[^a-z0-9-])${escapeRe(token)}(?:$|[^a-z0-9-])`, 'i');
    return re.test(fieldText);
  }
  return fieldText.includes(token);
}

function extractTokens(rawQuery) {
  const lower = rawQuery.toLowerCase().trim();
  if (!lower) return { core: [], expanded: [] };

  const coreSet = new Set();
  const enWords = lower.match(/[a-z0-9][a-z0-9-]{1,}/g) || [];
  for (const w of enWords) {
    if (!EN_STOPWORDS.has(w)) coreSet.add(w);
  }

  const cnChunks = lower.replace(CN_STOPWORDS, ' ').match(/[\u4e00-\u9fff]+/g) || [];
  for (const chunk of cnChunks) {
    if (chunk.length >= 2 && chunk.length <= 4) coreSet.add(chunk);
    if (chunk.length > 2) {
      for (let i = 0; i <= chunk.length - 2; i++) {
        coreSet.add(chunk.slice(i, i + 2));
      }
    }
  }

  const expandedSet = new Set();
  for (const group of SYNONYM_GROUPS) {
    const matched = group.some((term) => coreSet.has(term) || (!isAsciiToken(term) && lower.includes(term)) || (isAsciiToken(term) && fieldContains(lower, term)));
    if (matched) {
      for (const term of group) {
        if (!coreSet.has(term)) expandedSet.add(term);
      }
    }
  }

  return { core: Array.from(coreSet), expanded: Array.from(expandedSet) };
}

function scoreHeuristic(item, tokens, rawQuery) {
  const fields = {
    high: [item.id, ...(item.context || []), ...(item.keywords || [])].join(' ').toLowerCase(),
    when: (item.when || '').toLowerCase(),
    body: `${item.do || ''} ${item.instead_of || ''} ${item.principle || ''} ${(item.variations || []).join(' ')}`.toLowerCase(),
    brk: (item.break_when || '').toLowerCase()
  };

  let coreScore = 0;
  let expandedScore = 0;
  let coreHits = 0;

  if (rawQuery) {
    if (tokens.core.length === 0) return { score: 0, textScore: 0, coreHits: 0 };
    const qLower = rawQuery.toLowerCase();
    if (fieldContains(fields.high, qLower) || fieldContains(fields.when, qLower)) {
      coreScore += 4.5;
    }

    for (const t of tokens.core) {
      if (fieldContains(fields.high, t)) { coreScore += 3.5; coreHits += 1; }
      else if (fieldContains(fields.when, t)) { coreScore += 2.5; coreHits += 1; }
      else if (fieldContains(fields.body, t)) { coreScore += 1.5; coreHits += 1; }
      else if (fieldContains(fields.brk, t)) { coreScore += 0.6; coreHits += 1; }
    }

    for (const t of tokens.expanded) {
      if (fieldContains(fields.high, t)) expandedScore += 1.0;
      else if (fieldContains(fields.when, t)) expandedScore += 0.6;
    }

    if (tokens.core.length > 0 && coreHits === 0) return { score: 0, textScore: 0, coreHits: 0 };
    const cappedExpanded = Math.min(expandedScore, 2.4, coreScore * 0.6 + 0.6);
    let textScore = coreScore + cappedExpanded;

    const minGate = (tokens.core.length === 1 && coreHits === 1) ? 1.4 : 2.0;
    if (textScore < minGate) return { score: 0, textScore: 0, coreHits };

    if (tokens.core.length > 0) {
      textScore *= 0.72 + 0.28 * (coreHits / tokens.core.length);
    }

    let qualityBonus = Math.min(new Set(item.validated_in || []).size, 3) * 0.2;
    if (item.confidence === 'verified' || item.confidence === 'promoted') qualityBonus += 0.25;
    if (item.primitive && opts.stage === 'step3-code') qualityBonus += 0.35;

    return {
      score: Number((textScore + qualityBonus).toFixed(2)),
      textScore: Number(textScore.toFixed(2)),
      coreHits
    };
  }

  let base = 1.0 + Math.min(new Set(item.validated_in || []).size, 5) * 0.4;
  if (item.confidence === 'verified' || item.confidence === 'promoted') base += 0.5;
  if (item.primitive && opts.stage === 'step3-code') base += 0.6;
  return { score: Number(base.toFixed(2)), textScore: 1.0, coreHits: 0 };
}

const tokens = extractTokens(opts.query);

const matchedHeuristicsRaw = data.heuristics
  .map((item) => heuristicEvidence(item, evidenceRows))
  .filter((item) => {
    if (!opts.all && item.status !== 'active') return false;
    if (opts.stage && (item.stage || '').toLowerCase() !== opts.stage) return false;
    if (opts.kind && (item.kind || '').toLowerCase() !== opts.kind) return false;
    if (opts.surface && !matchesSurface(inferHeuristicSurface(item), opts.surface)) return false;
    return true;
  })
  .map((item) => {
    const base = scoreHeuristic(item, tokens, opts.query);
    let score = base.score;
    if (score > 0 && opts.mode === 'craft') {
      if (item.principle || (Array.isArray(item.variations) && item.variations.length > 0)) score += 0.35;
      if (item.kind !== 'layout-rhythm') score += 0.2;
      if (item.archetype_skeleton) score -= 0.25;
      score = Number(Math.max(0.1, score).toFixed(2));
    }
    return { item, surface: inferHeuristicSurface(item), ...base, score };
  })
  .filter((r) => r.score > 0)
  .sort((a, b) => {
    if (a.item.status !== b.item.status) return a.item.status === 'active' ? -1 : 1;
    return b.score - a.score;
  });

const matchedHeuristics = [];
const sourceCounts = new Map();
for (const entry of matchedHeuristicsRaw) {
  if (opts.mode === 'craft') {
    const src = entry.item.source || 'unknown';
    const c = sourceCounts.get(src) || 0;
    if (c >= 2) continue;
    sourceCounts.set(src, c + 1);
  }
  matchedHeuristics.push(entry);
  if (matchedHeuristics.length >= opts.top) break;
}

const matchedIds = new Set(matchedHeuristics.map((r) => r.item.id));
const conflicts = [];
for (const { item } of matchedHeuristics) {
  for (const cid of item.conflicts_with || []) {
    if (matchedIds.has(cid) && item.id < cid) {
      conflicts.push([item.id, cid]);
    }
  }
}

let matchedPatterns = [];
if (opts.withPatterns && fs.existsSync(patternsPath)) {
  try {
    const patterns = readPatterns(opts.root).map((item) => patternEvidence(item, evidenceRows));
    matchedPatterns = patterns
      .filter((p) => matchesSurface(p.surface, opts.surface))
      .filter((p) => !opts.stage || p.stage === opts.stage)
      .filter((p) => p.status !== 'reference' || opts.all || (opts.mode !== 'craft' && opts.query))
      .map((p) => {
        const fakeItem = {
          id: p.id,
          context: [...(p.tags || []), p.surface || ''],
          keywords: [p.category || ''],
          when: p.when_to_use || '',
          do: p.key_tokens || '',
          instead_of: '',
          break_when: p.avoid_when || '',
          validated_in: p.validated_in,
          confidence: p.validated_in.length >= 2 ? 'verified' : 'draft'
        };
        let score = scoreHeuristic(fakeItem, tokens, opts.query).score;
        if (score > 0 && opts.surface && p.surface === opts.surface) {
          score = Number((score + 0.15).toFixed(2));
        }
        return { pattern: p, score };
      })
      .filter((r) => r.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, opts.top);
  } catch (e) {
    console.error(`Warning: 解析 patterns/index.json 失败，已跳过跨库联合: ${e.message}`);
  }
}

let matchedRecipes = [];
if (opts.withRecipes && fs.existsSync(recipesPath) && (!opts.stage || opts.stage === 'step3-code')) {
  try {
    const recipes = JSON.parse(fs.readFileSync(recipesPath, 'utf8'));
    matchedRecipes = recipes
      .filter((r) => {
        if (!opts.allowRisk && r.default_visible === false) return false;
        const isVanilla = r.stack === 'html-native' || r.vanilla_ready === true;
        if (opts.vanillaOnly && !isVanilla) return false;
        if (opts.surface && !matchesSurface(inferRecipeSurface(r), opts.surface)) return false;
        return true;
      })
      .map((r) => {
        const isVanilla = r.stack === 'html-native' || r.vanilla_ready === true;
        const fakeItem = {
          id: `recipe-${r.id}`,
          context: [r.category || '', r.stack || '', isVanilla ? 'vanilla' : ''],
          keywords: [r.name || '', ...(isVanilla ? ['原生', 'css', 'waapi', '零依赖'] : [])],
          when: `${r.name || ''} ${r.category || ''}`,
          do: r.vanilla_strategy || r.file || '',
          instead_of: '',
          break_when: r.contract_risk ? '契约高危：仅品牌点名可用' : '',
          validated_in: isVanilla ? ['vanilla'] : [],
          confidence: r.vanilla_ready ? 'verified' : 'draft'
        };
        let score = scoreHeuristic(fakeItem, tokens, opts.query).score;
        if (!opts.query && isVanilla) score = Number((score + 0.5).toFixed(2));
        return { recipe: r, isVanilla, surface: inferRecipeSurface(r), score };
      })
      .filter((r) => r.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, opts.top);
  } catch (e) {
    console.error(`Warning: 解析 research/recipes-index.json 失败，已跳过配方检索: ${e.message}`);
  }
}

const showDetails = opts.mode !== 'craft' || opts.details;

function serializeHeuristicForOutput(result) {
  const { score, surface, item } = result;
  if (opts.mode !== 'craft') return { score, inferred_surface: surface, ...item };
  const { archetype_skeleton, pantone_formula, visual_slices, do: implementation, ...craft } = item;
  return { score, inferred_surface: surface, ...craft, ...(showDetails && { do: implementation }) };
}

function serializePatternForOutput({ pattern, score }) {
  const { key_tokens, browser_checks, ...entry } = pattern;
  const result = { score, ...entry };
  if (showDetails && key_tokens) result.key_tokens = key_tokens;
  if (browser_checks?.length) {
    result.example = {
      source: pattern.file,
      section: 6,
      command: `npm run --silent pattern:example -- ${pattern.id}`,
      browser_verification: { command: 'npm run check:browser', checks: browser_checks }
    };
  }
  return result;
}

function serializeRecipeForOutput({ recipe, score, surface, isVanilla }) {
  const { vanilla_strategy, ...entry } = recipe;
  return {
    score, inferred_surface: surface, vanilla_available: isVanilla, stage: 'step3-code', ...entry,
    ...(showDetails && vanilla_strategy && { vanilla_strategy })
  };
}

if (opts.json) {
  const payload = {
    query: opts.query,
    mode: opts.mode,
    stage: opts.stage || null,
    kind: opts.kind || null,
    surface: opts.surface || null,
    tokens,
    conflicts,
    heuristics: matchedHeuristics.map(serializeHeuristicForOutput),
    patterns: matchedPatterns.map(serializePatternForOutput)
  };
  if (opts.withRecipes) {
    payload.recipes = matchedRecipes.map(serializeRecipeForOutput);
  }
  console.log(JSON.stringify(payload, null, 2));
  process.exit(0);
}

if (matchedHeuristics.length === 0 && matchedPatterns.length === 0 && matchedRecipes.length === 0) {
  console.log(`未命中匹配经验（stage=${opts.stage || '*'}, kind=${opts.kind || '*'}, surface=${opts.surface || '*'}, query=${opts.query || '*'}）。`);
  process.exit(0);
}

console.log(`命中 ${matchedHeuristics.length} 条可复用经验（stage=${opts.stage || '*'}, kind=${opts.kind || '*'}, surface=${opts.surface || '*'}, query=${opts.query || '*'}）：\n`);
if (conflicts.length > 0) {
  console.log('⚠️ 检测到互斥构图/主题冲突（同一页面请只选其一）：');
  for (const [a, b] of conflicts) console.log(`  - ${a} <-> ${b}`);
  console.log('');
}
for (const { item, surface, score } of matchedHeuristics) {
  const badge = item.status === 'deprecated' ? ' [DEPRECATED]' : '';
  const uniqueVal = new Set(item.validated_in || []).size;
  console.log(`[${item.stage} | ${item.kind} | surface=${surface} | score=${score}] ${item.id}${badge}`);
  console.log(`  资产协同: ${item.asset_vs_code} | 置信度: ${item.confidence} | 已验证: ${uniqueVal} 次`);
  console.log(`  适用场景(When): ${item.when}`);
  if (item.principle) console.log(`  底层原理(Principle): ${item.principle}`);
  if (Array.isArray(item.variations) && item.variations.length > 0) {
    console.log(`  跨题材变体(Variations): ${item.variations.join(' | ')}`);
  }
  console.log(`  反默认(Instead): ${item.instead_of}`);
  if (showDetails) console.log(`  做法(Do): ${item.do}`);
  if (opts.mode !== 'craft') {
    if (item.archetype_skeleton) console.log(`  多屏叙事骨架(Skeleton): ${item.archetype_skeleton}`);
    if (item.pantone_formula) console.log(`  潘通配比公式(Pantone): ${item.pantone_formula}`);
    if (Array.isArray(item.visual_slices) && item.visual_slices.length > 0) {
      console.log(`  👁️ 必看原站构图切片(开工前必须 read_file 审图建立空间感，严禁抄文案与皮肤): ${item.visual_slices.join(' , ')}`);
    }
  }
  console.log(`  失效边界(Break): ${item.break_when}`);
  if (item.primitive) console.log(`  可执行原语: ${item.primitive}`);
  console.log(`  来源笔记: ${item.source}\n`);
}

if (matchedPatterns.length > 0) {
  console.log(`--- 联合命中 ${matchedPatterns.length} 条 patterns/ 模式与参考 ---\n`);
  for (const { pattern, score } of matchedPatterns) {
    console.log(`[pattern | surface=${pattern.surface || 'both'} | score=${score}] ${pattern.id} (${pattern.category})`);
    console.log(`  适用: ${pattern.when_to_use}`);
    console.log(`  失效边界: ${pattern.avoid_when}`);
    if (showDetails && pattern.key_tokens) console.log(`  关键 Tokens: ${pattern.key_tokens}`);
    const { example } = serializePatternForOutput({ pattern, score });
    if (example) console.log(`  示例: ${example.command} | 浏览器检查: ${example.browser_verification.checks.join('；')}`);
    console.log(`  项目验证: ${pattern.validated_in.length} 个`);
    console.log(`  文件: ${pattern.file}\n`);
  }
}

if (matchedRecipes.length > 0) {
  console.log(`--- 联合命中 ${matchedRecipes.length} 张 research/ 动效做法卡 ---\n`);
  for (const { recipe, isVanilla, surface, score } of matchedRecipes) {
    const vanillaTag = recipe.stack === 'html-native'
      ? '[HTML原生]'
      : recipe.vanilla_ready
        ? '[CSS/WAAPI双轨就绪]'
        : '[React/Motion需转译]';
    console.log(`[recipe #${recipe.id} | ${vanillaTag} | surface=${surface} | score=${score}] ${recipe.name} (${recipe.category})`);
    if (showDetails && recipe.vanilla_strategy) console.log(`  原生路线: ${recipe.vanilla_strategy}`);
    console.log(`  位置: ${recipe.file}:${recipe.line_range[0]}-${recipe.line_range[1]}\n`);
  }
}
