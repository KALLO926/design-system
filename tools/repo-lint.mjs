#!/usr/bin/env node
/**
 * LIM DESIGN 仓库工程规范与纯净度门禁（repo-lint.mjs，零外部依赖）
 *
 * 校验项：
 *   R01 零本机绝对路径与用户隐私泄露（禁 C:\Users\、/Users/、file:///f:/、f:/design-system）
 *   R02 纯体系仓库边界（deliverables/、lianxi/、replicas/、forensics/ 必须入 .gitignore 且零受控文件）
 *   R03 package.json scripts 完整性（所有 node tools/*.mjs 均须存在且无盘符硬编码）
 *   R04 自有核心文档零死链（README / AGENTS / CHANGELOG / contract / master / overview / patterns / research / skills/runtime / tools/README）
 *   R06 模式文件与机读索引一致性
 *   R05 命名与体积护栏（master/ 禁留历史版本号文件；aesthetics/primitives/*.html 单文件 >400KB 告警、>800KB 阻断）
 */

import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validatePatterns } from './pattern-library.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const asJson = process.argv.includes('--json');

const errors = [];
const warnings = [];
const addErr = (rule, target, detail) => errors.push({ rule, target, detail });
const addWarn = (rule, target, detail) => warnings.push({ rule, target, detail });

const EXCLUDED_DIRS = ['deliverables', 'lianxi', 'replicas', 'forensics'];
const PRIVATE_PATH_RE = /(?:[A-Za-z]:\\Users\\|\/Users\/[A-Za-z0-9._-]+\/|file:\/\/\/[A-Za-z]:\/|(?<![a-z])[fF]:[\\/]design-system)/;

let trackedFiles = [];
try {
  trackedFiles = execSync('git ls-files', { cwd: root, encoding: 'utf8' })
    .trim()
    .split(/\r?\n/)
    .filter(Boolean);
} catch {
  // 无 git 环境下退回扫描根目录
  trackedFiles = [];
}

// 额外并入未暂存但属于设计体系目录的新文件，提前拦截
const candidateFiles = new Set(trackedFiles);
for (const dir of ['aesthetics/notes', 'tools', 'contract', 'master', 'overview', 'patterns', 'research', 'skills/lim-design']) {
  const fullDir = path.join(root, dir);
  if (!fs.existsSync(fullDir)) continue;
  for (const ent of fs.readdirSync(fullDir, { withFileTypes: true })) {
    if (ent.isFile()) candidateFiles.add(`${dir}/${ent.name}`);
  }
}
for (const rf of ['README.md', 'AGENTS.md', 'CHANGELOG.md', 'package.json', '.gitignore']) {
  if (fs.existsSync(path.join(root, rf))) candidateFiles.add(rf);
}

// --- R01: 零本机隐私与绝对路径 ---
for (const rel of candidateFiles) {
  if (rel === 'tools/repo-lint.mjs' || rel.startsWith('archive/')) continue;
  if (!/\.(md|mjs|js|json|jsonl|yml|yaml|css|html)$/i.test(rel)) continue;
  const full = path.join(root, rel);
  if (!fs.existsSync(full) || !fs.statSync(full).isFile()) continue;
  const lines = fs.readFileSync(full, 'utf8').split(/\r?\n/);
  lines.forEach((line, idx) => {
    if (PRIVATE_PATH_RE.test(line)) {
      addErr('R01', `${rel}:${idx + 1}`, `检测到本机绝对路径或用户目录泄露: ${line.trim().slice(0, 96)}`);
    }
  });
}

// --- R02: 非体系目录严格隔离 ---
const gitignorePath = path.join(root, '.gitignore');
const gitignoreText = fs.existsSync(gitignorePath) ? fs.readFileSync(gitignorePath, 'utf8') : '';
for (const dir of EXCLUDED_DIRS) {
  if (!new RegExp(`^${dir}/?\\s*$`, 'm').test(gitignoreText)) {
    addErr('R02', '.gitignore', `缺少非体系目录忽略规则: ${dir}/`);
  }
  const leaked = trackedFiles.filter((f) => f.startsWith(`${dir}/`));
  if (leaked.length > 0) {
    addErr('R02', `${dir}/`, `非体系目录存在 ${leaked.length} 个受控文件（示例: ${leaked[0]}）`);
  }
}

// --- R03: package.json scripts 完整性 ---
const pkgPath = path.join(root, 'package.json');
if (fs.existsSync(pkgPath)) {
  const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
  for (const [name, cmd] of Object.entries(pkg.scripts || {})) {
    const m = cmd.match(/node\s+(tools\/[A-Za-z0-9._-]+\.mjs)/);
    if (m && !fs.existsSync(path.join(root, m[1]))) {
      addErr('R03', `package.json#scripts.${name}`, `引用不存在的脚本: ${m[1]}`);
    }
    if (/file:\/\/\/[A-Za-z]:\//i.test(cmd)) {
      addErr('R03', `package.json#scripts.${name}`, `脚本包含硬编码盘符路径: ${cmd}`);
    }
  }
}

// --- R04: 自有核心文档零死链 ---
const ownedDocs = Array.from(candidateFiles).filter((f) => {
  if (!f.endsWith('.md')) return false;
  if (f.startsWith('archive/')) return false;
  if (f.startsWith('skills/')) return f === 'skills/SKILLS-ROUTING.md' || f.startsWith('skills/runtime/') || f.startsWith('skills/lim-design/');
  return true;
});

for (const rel of ownedDocs) {
  const full = path.join(root, rel);
  if (!fs.existsSync(full)) continue;
  // 剔除代码块再查链接，避免误报 HTML/JS 示例中的括号表达式
  const txt = fs.readFileSync(full, 'utf8').replace(/```[\s\S]*?```/g, '');
  const linkRe = /\[[^\]]*\]\(([^)]+)\)/g;
  let m;
  while ((m = linkRe.exec(txt)) !== null) {
    let target = m[1].trim();
    if (/^(https?:|mailto:|#|file:|conversation:)/i.test(target)) continue;
    target = target.split('#')[0].split('?')[0];
    if (!target || target.includes('<') || target.includes('*')) continue;
    const fromFile = path.posix.normalize(path.posix.join(path.posix.dirname(rel), target));
    const fromRoot = path.posix.normalize(target);
    if (!fs.existsSync(path.join(root, fromFile)) && !fs.existsSync(path.join(root, fromRoot))) {
      addErr('R04', rel, `Markdown 相对链接失效: (${m[1]})`);
    }
  }
  const btRe = /`((?:contract|master|overview|patterns|research|skills|tools|aesthetics|archive)\/[A-Za-z0-9._/-]+)`/g;
  while ((m = btRe.exec(txt)) !== null) {
    const p = m[1].replace(/\/$/, '');
    if (p.includes('<') || p.includes('*') || p.includes('...')) continue;
    if (!fs.existsSync(path.join(root, p))) {
      addErr('R04', rel, `文档内引用路径不存在: ${m[1]}`);
    }
  }
}

// --- R05: 命名规范与单文件原语体积护栏 ---
const masterDir = path.join(root, 'master');
if (fs.existsSync(masterDir)) {
  for (const ent of fs.readdirSync(masterDir)) {
    if (/^design-system-master_v\d/i.test(ent)) {
      addErr('R05', `master/${ent}`, '历史版本号总纲请移至 archive/master/，现行正本统一命名为 master/design-system-master.md');
    }
  }
}

const primDir = path.join(root, 'aesthetics', 'primitives');
if (fs.existsSync(primDir)) {
  for (const ent of fs.readdirSync(primDir)) {
    if (!ent.endsWith('.html')) continue;
    const szKB = fs.statSync(path.join(primDir, ent)).size / 1024;
    if (szKB > 800) {
      addErr('R05', `aesthetics/primitives/${ent}`, `单文件原语体积 ${szKB.toFixed(1)} KB > 800 KB 上限，须先压缩内联图片`);
    } else if (szKB > 400) {
      addWarn('R05', `aesthetics/primitives/${ent}`, `单文件原语体积 ${szKB.toFixed(1)} KB > 400 KB，建议用 asset-tool.mjs 压缩图片`);
    }
  }
}

// R06: Keep reports, the registry and runnable examples in sync.
try {
  for (const detail of validatePatterns(root)) addErr('R06', 'patterns/index.json', detail);
} catch (error) {
  addErr('R06', 'patterns/index.json', error.message);
}

const verdict = errors.length === 0 ? 'PASS' : 'FAIL';
if (asJson) {
  console.log(JSON.stringify({ verdict, checkedDocs: ownedDocs.length, errors, warnings }, null, 2));
} else {
  console.log(`repo-lint: ${verdict} | checkedDocs=${ownedDocs.length} | errors=${errors.length} | warnings=${warnings.length}`);
  for (const e of errors) console.log(`  [ERROR ${e.rule}] ${e.target}: ${e.detail}`);
  for (const w of warnings) console.log(`  [WARN  ${w.rule}] ${w.target}: ${w.detail}`);
}

process.exit(verdict === 'PASS' ? 0 : 1);
