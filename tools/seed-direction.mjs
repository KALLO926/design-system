#!/usr/bin/env node
/**
 * LIM DESIGN v3.0 — 外部随机方向发散器 (seed-direction.mjs)
 *
 * 用途：为 L1b（2 方向）/ L2（3 方向）提供外部随机熵源，强制在
 * 「骨架 / 节奏 / 字体 / 色彩基调 / 表面质感」5 维中实现至少 3 项实质分化，
 * 并内置契约硬禁区过滤（自动避开纸面档案风、米黄奶油陶土、墨绿、近黑酸绿、蓝紫渐变、三列卡片阵）。
 *
 * 用法：
 *   node tools/seed-direction.mjs
 *   node tools/seed-direction.mjs --count 2 --type tool
 *   node tools/seed-direction.mjs --count 3 --type showcase --seed my-seed-2026
 *   node tools/seed-direction.mjs --json
 */

import { createHash, randomBytes } from 'node:crypto';

const VALID_TYPES = ['any', 'showcase', 'tool', 'editorial', 'commerce'];

// 契约硬禁区自检词（来自 contract/design-contract.md 与 design-anti-examples.md）
const FORBIDDEN_PATTERNS = [
  /纸面|档案风|做旧纹理/,
  /米黄|奶油底|暖米|陶土色/,
  /墨绿|鼠尾草绿/,
  /酸绿/,
  /蓝紫渐变|青紫渐变|弥散光晕/,
  /三列图标卡|一节一页/,
];

const DIMENSIONS = {
  skeleton: [
    {
      id: 'monumental-stage',
      name: '纪念碑标题 + 宽幅交互/视觉舞台',
      desc: '首屏超大标题占视口 70%–90%，下方紧接 85%–100% 宽度的核心舞台或实拍主图，放弃左右对半模板。',
      types: ['any', 'showcase', 'commerce'],
    },
    {
      id: 'fullbleed-cinema',
      name: '全幅出血摄影 / 活画布接管',
      desc: 'min-height: 100dvh 从顶部出血铺开，文字直接锚定在画面原生负空间内，严禁不透明黑块膏药压字。',
      types: ['any', 'showcase', 'editorial', 'commerce'],
    },
    {
      id: 'depth-overlap',
      name: '前景抠图主体纵深遮挡',
      desc: '超大字阶排在抠图产品或人物后方，形成明确的前中后 z-index 纵深层次，主角资产直接撑起首屏。',
      types: ['any', 'showcase', 'commerce'],
    },
    {
      id: 'asymmetric-poster',
      name: '非对称海报边角张力',
      desc: '标题、核心画面与单一行动点错位锚定在视口对角或边线，刻意留出成片不对称呼吸区。',
      types: ['any', 'showcase', 'editorial'],
    },
    {
      id: 'direct-workbench',
      name: '零 Banner 直入工作台',
      desc: '首屏取消营销 Hero，精简顶栏下方直接呈现主画布、筛选器或核心操作区，进门即干活。',
      types: ['any', 'tool'],
    },
    {
      id: 'split-inspector',
      name: '窄导航 + 主画布 + 上下文检视侧栏',
      desc: '左侧固定窄导览，中部主工作区占绝对权重，右侧按需展开属性/详情检视，杜绝均分 KPI 卡片阵。',
      types: ['any', 'tool', 'editorial'],
    },
    {
      id: 'editorial-index',
      name: '编辑部目录索引 + 宽幅主阅读列',
      desc: '首屏以高扫描效率的目录/索引列表建立结构感，主内容区单栏深读，突出文字与图注的编排张力。',
      types: ['any', 'editorial', 'tool'],
    },
    {
      id: 'product-specimen',
      name: '实物陈列台 + 规格铭牌侧栏',
      desc: '核心产品大片占据 65%+ 视觉面积，规格、价格与唯一主按钮紧贴一侧构成精密铭牌区。',
      types: ['any', 'commerce', 'showcase'],
    },
    {
      id: 'command-canvas',
      name: '命令条驱动 + 无干扰全宽画布',
      desc: '顶部或浮动命令条承载检索与核心动作，下方留出纯净大画布处理实时数据或编辑任务。',
      types: ['any', 'tool'],
    },
  ],

  rhythm: [
    {
      id: 'heavy-open-airy',
      name: '重开场 → 密细节 → 轻收尾',
      desc: '首屏用大尺度压住视线，中段收紧间距呈现干货细节，尾段大留白收束，靠密空交替建节奏。',
      types: ['any', 'showcase', 'commerce', 'editorial'],
    },
    {
      id: 'continuous-narrative',
      name: '连续滚动叙事空间',
      desc: '取消硬切横带，相邻区块通过元素跨界、尺度过渡或滚动分段映射自然衔接。',
      types: ['any', 'showcase', 'editorial'],
    },
    {
      id: 'dense-tabular',
      name: '高密度紧凑扫描',
      desc: '按 4/8px 紧凑步进排布，优先靠字重、列对齐与 tabular-nums 分组，避免多余包装容器。',
      types: ['any', 'tool', 'editorial'],
    },
    {
      id: 'modular-mosaic',
      name: '非等宽不对称主次网格',
      desc: '主焦点区占 2/3 以上面积，辅助说明退居窄列变小变淡，严禁退化为均分 3 列卡片。',
      types: ['any', 'showcase', 'commerce', 'tool'],
    },
    {
      id: 'rail-and-canvas',
      name: '固定窄导览轨 + 自由纵深主内容流',
      desc: '左侧或顶部极简导览锁定方位，主内容区按内容自身体量自由伸缩，不做等高齐头并进。',
      types: ['any', 'tool', 'editorial'],
    },
  ],

  typography: [
    {
      id: 'grotesque-display',
      name: '高对比无衬线大标题 + 中性无衬线正文',
      desc: '大标题微收字距（tight tracking）拉出视觉重量，正文 400 字重清晰耐读，整体利落现代。',
      types: ['any', 'showcase', 'tool', 'commerce'],
    },
    {
      id: 'editorial-serif-sans',
      name: '锐利现代衬线标题 + 清晰无衬线正文',
      desc: '衬线仅用于大字阶建立编辑感，正文与 UI 控件保持无衬线；搭配冷白或深曜石底，绝不做复古做旧。',
      types: ['any', 'editorial', 'showcase', 'commerce'],
    },
    {
      id: 'geometric-technical',
      name: '几何精密无衬线 + 等宽数字 (tabular-nums)',
      desc: '强调数据、参数与精密工具感；数字与代码片段用等宽对齐，但禁止把全大写 mono 当装饰铬件。',
      types: ['any', 'tool', 'showcase'],
    },
    {
      id: 'condensed-impact',
      name: '窄体高张力展示标题 + 常规比例正文',
      desc: '标题窄而高，适合海报级冲击与短促品牌宣言，正文字体回归标准比例保可读性。',
      types: ['any', 'showcase', 'commerce'],
    },
    {
      id: 'humanist-clarity',
      name: '单族人文无衬线（字阶与 400/600/700 字重分级）',
      desc: '全站克制只用 1 族字体，完全靠字号跨度、留白与字重建立清晰层级，适合高频业务界面。',
      types: ['any', 'tool', 'editorial', 'commerce'],
    },
  ],

  palette: [
    {
      id: 'crisp-white-cobalt',
      name: '极净冷白底 + 深石墨字 + 钴蓝单强调',
      desc: '底面 oklch(0.99 0.004 250) 一底到底，中性色占比 ≥85%，单一钴蓝强调色（需结合项目资产微调）。',
      types: ['any', 'showcase', 'tool', 'editorial', 'commerce'],
    },
    {
      id: 'cool-alabaster-vermilion',
      name: '冷灰白底 + 炭黑字 + 朱红单强调',
      desc: '底面 oklch(0.97 0.005 260) 冷静克制，仅在主行动点或关键状态处给高对比朱红强调。',
      types: ['any', 'showcase', 'editorial', 'commerce'],
    },
    {
      id: 'pure-white-ink',
      name: '纯白画廊底 + 极黑字 + 无彩色体系',
      desc: '界面本身退到纯黑白灰，将 100% 色彩表现权让渡给真实产品摄影、包装或数据可视化主角。',
      types: ['any', 'showcase', 'commerce', 'editorial'],
    },
    {
      id: 'obsidian-silver-amber',
      name: '深曜石暗底 + 银灰字 + 暖琥珀单强调',
      desc: '底面 oklch(0.14 0.008 260) 沉静深色空间，高对比冷白主字 + 克制琥珀强调，零霓虹辉光。',
      types: ['any', 'showcase', 'tool'],
    },
    {
      id: 'slate-mist-indigo',
      name: '浅冷石板底 + 午夜蓝字 + 深靛蓝实色强调',
      desc: '底面 oklch(0.96 0.008 240) 柔和护眼，适合长时阅读与专业 B 端工具，边界对比 ≥3:1。',
      types: ['any', 'tool', 'editorial'],
    },
    {
      id: 'charcoal-ivory-crimson',
      name: '深炭灰工作台 + 冷白字 + 猩红信号点缀',
      desc: '底面 oklch(0.18 0.006 250) 专业暗色操作面，高辨识度红点仅用于激活/告警/核心动作。',
      types: ['any', 'tool', 'showcase'],
    },
  ],

  surface: [
    {
      id: 'hairline-precision',
      name: '1px 清晰细线构架 + 零阴影',
      desc: '用清晰可见的边框（对比 ≥3:1）切分区域与表格，不使用弥散阴影或多余底色块。',
      types: ['any', 'tool', 'editorial', 'showcase'],
    },
    {
      id: 'whitespace-only',
      name: '纯留白与对齐分组（无框无影）',
      desc: '去掉所有不必要的卡片外框与分隔线，纯粹靠距离远近、对齐基线与字号层级表达归属。',
      types: ['any', 'showcase', 'editorial', 'commerce'],
    },
    {
      id: 'tactile-micro-radius',
      name: '微圆角 (4–8px) + 极浅表面阶差',
      desc: '通过 --ds-bg-page 与 --ds-bg-subtle 的细微明度差区分控件与容器，利落克制。',
      types: ['any', 'tool', 'commerce', 'showcase'],
    },
    {
      id: 'soft-sculpted',
      name: '温和圆润 (12–18px) + 克制实体落影',
      desc: '圆角由统一基数派生，配合贴近真实物理光照的轻阴影，适合消费品、硬件或亲和力较强的产品。',
      types: ['any', 'commerce', 'showcase'],
    },
    {
      id: 'architectural-sharp',
      name: '刻意直角 (0px) + 高反差块面',
      desc: '仅在建筑、精密工业、先锋出版等明确需要锐利感时采用 0px 直角，并在 DESIGN.md 写明理由。',
      types: ['any', 'showcase', 'editorial'],
    },
  ],

  cross_domain: [
    {
      id: 'museum-exhibition',
      name: '当代美术馆展陈与导视',
      desc: '空间大面积退让，把绝对尺度留给核心展品，文字像简洁精准的展墙说明。',
      types: ['any', 'showcase', 'editorial', 'commerce'],
    },
    {
      id: 'braun-instrument',
      name: '精密工业仪器与音频面板',
      desc: '每个控件都有明确的物理隐喻与反馈边界，零装饰废话，功能秩序本身就是审美。',
      types: ['any', 'tool', 'showcase', 'commerce'],
    },
    {
      id: 'swiss-timetable',
      name: '现代交通导视与高密度索引',
      desc: '追求一秒扫清全局：强对齐、高对比状态标识、数字列严格等宽。',
      types: ['any', 'tool', 'editorial'],
    },
    {
      id: 'luxury-packaging',
      name: '实体消费品包装与陈列画册',
      desc: '从真实材质、边缘光影与品牌铭牌长出视觉语言，拒绝通用软件模板感。',
      types: ['any', 'commerce', 'showcase'],
    },
    {
      id: 'cinema-title',
      name: '宽银幕电影片头与分镜构图',
      desc: '强情绪开场、单一视觉焦点与呼吸节奏，文字服从画面光影与负空间。',
      types: ['any', 'showcase', 'editorial'],
    },
    {
      id: 'architectural-monograph',
      name: '当代建筑作品集与空间画册',
      desc: '大比例实景图与极简编号图注并置，页面像空间动线一样连续推进。',
      types: ['any', 'showcase', 'editorial', 'commerce'],
    },
    {
      id: 'aviation-cockpit',
      name: '专业控制台与仪表盘',
      desc: '信息主次分明、高危操作有明确护栏与确认态、空态与异常态清晰可恢复。',
      types: ['any', 'tool'],
    },
    {
      id: 'studio-daw',
      name: '音频工作站 / 节点编辑器',
      desc: '高密度多轨/多状态信息井然有序，靠精准对齐、微弱色阶与即时反馈建立操控手感。',
      types: ['any', 'tool'],
    },
  ],
};

const CORE_AXES = ['skeleton', 'rhythm', 'typography', 'palette', 'surface'];

function parseArgs(argv) {
  const args = { count: 3, type: 'any', seed: null, json: false, help: false };
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token === '--help' || token === '-h') {
      args.help = true;
    } else if (token === '--json') {
      args.json = true;
    } else if (token === '--count' && argv[i + 1]) {
      args.count = Number.parseInt(argv[++i], 10);
    } else if (token.startsWith('--count=')) {
      args.count = Number.parseInt(token.slice('--count='.length), 10);
    } else if (token === '--type' && argv[i + 1]) {
      args.type = argv[++i].toLowerCase();
    } else if (token.startsWith('--type=')) {
      args.type = token.slice('--type='.length).toLowerCase();
    } else if (token === '--seed' && argv[i + 1]) {
      args.seed = argv[++i];
    } else if (token.startsWith('--seed=')) {
      args.seed = token.slice('--seed='.length);
    }
  }
  if (!Number.isInteger(args.count) || args.count < 1 || args.count > 4) {
    throw new Error('--count 必须是 1 到 4 之间的整数（常规 L1b 用 2，L2 用 3）');
  }
  if (!VALID_TYPES.includes(args.type)) {
    throw new Error(`--type 仅支持：${VALID_TYPES.join(' | ')}`);
  }
  return args;
}

function createPrng(seedStr) {
  let state = createHash('sha256').update(seedStr).digest();
  let offset = 0;
  return () => {
    if (offset + 4 > state.length) {
      state = createHash('sha256').update(state).digest();
      offset = 0;
    }
    const val = state.readUInt32BE(offset);
    offset += 4;
    return val / 0x100000000;
  };
}

function shuffle(list, rand) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function filterPool(items, type, minSize) {
  if (type === 'any') return items;
  const matched = items.filter((item) => item.types.includes(type));
  return matched.length >= minSize ? matched : items;
}

function diffCount(a, b) {
  return CORE_AXES.reduce((acc, axis) => acc + (a[axis].id !== b[axis].id ? 1 : 0), 0);
}

function assertContractClean(candidates) {
  const serialized = JSON.stringify(candidates);
  for (const regex of FORBIDDEN_PATTERNS) {
    if (regex.test(serialized)) {
      throw new Error(`内部自检失败：候选结果命中契约硬禁区规则 ${regex}`);
    }
  }
}

function generateDirections({ count, type, seed }) {
  const actualSeed = seed || randomBytes(8).toString('hex');
  const rand = createPrng(`${actualSeed}::${type}::${count}`);

  const pools = {};
  for (const [axis, items] of Object.entries(DIMENSIONS)) {
    pools[axis] = shuffle(filterPool(items, type, count), rand);
  }

  const picked = [];
  const usedSkeletons = new Set();
  const usedCrossDomains = new Set();
  const usedPalettes = new Set();

  for (let idx = 0; idx < count; idx++) {
    let chosen = null;
    // 尝试组合直到满足：骨架唯一、跨界锚点唯一、色彩基调优先唯一、且与已选任意方向至少 3 项核心轴分化
    for (let attempt = 0; attempt < 200; attempt++) {
      const candidate = {
        label: `方向 ${String.fromCharCode(65 + idx)}`,
        skeleton: pools.skeleton[(idx + attempt) % pools.skeleton.length],
        rhythm: pools.rhythm[Math.floor(rand() * pools.rhythm.length)],
        typography: pools.typography[Math.floor(rand() * pools.typography.length)],
        palette: pools.palette[(idx + attempt) % pools.palette.length],
        surface: pools.surface[Math.floor(rand() * pools.surface.length)],
        cross_domain: pools.cross_domain[(idx + attempt) % pools.cross_domain.length],
      };

      if (usedSkeletons.has(candidate.skeleton.id)) continue;
      if (usedCrossDomains.has(candidate.cross_domain.id)) continue;
      if (pools.palette.length >= count && attempt < 120 && usedPalettes.has(candidate.palette.id)) continue;

      const minDiff = picked.length === 0
        ? CORE_AXES.length
        : Math.min(...picked.map((prev) => diffCount(prev, candidate)));

      if (minDiff >= 4 || (attempt > 80 && minDiff >= 3)) {
        chosen = candidate;
        break;
      }
    }

    if (!chosen) {
      throw new Error('未能找到满足 ≥3 项实质分化的候选组合，请换一个种子重试');
    }

    usedSkeletons.add(chosen.skeleton.id);
    usedCrossDomains.add(chosen.cross_domain.id);
    usedPalettes.add(chosen.palette.id);
    picked.push(chosen);
  }

  assertContractClean(picked);

  const pairDiffs = [];
  for (let i = 0; i < picked.length; i++) {
    for (let j = i + 1; j < picked.length; j++) {
      pairDiffs.push({
        pair: `${picked[i].label} vs ${picked[j].label}`,
        diffAxes: diffCount(picked[i], picked[j]),
      });
    }
  }

  return {
    seed: actualSeed,
    type,
    count,
    minPairwiseDiff: pairDiffs.length ? Math.min(...pairDiffs.map((p) => p.diffAxes)) : CORE_AXES.length,
    pairDiffs,
    directions: picked,
  };
}

function printMarkdown(result) {
  const lines = [
    `# LIM DESIGN 外部随机方向发散（Seed: \`${result.seed}\`）`,
    '',
    `- **页面语境**：\`${result.type}\` ｜ **候选数**：${result.count} ｜ **最小两两分化轴数**：${result.minPairwiseDiff} / 5（契约底线 ≥ 3）`,
    `- **复现命令**：\`node tools/seed-direction.mjs --count ${result.count} --type ${result.type} --seed ${result.seed}\``,
    '- **契约过滤状态**：已自动排除纸面档案风、米黄/奶油/陶土、墨绿、近黑酸绿、蓝紫渐变与三列卡片阵。',
    '',
  ];

  for (const dir of result.directions) {
    lines.push(`## ${dir.label}：${dir.skeleton.name}`);
    lines.push(`- **首屏骨架**：${dir.skeleton.name} — ${dir.skeleton.desc}`);
    lines.push(`- **空间节奏**：${dir.rhythm.name} — ${dir.rhythm.desc}`);
    lines.push(`- **字体气质**：${dir.typography.name} — ${dir.typography.desc}`);
    lines.push(`- **色彩基调**：${dir.palette.name} — ${dir.palette.desc}`);
    lines.push(`- **表面质感**：${dir.surface.name} — ${dir.surface.desc}`);
    lines.push(`- **跨界锚点**：${dir.cross_domain.name} — ${dir.cross_domain.desc}`);
    lines.push('');
  }

  lines.push('---');
  lines.push('> 下一步：结合本项目 `PRODUCT.md` 的受众、Anti-Brief 与真实资产条件，淘汰不合题材的候选，保留胜出方向写入 `DESIGN.md`（切忌生搬硬套或同图换皮）。');
  console.log(lines.join('\n'));
}

function printHelp() {
  console.log(`LIM DESIGN 外部随机方向发散器 (tools/seed-direction.mjs)

用法:
  node tools/seed-direction.mjs [options]

选项:
  --count <1-4>      生成候选方向数量（默认 3；L1b 建议 2，L2 建议 3）
  --type <type>      页面语境过滤：any | showcase | tool | editorial | commerce（默认 any）
  --seed <string>    指定随机种子以复现结果（默认使用 crypto.randomBytes 生成）
  --json             输出机读 JSON 格式
  -h, --help         显示帮助
`);
}

try {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    printHelp();
    process.exit(0);
  }
  const result = generateDirections(args);
  if (args.json) {
    console.log(JSON.stringify(result, null, 2));
  } else {
    printMarkdown(result);
  }
} catch (err) {
  console.error(`[seed-direction] 错误: ${err.message}`);
  process.exit(1);
}
