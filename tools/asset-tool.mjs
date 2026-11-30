#!/usr/bin/env node
/**
 * LIM DESIGN 单文件资产处理一站式工具（asset-tool.mjs）
 * 集成：sharp (WebP 缩放压小与内联) + svgo (SVG 瘦身) + vtracer (位图矢量化) + fonttools (字体子集化 WOFF2)
 *
 * 用法：
 *   node tools/asset-tool.mjs --webp <in.png|jpg> [--out <out.webp>] [--max 960] [--quality 85] [--data-uri]
 *   node tools/asset-tool.mjs --svgo <in.svg> [--out <out.svg>] [--data-uri]
 *   node tools/asset-tool.mjs --trace <in.png|jpg|webp> [--out <out.svg>] [--colormode color|binary]
 *   node tools/asset-tool.mjs --subset-font <in.ttf|otf|woff2> --text "FORMA 04" [--out <out.woff2>] [--css "FontName"]
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import sharp from 'sharp';
import { optimize } from 'svgo';

const args = process.argv.slice(2);
const opts = {
  webp: '',
  svgo: '',
  trace: '',
  subsetFont: '',
  out: '',
  max: 960,
  quality: 85,
  colormode: 'color',
  text: '',
  cssFamily: '',
  dataUri: false
};

for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === '--webp' && args[i + 1]) opts.webp = args[++i];
  else if (a === '--svgo' && args[i + 1]) opts.svgo = args[++i];
  else if (a === '--trace' && args[i + 1]) opts.trace = args[++i];
  else if (a === '--subset-font' && args[i + 1]) opts.subsetFont = args[++i];
  else if ((a === '--out' || a === '-o') && args[i + 1]) opts.out = args[++i];
  else if (a === '--max' && args[i + 1]) opts.max = Math.max(16, parseInt(args[++i], 10) || 960);
  else if (a === '--quality' && args[i + 1]) opts.quality = Math.min(100, Math.max(10, parseInt(args[++i], 10) || 85));
  else if (a === '--colormode' && args[i + 1]) opts.colormode = args[++i];
  else if (a === '--text' && args[i + 1]) opts.text = args[++i];
  else if (a === '--css' && args[i + 1]) opts.cssFamily = args[++i];
  else if (a === '--data-uri') opts.dataUri = true;
  else {
    console.error(`Error: 未知或缺失参数 "${a}"`);
    process.exit(1);
  }
}

// 1. Sharp: 缩放并压缩为 WebP（可选输出 Base64 Data URI）
if (opts.webp) {
  const inPath = path.resolve(opts.webp);
  if (!fs.existsSync(inPath)) { console.error(`Error: 文件不存在 ${inPath}`); process.exit(1); }
  const beforeBytes = fs.statSync(inPath).size;
  const buf = await sharp(inPath)
    .resize({ width: opts.max, height: opts.max, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: opts.quality, effort: 6 })
    .toBuffer();

  if (opts.out) {
    fs.mkdirSync(path.dirname(path.resolve(opts.out)), { recursive: true });
    fs.writeFileSync(path.resolve(opts.out), buf);
  }
  if (opts.dataUri) {
    console.log(`data:image/webp;base64,${buf.toString('base64')}`);
  } else {
    const ratio = ((1 - buf.length / beforeBytes) * 100).toFixed(1);
    console.log(`webp OK | ${beforeBytes}B -> ${buf.length}B (-${ratio}%)${opts.out ? ` | saved: ${opts.out}` : ''}`);
  }
  process.exit(0);
}

// 2. SVGO: SVG 深度压缩优化
if (opts.svgo) {
  const inPath = path.resolve(opts.svgo);
  if (!fs.existsSync(inPath)) { console.error(`Error: 文件不存在 ${inPath}`); process.exit(1); }
  const raw = fs.readFileSync(inPath, 'utf8');
  const res = optimize(raw, { multipass: true });
  if (opts.out) {
    fs.mkdirSync(path.dirname(path.resolve(opts.out)), { recursive: true });
    fs.writeFileSync(path.resolve(opts.out), res.data, 'utf8');
  }
  if (opts.dataUri) {
    console.log(`data:image/svg+xml;base64,${Buffer.from(res.data, 'utf8').toString('base64')}`);
  } else {
    const before = Buffer.byteLength(raw, 'utf8');
    const after = Buffer.byteLength(res.data, 'utf8');
    const ratio = ((1 - after / Math.max(1, before)) * 100).toFixed(1);
    console.log(`svgo OK | ${before}B -> ${after}B (-${ratio}%)${opts.out ? ` | saved: ${opts.out}` : ''}`);
  }
  process.exit(0);
}

// 3. VTracer + SVGO: 位图草图/Logo 描摹矢量化 + 自动瘦身
if (opts.trace) {
  const inPath = path.resolve(opts.trace);
  if (!fs.existsSync(inPath)) { console.error(`Error: 文件不存在 ${inPath}`); process.exit(1); }
  const outPath = path.resolve(opts.out || inPath.replace(/\.[^.]+$/, '.svg'));
  const tmpSvg = path.join(os.tmpdir(), `vtracer-${process.pid}.svg`);

  const pyCode = [
    'import sys, vtracer',
    'vtracer.convert_image_to_svg_py(sys.argv[1], sys.argv[2], colormode=sys.argv[3])'
  ].join('; ');
  execFileSync('python', ['-c', pyCode, inPath, tmpSvg, opts.colormode], { stdio: 'inherit' });

  const traced = fs.readFileSync(tmpSvg, 'utf8');
  fs.rmSync(tmpSvg, { force: true });
  const opt = optimize(traced, { multipass: true });
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, opt.data, 'utf8');
  console.log(`trace+svgo OK | traced=${Buffer.byteLength(traced)}B -> optimized=${Buffer.byteLength(opt.data)}B | saved: ${outPath}`);
  process.exit(0);
}

// 4. FontTools (pyftsubset): 字体按需子集化导出极小 WOFF2（可选直接输出 @font-face CSS）
if (opts.subsetFont) {
  const inPath = path.resolve(opts.subsetFont);
  if (!fs.existsSync(inPath)) { console.error(`Error: 字体文件不存在 ${inPath}`); process.exit(1); }
  if (!opts.text) { console.error('Error: --subset-font 必须提供 --text "<页面用到的字符>"'); process.exit(1); }

  const outPath = path.resolve(opts.out || path.join(os.tmpdir(), `subset-${process.pid}.woff2`));
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  execFileSync('python', [
    '-m', 'fontTools.subset',
    inPath,
    `--text=${opts.text}`,
    '--flavor=woff2',
    `--output-file=${outPath}`
  ], { stdio: 'inherit' });

  const woff2Buf = fs.readFileSync(outPath);
  const beforeBytes = fs.statSync(inPath).size;
  if (opts.cssFamily) {
    const b64 = woff2Buf.toString('base64');
    console.log(`@font-face {\n  font-family: "${opts.cssFamily}";\n  src: url("data:font/woff2;base64,${b64}") format("woff2");\n  font-display: swap;\n}`);
  } else {
    const ratio = ((1 - woff2Buf.length / Math.max(1, beforeBytes)) * 100).toFixed(1);
    console.log(`subset-font OK | ${beforeBytes}B -> ${woff2Buf.length}B (-${ratio}%) | saved: ${outPath}`);
  }
  process.exit(0);
}

console.log('Usage:\n  node tools/asset-tool.mjs --webp <in> [--out <out.webp>] [--max 960] [--data-uri]\n  node tools/asset-tool.mjs --svgo <in.svg> [--out <out.svg>] [--data-uri]\n  node tools/asset-tool.mjs --trace <in.png> [--out <out.svg>]\n  node tools/asset-tool.mjs --subset-font <in.ttf> --text "ABC" [--out <out.woff2>] [--css "BrandFont"]');
