#!/usr/bin/env node
/**
 * LIM DESIGN 审美学习区自动化治理门禁 v2.0（aesthetics-lint.mjs）
 * 校验范围：
 *   L01 heuristics.json Schema、ID 唯一性、枚举、非空去重 keywords/validated_in、conflicts_with 双向对称
 *   L02 source / primitive 零死链、禁反斜杠/越界路径、必须为真实文件（非目录）
 *   L03 aesthetics/primitives/ 与 aesthetics/notes/ 零孤儿文件、无未清理子目录
 *   L04 单文件原语离线合规（禁相对 assets/ 外链、禁外部 CDN script、须含 prefers-reduced-motion）
 *   L05 index.json Schema、重复 URL、category/stage 校验、high caution 禁标 step1/step2
 *   L06 index.json 与 showcase-catalog.md URL 双向一致
 *   L07 置信度约束（verified/promoted 必须 >=2 个不同项目验证）
 *   L08 auto-learn/queue.json 合法性（含 sampled 状态、禁目录根 URL、去重 URL）
 *   L09 aesthetics/notes/*.md 模板结构完整性（资产层 vs 代码层表、潘通色卡表、契约过滤）
 *   L10 2026-11-29+ 新增笔记硬校验：必须含视觉原图取证、反常识淘汰自检与视觉 A/B 盲比 PASS 结论
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const defaultRoot = path.resolve(__dirname, '..');

const args = process.argv.slice(2);
let root = defaultRoot;
let asJson = false;
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--root' && args[i + 1]) root = path.resolve(args[++i]);
  else if (args[i] === '--json') asJson = true;
}

const VALID_STAGES = new Set(['step1-direction', 'step2-design', 'step3-code']);
const VALID_KINDS = new Set(['layout-rhythm', 'color-type', 'interaction-physics', 'material-shader']);
const VALID_ASSET_MODES = new Set(['design-relation', 'code-only', 'asset-plus-code']);
const VALID_CONFIDENCE = new Set(['draft', 'verified', 'promoted']);
const VALID_STATUS = new Set(['active', 'deprecated']);
const VALID_CAUTION = new Set(['low', 'medium', 'high']);
const INDEX_PATH_PATTERNS = /^\/(?:index\.html?|tag|tags|category|categories|archive|archives|feed|rss|page\/\d+)\/?$/i;

const errors = [];
const warnings = [];
const stats = { heuristics: 0, activeHeuristics: 0, primitives: 0, notes: 0, catalogItems: 0, autoLearnQueue: 0 };

function addErr(rule, target, detail) { errors.push({ rule, target, detail }); }
function addWarn(rule, target, detail) { warnings.push({ rule, target, detail }); }

function normalizeUrl(raw) {
  try {
    const u = new URL(raw.trim());
    u.protocol = 'https:';
    u.hostname = u.hostname.toLowerCase().replace(/^www\./, '');
    u.hash = '';
    for (const k of Array.from(u.searchParams.keys())) {
      if (/^(utm_|ref|source|fbclid|gclid)/i.test(k)) u.searchParams.delete(k);
    }
    const cleanPath = u.pathname.replace(/\/+$/, '') || '/';
    return `${u.protocol}//${u.hostname}${cleanPath}${u.search}`;
  } catch {
    return raw.trim().replace(/\/+$/, '').toLowerCase();
  }
}

function isRootOrDirectoryUrl(raw) {
  try {
    const u = new URL(raw);
    return u.pathname === '/' || INDEX_PATH_PATTERNS.test(u.pathname);
  } catch {
    return true;
  }
}

function validateSafeFilePath(relPath, rule, id, label) {
  if (!relPath || typeof relPath !== 'string') {
    addErr(rule, id, `${label} 路径缺失`);
    return null;
  }
  if (/\\/.test(relPath) || path.isAbsolute(relPath) || relPath.startsWith('./') || relPath.split('/').includes('..')) {
    addErr(rule, id, `${label} 路径格式非法（禁反斜杠/绝对路径/./或..）: ${relPath}`);
    return null;
  }
  const full = path.resolve(root, relPath);
  const relCheck = path.relative(root, full);
  if (relCheck.startsWith('..') || path.isAbsolute(relCheck)) {
    addErr(rule, id, `${label} 路径越出仓库根目录: ${relPath}`);
    return null;
  }
  if (!fs.existsSync(full)) {
    addErr(rule, id, `${label} 死链: ${relPath}`);
    return null;
  }
  if (!fs.statSync(full).isFile()) {
    addErr(rule, id, `${label} 指向目录而非文件: ${relPath}`);
    return null;
  }
  return relPath;
}

const aestheticsDir = path.join(root, 'aesthetics');
const heuristicsPath = path.join(aestheticsDir, 'heuristics.json');
const indexPath = path.join(aestheticsDir, 'index.json');
const catalogPath = path.join(aestheticsDir, 'showcase-catalog.md');
const primitivesDir = path.join(aestheticsDir, 'primitives');
const notesDir = path.join(aestheticsDir, 'notes');

// --- L01 & L02 & L07: heuristics.json ---
const referencedPrimitives = new Set();
const referencedSources = new Set();
let heuristicsData = null;
try {
  heuristicsData = JSON.parse(fs.readFileSync(heuristicsPath, 'utf8'));
} catch (e) {
  addErr('L01', 'aesthetics/heuristics.json', `JSON 解析失败: ${e.message}`);
}

if (heuristicsData && Array.isArray(heuristicsData.heuristics)) {
  const byId = new Map();
  stats.heuristics = heuristicsData.heuristics.length;

  for (const item of heuristicsData.heuristics) {
    const id = item.id || '<missing-id>';
    if (!item.id || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item.id)) {
      addErr('L01', id, 'id 缺失或不符合 kebab-case 规范');
    } else if (byId.has(item.id)) {
      addErr('L01', id, '发现重复 id');
    } else {
      byId.set(item.id, item);
    }

    if (!VALID_STAGES.has(item.stage)) addErr('L01', id, `非法 stage: ${item.stage}`);
    if (!VALID_KINDS.has(item.kind)) addErr('L01', id, `非法 kind: ${item.kind}`);
    if (!VALID_ASSET_MODES.has(item.asset_vs_code)) addErr('L01', id, `非法 asset_vs_code: ${item.asset_vs_code}`);
    if (!VALID_CONFIDENCE.has(item.confidence)) addErr('L01', id, `非法 confidence: ${item.confidence}`);
    if (!VALID_STATUS.has(item.status)) addErr('L01', id, `非法 status: ${item.status}`);
    if (item.status === 'active') stats.activeHeuristics += 1;

    for (const field of ['when', 'instead_of', 'do', 'break_when']) {
      if (typeof item[field] !== 'string' || item[field].trim().length < 8) {
        addErr('L01', id, `必填字段 ${field} 为空或过短（<8字）`);
      }
    }

    if (!Array.isArray(item.keywords) || item.keywords.length < 2) {
      addErr('L01', id, 'keywords 必须为至少包含 2 个检索词的数组');
    } else {
      const cleanKw = item.keywords.filter((k) => typeof k === 'string' && k.trim().length > 0).map((k) => k.trim());
      if (cleanKw.length !== item.keywords.length || new Set(cleanKw).size !== cleanKw.length) {
        addErr('L01', id, 'keywords 存在空串、非字符串或重复词');
      }
    }

    if (!Array.isArray(item.validated_in)) {
      addErr('L01', id, 'validated_in 必须为数组');
    } else {
      const cleanVal = item.validated_in.filter((v) => typeof v === 'string' && v.trim().length > 0).map((v) => v.trim());
      if (cleanVal.length !== item.validated_in.length || new Set(cleanVal).size !== cleanVal.length) {
        addErr('L01', id, 'validated_in 存在空串、非字符串或重复项目名');
      }
      if ((item.confidence === 'verified' || item.confidence === 'promoted') && new Set(cleanVal).size < 2) {
        addErr('L07', id, `confidence 为 ${item.confidence} 但去重验证项目数 < 2（当前 ${new Set(cleanVal).size}）`);
      }
    }

    const okSrc = validateSafeFilePath(item.source, 'L02', id, 'source');
    if (okSrc) referencedSources.add(okSrc);

    if (item.primitive !== undefined) {
      const okPrim = validateSafeFilePath(item.primitive, 'L02', id, 'primitive');
      if (okPrim) {
        if (!/^aesthetics\/primitives\/[^/]+\.html$/.test(okPrim)) {
          addErr('L02', id, `primitive 必须位于 aesthetics/primitives/<slug>.html: ${okPrim}`);
        } else {
          referencedPrimitives.add(okPrim);
        }
      }
    }

    if (item.visual_slices !== undefined) {
      if (!Array.isArray(item.visual_slices) || item.visual_slices.length === 0) {
        addErr('L02', id, 'visual_slices 若提供，必须为非空路径数组');
      } else {
        for (const sl of item.visual_slices) {
          const okSl = validateSafeFilePath(sl, 'L02', id, 'visual_slices');
          if (okSl) {
            if (!/^aesthetics\/archetypes\/[a-z0-9-]+\/[^/]+\.(?:webp|png|jpg)$/.test(okSl)) {
              addErr('L02', id, `visual_slices 必须位于 aesthetics/archetypes/<slug>/*.webp: ${okSl}`);
            } else {
              const sz = fs.statSync(path.resolve(root, okSl)).size;
              if (sz > 92160) addErr('L02', id, `visual_slices 切片体积超上限 90KB (${sz}B): ${okSl}`);
            }
          }
        }
      }
    }
  }

  // Pass 2: 校验 conflicts_with 合法性与双向对称
  for (const [id, item] of byId.entries()) {
    if (item.conflicts_with === undefined) continue;
    if (!Array.isArray(item.conflicts_with)) {
      addErr('L01', id, 'conflicts_with 必须为数组');
      continue;
    }
    for (const cid of item.conflicts_with) {
      if (typeof cid !== 'string' || !byId.has(cid)) {
        addErr('L01', id, `conflicts_with 引用不存在的 id: ${cid}`);
      } else if (cid === id) {
        addErr('L01', id, 'conflicts_with 禁止自引用');
      } else {
        const peer = byId.get(cid);
        if (!Array.isArray(peer.conflicts_with) || !peer.conflicts_with.includes(id)) {
          addErr('L01', id, `conflicts_with 不对称：${id} 声明与 ${cid} 冲突，但 ${cid} 未反向声明`);
        }
      }
    }
  }
} else if (heuristicsData) {
  addErr('L01', 'aesthetics/heuristics.json', '缺少 heuristics 数组');
}

// --- L03 & L04: primitives/ 孤儿文件与离线合规 ---
if (fs.existsSync(primitivesDir)) {
  for (const ent of fs.readdirSync(primitivesDir, { withFileTypes: true })) {
    const rel = `aesthetics/primitives/${ent.name}`;
    if (ent.isDirectory()) {
      addErr('L03', rel, 'primitives/ 下禁止遗留未内联子目录，须打包为单文件 .html');
      continue;
    }
    if (!ent.name.endsWith('.html')) {
      addWarn('L03', rel, 'primitives/ 下存在非 .html 文件');
      continue;
    }
    stats.primitives += 1;
    if (!referencedPrimitives.has(rel)) {
      addErr('L03', rel, '孤儿原语文件：未被 heuristics.json 任何条目引用');
    }

    const content = fs.readFileSync(path.join(primitivesDir, ent.name), 'utf8');
    if (/(?:\.\.?\/|["'(])assets\//i.test(content)) {
      addErr('L04', rel, '检测到未内联的相对 assets/ 路径，双击 file:// 将被 CORS 拦截');
    }
    if (/<script\s+[^>]*src=["']https?:\/\//i.test(content)) {
      addErr('L04', rel, '检测到外链 CDN <script>，单文件原语须零外部依赖离线可运行');
    }
    if (!/prefers-reduced-motion/.test(content)) {
      addErr('L04', rel, '缺少 prefers-reduced-motion 减弱动态降级处理');
    }
  }
}

// --- L03 & L09: notes/ 孤儿笔记与模板结构检查 ---
if (fs.existsSync(notesDir)) {
  for (const ent of fs.readdirSync(notesDir, { withFileTypes: true })) {
    const rel = `aesthetics/notes/${ent.name}`;
    if (ent.isDirectory()) {
      addErr('L03', rel, 'notes/ 下不应存在子目录');
      continue;
    }
    if (ent.name === 'STUDY-TEMPLATE.md' || !ent.name.endsWith('.md')) continue;
    stats.notes += 1;
    if (!referencedSources.has(rel)) {
      addErr('L03', rel, '孤儿拆解笔记：未被 heuristics.json 任何条目引用');
    }
    const md = fs.readFileSync(path.join(notesDir, ent.name), 'utf8');
    const hasAssetTable = /资产层\s*vs\s*代码层/i.test(md) && /\n\|---/.test(md);
    const hasPantoneTable = /PANTONE\s+[A-Za-z0-9-]+/i.test(md);
    const hasContractFilter = /契约过滤/.test(md);
    if (!hasAssetTable) addWarn('L09', rel, '缺少「资产层 vs 代码层」取证表（按 STUDY-TEMPLATE.md 补齐）');
    if (!hasPantoneTable) addWarn('L09', rel, '缺少核验后的潘通色号色卡组合记录（按 2026-11-28 kk 明令补齐）');
    if (!hasContractFilter) addErr('L09', rel, '缺少「契约过滤」小节');

    // L10: 2026-11-29 及之后新增拆解笔记，强制要求视觉原图取证、反常识淘汰自检与视觉 A/B 盲比 PASS
    const dateMatch = ent.name.match(/^(\d{4}-\d{2}-\d{2})-/);
    if (dateMatch && dateMatch[1] >= '2026-11-29') {
      const hasVisualEvidence = /视觉原图|截图路径/.test(md);
      const hasAntiCommonSense = /反常识|常识淘汰/.test(md);
      const hasAbSection = /A\/B\s*盲比/.test(md);
      const hasAbPass = /无上下文视觉盲比结论[^\n]*PASS/i.test(md);
      if (!hasVisualEvidence) addErr('L10', rel, '缺少原站视觉原图/截图取证（禁止只看 CSS 文本写拆解）');
      if (!hasAntiCommonSense) addErr('L10', rel, '缺少「反常识淘汰门」自检（禁止录入基础 CSS 废话）');
      if (!hasAbSection || !hasAbPass) addErr('L10', rel, '缺少「学前 vs 学后视觉 A/B 盲比考核」或结论未达到 PASS（拉不开档次禁止入库）');
      if (dateMatch[1] >= '2026-11-30' && /动效|交互原语|interaction-physics/i.test(md)) {
        const hasAnimatedProof = /\.(?:gif|webp)\b/i.test(md) && /动图|GIF|录屏/i.test(md);
        if (!hasAnimatedProof) {
          addErr('L10', rel, '涉及动效/交互的笔记必须附带真实浏览器录制的可播放动图证据（.gif / 动图 .webp，契约第 49 行）');
        }
      }
    }
  }
}

// --- L05 & L06: index.json 与 showcase-catalog.md 双向一致性 ---
let indexData = null;
try {
  indexData = JSON.parse(fs.readFileSync(indexPath, 'utf8'));
} catch (e) {
  addErr('L05', 'aesthetics/index.json', `JSON 解析失败: ${e.message}`);
}

const indexUrls = new Set();
if (indexData && Array.isArray(indexData.items)) {
  stats.catalogItems = indexData.items.length;
  const validCategories = new Set(indexData.categories || []);
  const seenIdx = new Set();
  for (const it of indexData.items) {
    const id = it.id || '<missing-id>';
    if (!it.id || seenIdx.has(it.id)) addErr('L05', id, 'index.json id 缺失或重复');
    else seenIdx.add(it.id);

    if (!it.url || !/^https?:\/\//.test(it.url)) addErr('L05', id, `非法 url: ${it.url}`);
    else if (indexUrls.has(it.url)) addErr('L05', id, `发现重复 url: ${it.url}`);
    else indexUrls.add(it.url);

    if (validCategories.size > 0 && !validCategories.has(it.category)) {
      addErr('L05', id, `非法 category: ${it.category}`);
    }
    if (!VALID_CAUTION.has(it.contract_caution)) {
      addErr('L05', id, `非法 contract_caution: ${it.contract_caution}`);
    }
    if (!Array.isArray(it.best_for_stage) || it.best_for_stage.some((s) => !VALID_STAGES.has(s))) {
      addErr('L05', id, `非法 best_for_stage: ${JSON.stringify(it.best_for_stage)}`);
    } else if (it.contract_caution === 'high') {
      if (it.best_for_stage.includes('step1-direction') || it.best_for_stage.includes('step2-design')) {
        addErr('L05', id, 'contract_caution=high 禁止标为 step1-direction 或 step2-design');
      }
      if (!it.caution_note || !it.caution_note.trim()) {
        addErr('L05', id, 'contract_caution=high 必须填写 caution_note');
      }
    }
  }
} else if (indexData) {
  addErr('L05', 'aesthetics/index.json', '缺少 items 数组');
}

if (fs.existsSync(catalogPath)) {
  const md = fs.readFileSync(catalogPath, 'utf8');
  const mdUrls = new Set(md.match(/https?:\/\/[^\s|)]+/g) || []);
  for (const url of indexUrls) {
    if (!mdUrls.has(url)) addErr('L06', url, '存在于 index.json 但缺失于 showcase-catalog.md');
  }
  for (const url of mdUrls) {
    if (!indexUrls.has(url)) addErr('L06', url, '存在于 showcase-catalog.md 但缺失于 index.json');
  }
} else {
  addErr('L06', 'aesthetics/showcase-catalog.md', '文件不存在');
}

// --- L08: auto-learn/queue.json 合法性、叶节点 URL 与去重校验 ---
const autoQueuePath = path.join(aestheticsDir, 'auto-learn', 'queue.json');
if (fs.existsSync(autoQueuePath)) {
  try {
    const qData = JSON.parse(fs.readFileSync(autoQueuePath, 'utf8'));
    if (!Array.isArray(qData.queue)) {
      addErr('L08', 'aesthetics/auto-learn/queue.json', '缺少 queue 数组');
    } else {
      const validDomainTypes = new Set(['web-design', 'poster-typography', 'interactive-motion']);
      const validQStatus = new Set(['pending', 'learned', 'sampled', 'skipped', 'failed']);
      const seenQIds = new Set();
      const seenQUrls = new Set();
      for (const q of qData.queue) {
        const qid = q.id || '<missing-id>';
        if (!q.id || seenQIds.has(q.id)) addErr('L08', qid, 'queue.json id 缺失或重复');
        else seenQIds.add(q.id);
        if (!q.url || !/^https?:\/\//.test(q.url)) {
          addErr('L08', qid, `queue.json 非法 url: ${q.url}`);
        } else {
          if (isRootOrDirectoryUrl(q.url)) {
            addErr('L08', qid, `queue[] 禁止收录根目录/索引站 URL，请移至 discovery_channels: ${q.url}`);
          }
          const nu = normalizeUrl(q.url);
          if (seenQUrls.has(nu)) addErr('L08', qid, `queue[] 存在重复 URL: ${q.url}`);
          else seenQUrls.add(nu);
        }
        if (!validDomainTypes.has(q.domain_type)) addErr('L08', qid, `queue.json 非法 domain_type: ${q.domain_type}`);
        if (!validQStatus.has(q.status)) addErr('L08', qid, `queue.json 非法 status: ${q.status}`);
      }
      stats.autoLearnQueue = qData.queue.length;
    }
  } catch (e) {
    addErr('L08', 'aesthetics/auto-learn/queue.json', `JSON 解析失败: ${e.message}`);
  }
}

const verdict = errors.length === 0 ? 'PASS' : 'FAIL';
if (asJson) {
  console.log(JSON.stringify({ verdict, stats, errors, warnings }, null, 2));
} else {
  console.log(`aesthetics-lint: ${verdict} | heuristics=${stats.heuristics} (active=${stats.activeHeuristics}) | primitives=${stats.primitives} | notes=${stats.notes} | catalog=${stats.catalogItems} | queue=${stats.autoLearnQueue}`);
  if (errors.length > 0) {
    console.log('\nErrors:');
    for (const e of errors) console.log(`  [${e.rule}] ${e.target}: ${e.detail}`);
  }
  if (warnings.length > 0) {
    console.log('\nWarnings:');
    for (const w of warnings) console.log(`  [${w.rule}] ${w.target}: ${w.detail}`);
  }
}

process.exit(verdict === 'PASS' ? 0 : 1);
