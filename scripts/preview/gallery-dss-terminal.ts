import { sidebarSessionCardStyles } from '../../../DSS-Soul-System/apps/dsh/terminal/sidebar-session-card-styles.ts'
import { exploreWhalePalette } from '../../packages/appearance/explore-whale.ts'
import type { GalleryCard } from './gallery-types.ts'

export const dssTerminalStyles = `
${sidebarSessionCardStyles}
.dss-terminal-demo {
  display: grid;
  gap: 12px;
  max-width: 34rem;
}
.dss-terminal-demo .dss-terminal-appearance-toggle {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 12px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: var(--dsw-radius-sm);
  background: var(--dsw-alias-card-fill);
}
.dss-terminal-demo .dss-terminal-appearance-toggle strong {
  display: block;
  font-size: 13px;
  color: var(--dsw-alias-label-primary);
}
.dss-terminal-demo .dss-terminal-appearance-toggle span {
  display: block;
  font-size: 12px;
  color: var(--dsw-alias-label-secondary);
}
.dss-terminal-demo .dss-choice-strip {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.dss-terminal-demo .dss-choice-strip > button {
  padding: 5px 10px;
  border: 1px solid var(--dsw-alias-border-l3);
  border-radius: var(--dsw-radius-xs);
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  cursor: pointer;
}
.dss-terminal-demo .dss-choice-strip > button[aria-pressed='true'] {
  border-color: var(--dsw-alias-state-business-primary);
  background: var(--dsw-alias-interactive-bg-hover-accent);
  color: var(--dsw-alias-label-primary);
}
.dss-terminal-demo .dss-whale-swatches {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.dss-terminal-demo .dss-whale-swatch {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 10px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: var(--dsw-radius-xs);
  background: var(--dsw-alias-card-fill);
  font-size: 12px;
  color: var(--dsw-alias-label-primary);
}
.dss-terminal-demo .dss-whale-swatch i {
  display: inline-block;
  width: 12px;
  height: 12px;
  border-radius: 50%;
}
`

export const dssTerminalCards: readonly GalleryCard[] = [
  {
    id: 'dss-sidebar-session-cards',
    section: 'DSS 终端组件',
    title: '左栏会话数据卡 · SidebarSessionCards',
    keywords: 'sidebar session cost cache context bar 费用 缓存 上下文',
    examples: [
      {
        title: '摘要卡（费用、速度、缓存命中与上下文分段条）',
        kind: 'interactive',
        refs: [],
        evidence: 'apps/dsh/terminal/sidebar-session-cards.tsx & sidebar-session-card-styles.ts（本地终端组件）',
        markup: `<div class="dss-sidebar-session-cards" style="max-width:260px">
  <section class="dss-sc-card dss-sc-summary" aria-label="会话数据">
    <div class="dss-sc-controls">
      <button type="button">CNY</button>
      <button type="button" class="dss-sc-fold" aria-expanded="false">详细</button>
    </div>
    <dl class="dss-sc-costs">
      <div class="dss-sc-amount"><dt>本轮 · 峰<span class="dss-sc-status" data-state="idle"></span></dt><dd><span>¥0.1842</span></dd></div>
      <div class="dss-sc-amount"><dt>会话</dt><dd><span>¥12.4605</span></dd></div>
    </dl>
    <dl class="dss-sc-metrics">
      <div class="dss-sc-metric" data-metric="turns"><dd><span>14 <span class="dss-sc-unit">轮</span></span></dd></div>
      <div class="dss-sc-metric" data-metric="turns"><dd><span>68 <span class="dss-sc-unit">步</span></span></dd></div>
      <div class="dss-sc-metric" data-metric="speed"><dd><span>84.2 <span class="dss-sc-unit">tok/s</span></span></dd></div>
      <div class="dss-sc-metric" data-metric="tokens"><dd><span>1.8M <span class="dss-sc-unit">tok</span></span></dd></div>
    </dl>
    <dl>
      <div class="dss-sc-cache">
        <dt>缓存命中</dt><dd><span>75.3%</span></dd>
        <dd class="dss-sc-row-bar" aria-hidden="true"><div class="dss-sc-bar"><span data-tone="cache" style="inline-size:75.3%"></span></div></dd>
      </div>
      <div class="dss-sc-context">
        <dt>上下文</dt><dd><span>62%</span></dd>
        <dd class="dss-sc-row-bar" aria-hidden="true"><div class="dss-sc-bar"><span data-tone="system" style="inline-size:8%"></span><span data-tone="tools" style="inline-size:14%"></span><span data-tone="messages" style="inline-size:28%"></span><span data-tone="used" style="inline-size:12%"></span></div></dd>
      </div>
    </dl>
  </section>
</div>`
      }
    ]
  },
  {
    id: 'dss-terminal-controls',
    section: 'DSS 终端组件',
    title: '终端开关与分段选择 · TerminalSwitch / ChoiceStrip',
    keywords: 'TerminalSwitch ChoiceStrip 开关 分段 选项',
    examples: [
      {
        title: '设置行开关与分段选择条',
        kind: 'interactive',
        refs: [],
        evidence: 'apps/dsh/terminal/choice-strip.tsx & terminal-styles.ts（本地终端组件）',
        markup: `<div class="dss-terminal-demo">
  <div class="dss-terminal-appearance-toggle">
    <div><strong>轻量模式</strong><span>减弱模糊与持续动效，保留清晰层次。</span></div>
    <label class="dsh-switch"><input type="checkbox" role="switch" aria-label="轻量模式" checked><span class="dsh-switch-track"></span></label>
  </div>
  <div class="dss-choice-strip" role="group" aria-label="显示筛选" data-select-group="dss-filter">
    <button type="button" data-select="all" aria-pressed="true">全部</button>
    <button type="button" data-select="visible" aria-pressed="false">显示</button>
    <button type="button" data-select="hidden" aria-pressed="false">隐藏</button>
  </div>
</div>`
      }
    ]
  },
  {
    id: 'dss-whale-palette',
    section: 'DSS 终端组件',
    title: '探索鲸影主题色板 · ExploreWhalePalette',
    keywords: 'palette accent 鲸影 色板 强调色',
    examples: [
      {
        title: '预设强调色与主题色板',
        kind: 'static',
        refs: [],
        evidence: 'packages/appearance/explore-whale.ts（探索鲸影预设色板）',
        markup: `<div class="dss-terminal-demo">
  <div class="dss-whale-swatches">
    ${exploreWhalePalette.map((item) => `<span class="dss-whale-swatch"><i style="background:${item.accent}"></i><span>${item.name}</span></span>`).join('')}
  </div>
</div>`
      }
    ]
  }
]
