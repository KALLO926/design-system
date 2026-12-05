#!/usr/bin/env node
import { fileURLToPath } from 'node:url';
import { readPatternExample, readPatterns } from './pattern-library.mjs';

const id = process.argv[2];
if (!id || id === '--help') {
  console.log('Usage: npm run --silent pattern:example -- <pattern-id> > example.html');
  process.exit(0);
}

const root = fileURLToPath(new URL('../', import.meta.url));
try {
  const pattern = readPatterns(root).find((entry) => entry.id === id);
  if (!pattern) throw new Error(`未知模式 ${id}`);
  process.stdout.write(readPatternExample(root, pattern) + '\n');
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
