#!/usr/bin/env node
/**
 * LIM DESIGN 每日自动学习搜集与调度器 v2.0（auto-learn.mjs，零外部依赖）
 * 用法：
 *   node tools/auto-learn.mjs --discover [--limit 6]
 *   node tools/auto-learn.mjs --pick [--json]
 *   node tools/auto-learn.mjs --mark <id> --status <learned|sampled|skipped|failed|pending> [--note "..."]
 *   node tools/auto-learn.mjs --status [--json]
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const defaultRoot = path.resolve(__dirname, '..');

const VALID_STATUSES = new Set(['learned', 'sampled', 'skipped', 'failed', 'pending']);
const SPAM_PATTERNS = /\b(conference|smashingconf|webinar|workshop|podcast|newsletter|sponsor|hiring|tickets|roundup|giveaway)\b/i;
const INDEX_PATH_PATTERNS = /^\/(?:index\.html?|tag|tags|category|categories|archive|archives|feed|rss|page\/\d+)\/?$/i;

const args = process.argv.slice(2);
const opts = {
  root: defaultRoot,
  discover: false,
  pick: false,
  showStatus: false,
  markId: '',
  markStatus: '',
  note: '',
  limit: 6,
  json: false
};

for (let i = 0; i < args.length; i++) {
  const a = args[i];
  const next = args[i + 1];
  if (a === '--root') {
    if (!next || next.startsWith('-')) { console.error('Error: --root 需要目录参数'); process.exit(1); }
    opts.root = path.resolve(args[++i]);
  } else if (a === '--discover') {
    opts.discover = true;
  } else if (a === '--pick') {
    opts.pick = true;
  } else if (a === '--json') {
    opts.json = true;
  } else if (a === '--mark') {
    if (!next || next.startsWith('-')) { console.error('Error: --mark 需要条目 id'); process.exit(1); }
    opts.markId = args[++i].trim();
  } else if (a === '--note') {
    if (next === undefined || next.startsWith('--')) { console.error('Error: --note 需要说明文本'); process.exit(1); }
    opts.note = args[++i].trim();
  } else if (a === '--limit') {
    const parsed = Number(args[++i]);
    if (!Number.isInteger(parsed) || parsed < 1) { console.error('Error: --limit 必须为正整数'); process.exit(1); }
    opts.limit = parsed;
  } else if (a === '--status') {
    if (next && !next.startsWith('-')) {
      opts.markStatus = args[++i].trim().toLowerCase();
    } else {
      opts.showStatus = true;
    }
  } else {
    console.error(`Error: 未知参数 "${a}"`);
    process.exit(1);
  }
}

if (opts.markId && !opts.markStatus) {
  console.error('Error: --mark 必须搭配 --status <learned|sampled|skipped|failed|pending>');
  process.exit(1);
}
if (opts.markStatus && !opts.markId) {
  console.error('Error: --status <状态值> 必须搭配 --mark <id> 使用');
  process.exit(1);
}
const modeCount = [opts.discover, opts.pick, Boolean(opts.markId), opts.showStatus].filter(Boolean).length;
if (modeCount > 1) {
  console.error('Error: 不能同时组合多个动作模式（--discover / --pick / --mark / --status）');
  process.exit(1);
}

const queuePath = path.join(opts.root, 'aesthetics', 'auto-learn', 'queue.json');
const dailyLogPath = path.join(opts.root, 'aesthetics', 'auto-learn', 'daily-log.md');
const indexPath = path.join(opts.root, 'aesthetics', 'index.json');
const learningSourcesPath = path.join(opts.root, 'research', 'learning-sources.md');

let data;
try {
  data = JSON.parse(fs.readFileSync(queuePath, 'utf8'));
  data.feeds = Array.isArray(data.feeds) ? data.feeds : [];
  data.queue = Array.isArray(data.queue) ? data.queue : [];
  data.history = Array.isArray(data.history) ? data.history : [];
} catch (e) {
  console.error(`Error: 读取 queue.json 失败: ${e.message}`);
  process.exit(1);
}

function todayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function saveQueueAtomic() {
  data.updated = todayISO();
  const tmpPath = `${queuePath}.${process.pid}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2) + '\n', 'utf8');
  fs.renameSync(tmpPath, queuePath);
}

function normalizeUrl(raw) {
  try {
    const u = new URL(raw.trim());
    u.protocol = 'https:';
    u.hostname = u.hostname.toLowerCase().replace(/^www\./, '');
    u.hash = '';
    for (const key of Array.from(u.searchParams.keys())) {
      if (/^(utm_|ref|source|fbclid|gclid)/i.test(key)) u.searchParams.delete(key);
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

function slugify(str, fallbackUrl = '') {
  const ascii = str
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 42)
    .replace(/-+$/, '');
  if (ascii.length >= 3) return ascii;
  try {
    const seg = new URL(fallbackUrl).pathname.split('/').filter(Boolean).pop() || '';
    const urlSlug = seg.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 32).replace(/-+$/, '');
    if (urlSlug.length >= 3) return urlSlug;
  } catch {}
  return crypto.createHash('sha1').update(fallbackUrl || str).digest('hex').slice(0, 8);
}

function decodeHtmlEntities(s) {
  return s
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(parseInt(dec, 10)))
    .replace(/&nbsp;/gi, ' ')
    .replace(/&mdash;/gi, '—')
    .replace(/&ndash;/gi, '–')
    .replace(/&rsquo;|&lsquo;|&#39;|&apos;/gi, "'")
    .replace(/&rdquo;|&ldquo;|&quot;/gi, '"')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&amp;/gi, '&');
}

function cleanXmlText(raw) {
  const unwrapped = raw.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1');
  const stripped = unwrapped.replace(/<[^>]+>/g, ' ');
  return decodeHtmlEntities(stripped).replace(/\s+/g, ' ').trim();
}

function extractEntryLink(block) {
  const linkTags = block.match(/<link\b[^>]*\/?>/gi) || [];
  let fallbackHref = '';
  for (const tag of linkTags) {
    const hrefM = tag.match(/\bhref=["']([^"']+)["']/i);
    if (!hrefM) continue;
    const href = decodeHtmlEntities(hrefM[1]).trim();
    if (!/^https?:\/\//.test(href)) continue;
    const relM = tag.match(/\brel=["']([^"']+)["']/i);
    const rel = relM ? relM[1].toLowerCase() : 'alternate';
    const typeM = tag.match(/\btype=["']([^"']+)["']/i);
    const type = typeM ? typeM[1].toLowerCase() : 'text/html';
    if (rel === 'alternate' && type.includes('html')) return href;
    if (!fallbackHref && rel === 'alternate') fallbackHref = href;
  }
  if (fallbackHref) return fallbackHref;
  const textLink = block.match(/<link\b[^>]*>([\s\S]*?)<\/link>/i);
  if (textLink) {
    const url = cleanXmlText(textLink[1]);
    if (/^https?:\/\//.test(url)) return url;
  }
  return '';
}

function parseFeedItems(xml, maxParse = 20) {
  const results = [];
  const blocks = xml.match(/<(item|entry)\b[\s\S]*?<\/\1>/gi) || [];
  for (const b of blocks) {
    const titleM = b.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
    const link = extractEntryLink(b);
    if (titleM && link) {
      results.push({ title: cleanXmlText(titleM[1]), url: link });
      if (results.length >= maxParse) break;
    }
  }
  return results;
}

function loadCrossFileUrls() {
  const set = new Set();
  for (const q of data.queue) set.add(normalizeUrl(q.url));
  for (const h of data.history) if (h.url) set.add(normalizeUrl(h.url));
  if (fs.existsSync(indexPath)) {
    try {
      const idx = JSON.parse(fs.readFileSync(indexPath, 'utf8'));
      for (const it of idx.items || []) if (it.url) set.add(normalizeUrl(it.url));
    } catch {}
  }
  if (fs.existsSync(learningSourcesPath)) {
    try {
      const md = fs.readFileSync(learningSourcesPath, 'utf8');
      for (const m of md.match(/https?:\/\/[^\s|)]+/g) || []) set.add(normalizeUrl(m));
    } catch {}
  }
  return set;
}

// =========================================================
// 1. --discover: 均衡抓取 + 广告/目录过滤 + 跨库去重
// =========================================================
if (opts.discover) {
  const existingUrls = loadCrossFileUrls();
  const existingIds = new Set(data.queue.map((q) => q.id));
  const enabledFeeds = data.feeds.filter((f) => f.enabled);
  const perFeedQuota = Math.max(1, Math.ceil(opts.limit / Math.max(1, enabledFeeds.length)));
  const added = [];
  const feedReport = [];

  for (const feed of enabledFeeds) {
    if (added.length >= opts.limit) break;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 9000);
    try {
      const res = await fetch(feed.url, {
        signal: ctrl.signal,
        headers: { 'User-Agent': 'LIM-DESIGN-AutoLearn/2.0' }
      });
      if (!res.ok) {
        feedReport.push({ feed: feed.id, ok: false, detail: `HTTP ${res.status}` });
        continue;
      }
      const xml = await res.text();
      const items = parseFeedItems(xml, 20);
      let countForFeed = 0;
      let filteredOut = 0;
      for (const it of items) {
        if (added.length >= opts.limit || countForFeed >= perFeedQuota) break;
        const normUrl = normalizeUrl(it.url);
        if (existingUrls.has(normUrl)) continue;
        if (isRootOrDirectoryUrl(it.url) || SPAM_PATTERNS.test(`${it.title} ${it.url}`)) {
          filteredOut += 1;
          continue;
        }
        const baseSlug = slugify(it.title, it.url);
        let id = `${feed.id}-${baseSlug}`;
        let suffix = 2;
        while (existingIds.has(id)) id = `${feed.id}-${baseSlug}-${suffix++}`;

        const entry = {
          id,
          title: it.title,
          url: it.url,
          domain_type: feed.domain_type,
          source_channel: feed.id,
          discovered_at: todayISO(),
          status: 'pending',
          note: ''
        };
        data.queue.push(entry);
        existingUrls.add(normUrl);
        existingIds.add(id);
        added.push(entry);
        countForFeed += 1;
      }
      feedReport.push({ feed: feed.id, ok: true, parsed: items.length, added: countForFeed, filtered: filteredOut });
    } catch (e) {
      feedReport.push({ feed: feed.id, ok: false, detail: e.name === 'AbortError' ? 'timeout' : e.message });
    } finally {
      clearTimeout(timer);
    }
  }

  if (added.length > 0) saveQueueAtomic();
  const allFailed = enabledFeeds.length > 0 && feedReport.length > 0 && feedReport.every((r) => !r.ok);
  const out = { date: todayISO(), addedCount: added.length, added, feedReport };
  if (opts.json) console.log(JSON.stringify(out, null, 2));
  else {
    console.log(`auto-learn discover (${todayISO()}): 新增 ${added.length} 条待学习案例`);
    for (const r of feedReport) {
      console.log(`  - ${r.feed}: ${r.ok ? `OK (parsed=${r.parsed}, added=${r.added}, filtered=${r.filtered})` : `FAIL (${r.detail})`}`);
    }
    if (added.length > 0) {
      console.log('\n新入队案例:');
      for (const a of added) console.log(`  [${a.domain_type}] ${a.id} | ${a.title} -> ${a.url}`);
    }
  }
  process.exit(allFailed ? 1 : 0);
}

// =========================================================
// 2. --pick: 按品类严格弱序轮换挑选今日 1 深度 + 2 轻采样
// =========================================================
if (opts.pick) {
  const pending = data.queue.filter((q) => q.status === 'pending' && !isRootOrDirectoryUrl(q.url));
  const recentTypes = data.history.filter((h) => h.mode !== 'light').slice(-2).map((h) => h.domain_type);
  const rotationOrder = ['web-design', 'poster-typography', 'interactive-motion'];

  let deep = null;
  for (const t of rotationOrder) {
    if (!recentTypes.includes(t)) {
      deep = pending.find((p) => p.domain_type === t);
      if (deep) break;
    }
  }
  if (!deep) deep = pending[0] || null;

  const rank = (x) => (x.domain_type === deep?.domain_type ? 1 : 0);
  const light = pending
    .filter((p) => !deep || p.id !== deep.id)
    .sort((a, b) => rank(a) - rank(b))
    .slice(0, 2);

  const plan = {
    date: todayISO(),
    deep,
    light,
    checklist: [
      '先查清资产层 vs 代码层，禁止盲猜硬画',
      '按 aesthetics/notes/STUDY-TEMPLATE.md 落盘拆解笔记（配色严格记录核验后的潘通色号与面积占比）',
      '提炼 When/Instead/Do/Break 经验写入 aesthetics/heuristics.json',
      '交互/动效类同步落盘单文件原语到 aesthetics/primitives/（资产 Base64 内联）',
      '运行 node tools/aesthetics-lint.mjs 与 node tools/test-learning-system.mjs 双门禁校验',
      '运行 node tools/auto-learn.mjs --mark <id> --status learned（轻采样用 sampled）回写队列'
    ]
  };

  if (opts.json) console.log(JSON.stringify(plan, null, 2));
  else {
    console.log(`=== 今日自动学习任务单 (${plan.date}) ===`);
    if (!deep) {
      console.log('待学习队列为空，请先运行: node tools/auto-learn.mjs --discover');
    } else {
      console.log(`\n[深度拆解 × 1] (${deep.domain_type}) ${deep.id}`);
      console.log(`  标题: ${deep.title}`);
      console.log(`  链接: ${deep.url}`);
      if (light.length > 0) {
        console.log(`\n[轻采样 × ${light.length}]`);
        for (const l of light) console.log(`  - (${l.domain_type}) ${l.id} | ${l.title} -> ${l.url}`);
      }
      console.log('\n[必过铁律]');
      plan.checklist.forEach((c, idx) => console.log(`  ${idx + 1}. ${c}`));
    }
  }
  process.exit(0);
}

// =========================================================
// 3. --mark: 状态回写 + 幂等历史与日报追加
// =========================================================
if (opts.markId) {
  if (!VALID_STATUSES.has(opts.markStatus)) {
    console.error(`Error: 非法状态 "${opts.markStatus}"，可选: ${Array.from(VALID_STATUSES).join(' | ')}`);
    process.exit(1);
  }
  const item = data.queue.find((q) => q.id === opts.markId);
  if (!item) {
    console.error(`Error: 未找到队列条目 id="${opts.markId}"`);
    process.exit(1);
  }

  const prevStatus = item.status;
  item.status = opts.markStatus;
  if (opts.note) item.note = opts.note;
  item.updated_at = todayISO();

  const shouldLog = opts.markStatus === 'learned' || opts.markStatus === 'sampled';
  const mode = opts.markStatus === 'sampled' ? 'light' : 'deep';
  const alreadyInHistory = data.history.some((h) => h.id === item.id && h.mode === mode);
  if (shouldLog && !alreadyInHistory) {
    data.history.push({
      date: todayISO(),
      id: item.id,
      domain_type: item.domain_type,
      mode,
      url: item.url,
      note: opts.note || ''
    });
  }

  saveQueueAtomic();

  if (shouldLog) {
    const safeTitle = item.title.replace(/\[/g, '\\[').replace(/\]/g, '\\]');
    const tag = mode === 'light' ? '轻采样' : '深度';
    const marker = `(\`${item.id}\`)`;
    const modeMarker = `\`${tag}:`;
    const logLine = `- **${todayISO()}** | \`${tag}:${item.domain_type}\` | [${safeTitle}](${item.url}) ${marker} — ${opts.note || '已完成'}\n`;
    if (!fs.existsSync(dailyLogPath)) {
      fs.writeFileSync(dailyLogPath, `# 每日自动学习日志\n\n${logLine}`, 'utf8');
    } else {
      const existing = fs.readFileSync(dailyLogPath, 'utf8');
      const alreadyLogged = existing.split('\n').some((ln) => ln.includes(marker) && ln.includes(modeMarker));
      if (!alreadyLogged) {
        const prefix = existing.endsWith('\n') ? '' : '\n';
        fs.appendFileSync(dailyLogPath, prefix + logLine, 'utf8');
      }
    }
  }

  const res = { action: 'mark', id: item.id, prevStatus, status: item.status, note: item.note };
  if (opts.json) console.log(JSON.stringify(res, null, 2));
  else console.log(`Marked ${item.id}: ${prevStatus} -> ${item.status}`);
  process.exit(0);
}

// =========================================================
// 4. 默认/--status: 队列健康度总览
// =========================================================
const byStatus = { pending: 0, learned: 0, sampled: 0, skipped: 0, failed: 0 };
const byType = {};
for (const q of data.queue) {
  byStatus[q.status] = (byStatus[q.status] || 0) + 1;
  byType[q.domain_type] = (byType[q.domain_type] || 0) + 1;
}
const summary = {
  updated: data.updated,
  feedsEnabled: data.feeds.filter((f) => f.enabled).length,
  totalQueue: data.queue.length,
  byStatus,
  byType,
  historyCount: data.history.length
};

if (opts.json) console.log(JSON.stringify(summary, null, 2));
else {
  console.log(`auto-learn status | feeds=${summary.feedsEnabled} | queue=${summary.totalQueue} (pending=${byStatus.pending}, learned=${byStatus.learned}, sampled=${byStatus.sampled}, skipped=${byStatus.skipped}, failed=${byStatus.failed})`);
  console.log(`品类分布: ${JSON.stringify(byType)}`);
}
