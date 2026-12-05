import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';

export const STAGES = ['step1-direction', 'step2-design', 'step3-code'];
const SURFACES = ['tool', 'showcase', 'both'];

export function readPatterns(root) {
  return JSON.parse(readFileSync(path.join(root, 'patterns/index.json'), 'utf8'));
}

export function readPatternExample(root, pattern) {
  if (!pattern?.browser_checks?.length || pattern.file !== `patterns/${pattern.id}.md` ||
      !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(pattern.id)) {
    throw new Error('此模式没有浏览器回归使用的独立示例');
  }
  const report = readFileSync(path.join(root, pattern.file), 'utf8');
  const section = report.split(/^##\s+6\./m)[1]?.split(/^##\s/m)[0];
  const html = section?.match(/^```html\r?\n([\s\S]*?)\r?\n```[ \t]*$/m)?.[1];
  if (!html || !/^<!doctype html>/i.test(html)) throw new Error(`${pattern.id}: 第 6 节缺少独立 HTML`);
  return html;
}

export function validatePatterns(root) {
  const supportFiles = new Set(['README.md', 'REPORT-TEMPLATE.md']);
  const reports = new Set(readdirSync(path.join(root, 'patterns'), { withFileTypes: true })
    .filter((file) => file.isFile() && file.name.endsWith('.md') && !supportFiles.has(file.name))
    .map((file) => `patterns/${file.name}`));
  const seen = new Set();
  const errors = [];
  for (const entry of readPatterns(root)) {
    const { id, file, stage, surface, status, browser_checks: checks } = entry;
    if (typeof id !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) || seen.has(id)) {
      errors.push(`无效或重复的模式 ID: ${id}`);
      continue;
    }
    seen.add(id);
    if (file !== `patterns/${id}.md` || !reports.delete(file)) errors.push(`${id}: 报告路径不存在或与 ID 不一致`);
    if (!STAGES.includes(stage) || !SURFACES.includes(surface) || !['reusable', 'reference'].includes(status)) {
      errors.push(`${id}: 无效的阶段、场景或用途状态`);
    }
    if (![entry.when_to_use, entry.avoid_when].every((value) => typeof value === 'string' && value.trim())) {
      errors.push(`${id}: 缺少适用或失效条件`);
    }
    if (checks !== undefined) {
      if (status !== 'reusable' || !Array.isArray(checks) || !checks.length ||
          checks.some((check) => typeof check !== 'string' || !check.trim())) {
        errors.push(`${id}: 浏览器检查声明无效`);
        continue;
      }
      try { readPatternExample(root, entry); } catch (error) { errors.push(error.message); }
    }
  }
  for (const file of reports) errors.push(`${file}: 缺少索引条目`);
  return errors;
}
