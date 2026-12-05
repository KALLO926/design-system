import fs from 'node:fs';
import path from 'node:path';

const ledgerFile = (root) => path.join(root, 'contract/metrics-ledger.jsonl');

export function readLedger(root) {
  const file = ledgerFile(root);
  let raw;
  try { raw = fs.readFileSync(file, 'utf8'); } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }
  const current = new Map();
  raw.split(/\r?\n/).forEach((line, index) => {
    if (!line.trim()) return;
    try {
      const row = JSON.parse(line);
      if (typeof row.id !== 'string' || !row.id) throw new Error('缺少记录 ID');
      if (row.operation === 'retract') current.delete(row.id);
      else if (typeof row.project === 'string' && row.project) current.set(row.id, row);
      else throw new Error('缺少项目名');
    } catch (error) {
      throw new Error(`metrics-ledger.jsonl 第 ${index + 1} 行: ${error.message}`);
    }
  });
  return [...current.values()];
}

export function appendLedger(root, row) {
  const file = ledgerFile(root);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const handle = fs.openSync(file, 'a+');
  try {
    const size = fs.fstatSync(handle).size;
    const tail = Buffer.alloc(1);
    if (size) fs.readSync(handle, tail, 0, 1, size - 1);
    const prefix = size && tail[0] !== 10 ? '\n' : '';
    fs.writeFileSync(handle, prefix + JSON.stringify(row) + '\n', 'utf8');
  } finally {
    fs.closeSync(handle);
  }
}

function projects(rows, key, id, requireEvidence = false) {
  return [...new Set(rows
    .filter((row) => row[key]?.includes(id) && (!requireEvidence || row.validation_evidence?.trim()))
    .map((row) => row.project))];
}

export function heuristicEvidence(item, rows) {
  const validated_in = [...new Set([
    ...(item.validated_in || []),
    ...projects(rows, 'validated_heuristics', item.id, true)
  ])];
  const confidence = validated_in.length >= 2 && item.confidence === 'draft' ? 'verified' : item.confidence;
  return { ...item, validated_in, confidence };
}

export function patternEvidence(item, rows) {
  return {
    ...item,
    used_in: [...new Set([...(item.used_in || []), ...projects(rows, 'used_patterns', item.id)])],
    validated_in: projects(rows, 'validated_patterns', item.id, true)
  };
}
