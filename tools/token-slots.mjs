// Shared by the token generator and both UI gate modes.
export const TOKEN_SLOTS = {
  '--ds-bg-page': { layer: 'core', role: '页面主底 (C<=0.02)' },
  '--ds-bg-subtle': { layer: 'core', role: '次级微底 (C<=0.02)' },
  '--ds-bg-surface': { layer: 'core', role: '卡片/浮层底 (C<=0.02)' },
  '--ds-border': { layer: 'core', role: '交互控件描边', minPageContrast: 3 },
  '--ds-accent': { layer: 'core', role: '唯一主强调色' },
  '--ds-text-muted': { layer: 'core', role: '次要文字', minPageContrast: 4.5 },
  '--ds-text-primary': { layer: 'core', role: '核心正文/标题', minPageContrast: 4.5 },
  '--ds-radius-unit': { layer: 'core', role: '圆角派生基数', sharedAcrossThemes: true },
  '--ds-ease': { layer: 'core', role: '全站唯一缓动性格', sharedAcrossThemes: true },
  '--ds-on-accent': { layer: 'state', role: '强调色上文字' },
  '--ds-accent-hover': { layer: 'state', role: '强调色悬停态' },
  '--ds-border-subtle': { layer: 'state', role: '弱分隔线' },
  '--ds-danger': { layer: 'state', role: '唯一错误警示色 (>=4.5:1)' },
  '--ds-scrim': { layer: 'state', role: '弹窗/压图遮罩' },
  '--ds-disabled-text': { layer: 'state', role: '禁用控件文字色' }
};

export const CORE_TOKEN_SLOTS = Object.keys(TOKEN_SLOTS).filter((slot) => TOKEN_SLOTS[slot].layer === 'core');
