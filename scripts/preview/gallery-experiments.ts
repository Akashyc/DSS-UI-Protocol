import {
  renderLiveshareInventory,
  renderLiveshareOwnerFeedback,
  renderLiveshareOwnerField,
  renderLiveshareOwnerPanel,
  renderLiveshareViewerBanner,
  renderLiveshareViewerBrand,
  renderLiveshareViewerOrigin,
  renderLiveshareViewerSeat,
  renderVoiceDeviceField,
  renderVoiceDownloadProgress,
  renderVoiceDownloadReadout,
  renderVoiceInputActivity,
  renderVoiceInputButton,
  renderVoicePreparation,
  renderVoiceWaveform
} from '../../packages/ui/preview/preview-experiment-surfaces.ts'
import {
  renderForgeChangesFeedback,
  renderForgeDiffCard,
  renderForgeDiffLine,
  renderForgeFileRow,
  renderForgeHeaderButton,
  renderForgePane,
  renderForgeReviewCount,
  renderForgeReviewRing,
  renderForgeReviewSurface,
  renderForgeWorktreeCard,
  renderInspectorBottomShell,
  renderSessionInspectorDetails,
  renderSessionInspectorLog,
  renderStatsDuration,
  renderStatsFeedback,
  renderStatsTable
} from '../../packages/ui/preview/preview-forge-inspect.ts'
import { renderMenu, renderMenuItem } from '../../packages/ui/preview/preview-overlay.ts'
import {
  renderActionCardDescription,
  renderActionCardFeedback,
  renderActionCardFrame,
  renderActionCardProcessRow,
  renderCreationActions,
  renderCreationLocationInput,
  renderCreationRecommendation,
  renderPluginRecommendationCatalog,
  renderPluginRecommendationResult
} from '../../packages/ui/preview/preview-recommendations.ts'
import {
  renderButton,
  renderComposerEditor,
  renderComposerFrame,
  renderCuaApplications,
  renderCuaEmpty,
  renderCuaPermissionCard,
  renderCuaPermissionRow,
  renderInput,
  renderModal,
  renderNativeProgress,
  renderRiskConfirmation,
  renderSegmentedControl,
  renderSegmentedTabs,
  renderSessionImportFields,
  renderSessionImportSummary,
  renderSessionImportWorkspaceButton,
  renderSettingsField,
  renderSwitch,
  renderTranslationServiceField,
  renderTranslationToolbar
} from '../../packages/ui/preview/preview.ts'
import type { GalleryCard, GalleryExample, GalleryMigrationMark, GalleryPack } from './gallery-types.ts'

const files = ['版本清单设置与扩展.md']
const section = '实验功能'
const sample = (
  title: string,
  refs: readonly string[],
  evidence: string,
  markup: string,
  kind: GalleryExample['kind'] = 'interactive',
  migration?: readonly GalleryMigrationMark[]
): GalleryExample => ({
  title,
  refs: refs.map((ref) => `experiment.${ref}`),
  ...(migration ? { migration } : {}),
  evidence: `Windows 随包 0.2.2-rc.5 的离线留存；DSH实验功能映射核对.md:${evidence}`,
  kind,
  markup: `<div class="gallery-exp">${markup}</div>`
})
const card = (id: string, title: string, ...examples: GalleryExample[]): GalleryCard => ({ id: `exp-${id}`, title, section, examples })
// 只在库入口没有属性槽时追加样例私有属性；控件表面仍由库渲染。
const buttonWithAttrs = (props: Parameters<typeof renderButton>[0], attributes: string) => renderButton(props).replace('<button ', `<button ${attributes} `)
const select = (key: string, label: string, current = false) => buttonWithAttrs({ label, small: true }, `data-select="${key}" aria-pressed="${current}"`)
const panel = (key: string, body: string, shown = false) => `<div data-panel="${key}"${shown ? '' : ' hidden'}>${body}</div>`
const variants = (items: readonly (readonly [key: string, label: string, body: string])[]) => `
  <div class="gallery-exp-controls">${renderSegmentedTabs({
    label: '样例状态',
    small: true,
    options: items.map(([key, label], i) => ({ panel: key, label, selected: i === 0 }))
  })}</div>
  ${items.map(([key, , body], i) => panel(key, body, i === 0)).join('')}`
const action = (label: string, resultText: string, variant: Parameters<typeof renderButton>[0]['variant'] = 'outline') =>
  renderButton({ label, resultText, variant, small: true })
const result = '<p class="gallery-exp-muted gallery-exp-result" data-result role="status"></p>'
const open = (key: string, label: string) => buttonWithAttrs({ label }, `data-open="${key}"`)
const close = (label = '关闭', resultText?: string, variant: Parameters<typeof renderButton>[0]['variant'] = 'outline', small = false) =>
  buttonWithAttrs({ label, resultText, variant, small }, 'data-close-dialog')
const dialog = (key: string, title: string, body: string, footer: string) => `
  <dialog class="gallery-exp-dialog" data-dialog="${key}" aria-label="${title}">
    <div class="gallery-exp-dialog-head"><strong>${title}</strong>${close('关闭')}</div>
    <div class="gallery-exp-dialog-body">${body}</div><div class="gallery-exp-dialog-foot">${footer}</div>
  </dialog>`
const muted = (text: string) => `<p class="gallery-exp-muted">${text}</p>`
const error = (text: string) => `<p class="gallery-exp-error" role="alert">${text}</p>`
const dot = '<span class="gallery-exp-dot" aria-hidden="true"></span>'
const wait = (text: string) => `<p class="gallery-exp-muted" role="status">${dot} ${text}</p>`
const split = (text: string) => `<div class="gallery-exp-controls">${text}</div>`
const off = (label: string, variant: Parameters<typeof renderButton>[0]['variant'] = 'outline', small = true) =>
  renderButton({ label, variant, small, disabled: true })
const forgeSearch = (label: string, localFilter: string, placeholder?: string, showIcon = true) =>
  `<label>${label} ${renderInput({ type: 'search', label, localFilter, showIcon, placeholder })}</label>`
const heading = (text: string) => `<div class="gallery-exp-heading">${text}</div>`
const experimentLibrary = (
  ref: string,
  entry: keyof typeof import('../../packages/ui/preview/preview.ts'),
  status: 'library' | 'reuse' = 'library'
): GalleryMigrationMark => ({ ref: `experiment.${ref}`, status, library: { export: entry } })
const ring = (
  count: number,
  total: number,
  label: string
) => `<div class="gallery-exp-forge-meter" role="progressbar" aria-label="文件审阅进度" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${count}" aria-valuetext="已阅 ${count} / ${total} 个文件">
  ${renderForgeReviewRing(count, total)}${renderForgeReviewCount(label, total)}</div>`
const forgeFile = `${renderForgeDiffCard({
  path: 'App.tsx',
  directory: 'src/',
  bodyId: 'forge-app-diff',
  viewedLabel: '将 App.tsx 标为已阅',
  added: 2,
  removed: 1,
  menu: split(`${action('复制路径', '模拟：路径为 src/App.tsx；未访问剪贴板。')}${action('查看原文件', '模拟：原文件未被打开。')}`),
  body: `<details><summary class="dsh-forge-diff-gap"><svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3.5 4.5 2.5-2.5 2.5 2.5m-5 3 2.5 2.5 2.5-2.5"/></svg>1 行未更改</summary>
    ${renderForgeDiffLine('context', 1, 1, "import { EmptyState } from './EmptyState'")}</details>
    ${renderForgeDiffLine('context', 2, 2, 'export function App() {')}
    ${renderForgeDiffLine('del', 3, '', '  return <Panel />')}
    ${renderForgeDiffLine('add', '', 3, '  if (items.length === 0) return <EmptyState />')}
    ${renderForgeDiffLine('add', '', 4, '  return <Panel items={items} />')}
    ${renderForgeDiffLine('context', 4, 5, '}')}`
})}<script>
(() => {
  const file = document.currentScript.previousElementSibling
  const toggle = file.querySelector('.dsh-forge-diff-toggle')
  const body = file.querySelector('.dsh-forge-diff-code')
  toggle.addEventListener('click', () => {
    body.hidden = !body.hidden
    toggle.setAttribute('aria-expanded', String(!body.hidden))
  })
})()
</script>`
const compareOptions = `<option>分支 Branch</option><option>未提交 Uncommitted</option><option>未暂存 Unstaged</option><option>已暂存 Staged</option>`
const fileLayers = '<label>文件层 <select><option>全部</option><option>接口</option><option>实现</option><option>测试</option></select></label>'
const compareFilters = fileLayers + renderSwitch({ label: '隐藏测试文件' })
const viewOptions = `<label>版式 <select><option>单栏</option><option>双栏</option></select></label>
  <label><input type="checkbox"> 自动换行</label><label><input type="checkbox" checked> 侧置文件树</label>`
const changeTools = `${action('全部展开', '模拟：展开差异卡。')}${action('全部折叠', '模拟：折叠差异卡。')}${action('刷新', '模拟：重新读取比较。')}`
const reviewFields = (mode: string, locked = false, own = false) => `${muted('2 条草稿')}
  <label>审阅摘要 <textarea rows="3" placeholder="审阅摘要" ${locked ? 'disabled' : ''}></textarea></label>
  <div class="dsh-forge-verdict" role="group" aria-label="裁决">
    <label><input type="radio" name="gallery-exp-verdict-${mode}" checked ${locked ? 'disabled' : ''}> 仅评论</label>
    <label><input type="radio" name="gallery-exp-verdict-${mode}" ${locked || own ? 'disabled' : ''}> 批准</label>
    <label><input type="radio" name="gallery-exp-verdict-${mode}" ${locked || own ? 'disabled' : ''}> 请求变更</label>
  </div>${own ? muted('自己的请求只能发表评论。') : ''}`

const forge = [
  card(
    'forge-entry',
    'Forge · 会话头与右栏入口',
    sample(
      '会话头图标、Forge 页、Changes 页',
      ['forge.entry'],
      '22；Forge HeaderButton.tsx、ForgeTab.tsx、mount.ts:357–414。发行默认关闭；不模拟 Git 或托管连接。',
      `
      <div class="gallery-exp-controls"><strong>完善示例面板</strong>
        ${panel('entry-closed', renderForgeHeaderButton({ label: '展开 Forge', panel: 'entry-forge', active: false }), true)}
        ${panel('entry-forge', renderForgeHeaderButton({ label: '收起 Forge', panel: 'entry-closed', active: true }))}
        ${panel('entry-changes', renderForgeHeaderButton({ label: '展开 Forge', panel: 'entry-forge', active: false }))}
      </div>
      <div class="gallery-exp-controls" role="group" aria-label="离线右栏页签">${select('entry-closed', '收起 Forge', true)}${select('entry-forge', 'Forge')}${select('entry-changes', 'Changes')}</div>
      ${panel('entry-closed', muted('工作区会话 · 右栏未展开'), true)}
      ${panel('entry-forge', renderForgePane('forge', `<div class="dsh-forge-checkout">${heading('Forge · 当前检出')}<code>feature/gallery</code>${muted('本地有 5 个变更文件')}</div>`))}
      ${panel('entry-changes', renderForgePane('changes', `${heading('Changes · 本地变更')}<code>feature/gallery ← main</code>`))}`,
      'interactive',
      [experimentLibrary('forge.entry', 'renderForgeHeaderButton')]
    ),
    sample(
      '检出、连接与请求概览',
      ['forge.entry'],
      '22；.TMP/dsh-final-experiments.md:9；ForgeTab.tsx、ChangeRequestOverview.tsx。请求的登录／探测与本地工作区分开。',
      variants([
        [
          'checkout',
          '请求概览',
          renderForgePane(
            'forge',
            `<div class="dsh-forge-checkout">${heading('完善示例面板 · #42')}${muted('feature/gallery → main')}
        <details><summary>检查 · 2 通过，1 等待</summary><ul><li>构建 · 通过</li><li>样式 · 通过</li><li>集成 · 等待</li></ul></details>
        <details><summary>评审</summary>${forgeSearch('搜索评审人', 'forge-reviewers')}
          <p data-filter-item="forge-reviewers" data-filter-text="林青">圆形缺图替代 · 林青 · 等待</p>
          <p data-filter-item="forge-reviewers" data-filter-text="周原">周原 · 已通过</p>
          <p class="gallery-exp-muted" data-filter-empty="forge-reviewers" hidden>没有匹配的评审人。</p></details></div>`
          )
        ],
        ['loading', '初载', wait('检查当前检出…')],
        ['offline', '断连', `${muted('未连接。')}${action('重试', '模拟：重新检查连接。')}`],
        ['none', '无检出', muted('当前会话没有检出。')],
        ['check-error', '探测失败', muted('无法检查当前检出。')],
        ['path', '位置缺失', muted('找不到检出位置。')],
        ['auth', '托管登录', `${muted('登录后可查看托管请求。')}${action('登录', '模拟：未打开登录窗口。')}`]
      ]) + result,
      'interactive',
      [experimentLibrary('forge.entry', 'renderForgePane')]
    )
  ),
  card(
    'forge-changes',
    'Forge · 比较与文件导航',
    sample(
      '本地／请求对比、文件层和窄栏 More',
      ['forge.compare-controls'],
      '23；ChangesTab.tsx:1159–1258、ReviewControls.tsx:54–145；.TMP/dsh-final-experiments.md:10。文件及读数均为固定样本。',
      variants([
        [
          'local',
          '本地比较',
          renderForgePane(
            'changes',
            `${split(`<label>比较方式 <select>${compareOptions}</select></label>
        <details><summary>基准 · main</summary>${forgeSearch('搜索分支', 'forge-branches')}
          ${split(`<span data-filter-item="forge-branches">${action('main', '模拟：基准为 main。')}</span>
            <span data-filter-item="forge-branches">${action('release', '模拟：基准为 release。')}</span>`)}
          <p class="gallery-exp-muted" data-filter-empty="forge-branches" hidden>没有匹配的分支。</p></details>
        <details><summary>提交范围</summary><label><input type="checkbox"> a12 · 调整面板</label><label><input type="checkbox"> b34 · 更新样式</label></details>`)}
        ${split(compareFilters + viewOptions + changeTools)}<span class="dsh-forge-added">+42</span> <span class="dsh-forge-removed">−11</span>`
          )
        ],
        [
          'request',
          '请求比较',
          renderForgePane(
            'changes',
            `${heading('#42 · 完善示例面板')}${split(`<details><summary>提交范围 · 完整请求</summary><p>${action('完整请求', '模拟：选中完整请求。')}${action('仅 a12', '模拟：选中单个提交；该分支不可提交审阅。')}</p></details>
        ${action('提交审阅', '模拟：可转到提交审阅用点。')}`)}${split(compareFilters + viewOptions + changeTools)}`
          )
        ],
        ['partial', '部分提交', renderForgePane('changes', `${heading('#42 · 仅 a12')}${off('提交审阅')}${muted('查看部分提交时不可提交审阅。')}`)],
        [
          'narrow',
          '窄栏',
          `<div class="gallery-exp-narrow">${renderForgePane(
            'changes',
            split(`${fileLayers}
        <details><summary>More</summary>${split(`${viewOptions + changeTools}<label><input type="checkbox"> 隐藏测试文件</label>`)}</details>`)
          )}</div>`
        ]
      ]) + result,
      'interactive',
      [experimentLibrary('forge.compare-controls', 'renderForgePane')]
    ),
    sample(
      '侧树／文件跳转、当前行和线程计数',
      ['forge.file-navigation'],
      '24；ChangedFiles.tsx:31–145、FileTreePane.tsx:24–85。侧树仅本用点；按路径实时筛选固定文件，不读取工作区。',
      `
      <div class="gallery-exp-split"><div class="gallery-exp-tree" aria-label="变更文件树">${renderForgePane(
        'files',
        `
        ${forgeSearch('搜索文件', 'forge-files', '按路径筛选', false)}
        <details open><summary>src</summary>
          <div data-filter-item="forge-files" data-filter-text="src/App.tsx">${renderForgeFileRow({ panel: 'app', label: 'App.tsx', threads: 2, current: true })}</div>
          <div data-filter-item="forge-files" data-filter-text="src/app.css">${renderForgeFileRow({ panel: 'css', label: 'app.css' })}</div>
          <details open><summary>tests</summary>
            <div data-filter-item="forge-files" data-filter-text="src/tests/App.test.ts">${renderForgeFileRow({ panel: 'test', label: 'App.test.ts', threads: 1 })}</div></details></details>
        <details><summary>文件跳转</summary><div data-filter-item="forge-files" data-filter-text="src/app.css">${renderForgeFileRow({ panel: 'css', label: 'src/app.css' })}</div></details>
        <p class="gallery-exp-muted" data-filter-empty="forge-files" hidden>没有匹配的文件。</p>`
      )}
      </div><div>${panel('app', '<code>src/App.tsx</code>', true)}${panel('css', '<code>src/app.css</code>')}
        ${panel('test', '<code>src/tests/App.test.ts</code>')}</div></div>`,
      'interactive',
      [experimentLibrary('forge.file-navigation', 'renderForgeFileRow')]
    )
  ),
  card(
    'forge-diff',
    'Forge · 差异卡、反馈与已阅计量',
    sample(
      '差异头、已阅和专用正文分支',
      ['forge.diff-card'],
      '25；DiffFile.tsx:409–450,474–505,573–615、ChangesTab.module.css:396–567,584–695,731–766。独立 Forge 文件头、上下文折叠条及合成单栏行；不冒充通用 Diff。',
      `
      ${forgeFile}
      ${renderForgeDiffCard({ path: 'assets/logo.png', summary: '新建', open: true, body: '<p>二进制文件，差异不可显示。</p>' })}
      ${renderForgeDiffCard({ path: 'old/large.ts → src/large.ts', summary: '改名', open: true, body: '<p>文件过长，差异未呈现。</p>' })}
      <div class="dsh-forge-diff-card dsh-forge-diff-branch"><label><input type="checkbox" checked disabled> 已阅 · 保存中</label>
        ${renderForgeDiffCard({ path: 'src/archive.ts', summary: '已阅折叠', body: '<p>取消折叠只更改样例。</p>' })}</div>
      ${renderForgeDiffCard({ path: 'src/config.ts', summary: '自上次审阅后有变化', open: true, body: '<label><input type="checkbox"> 重新标为已阅</label>' })}
      <div class="gallery-exp-muted"><code>old/theme.css</code> · 删除　<code>draft.md</code> · 未跟踪</div>${result}`,
      'interactive',
      [experimentLibrary('forge.diff-card', 'renderForgeDiffCard')]
    ),
    sample(
      '初载、连接中断、读取失败、没有变更与过滤无结果',
      ['forge.changes-feedback'],
      '26；ChangesTab.tsx:1068–1098。使用居中次级文字；初载点不是进度。',
      variants([
        ['load', '初载', renderForgeChangesFeedback(wait('正在读取差异…'))],
        ['disconnect', '断连', renderForgeChangesFeedback(`${muted('连接已断开。')}${action('重试', '模拟：重新连接。')}`)],
        [
          'read-failed',
          '读取失败',
          renderForgeChangesFeedback(
            `${muted('无法读取所选基准的差异。')}${split(`${action('改用默认基准', '模拟：选用默认基准。')}${action('在浏览器中查看', '模拟：未打开浏览器。')}`)}`
          )
        ],
        ['empty', '没有变更', renderForgeChangesFeedback('此范围没有变更文件。')],
        ['filtered', '过滤无结果', renderForgeChangesFeedback('没有文件符合当前过滤。')]
      ]) + result,
      'interactive',
      [experimentLibrary('forge.changes-feedback', 'renderForgeChangesFeedback')]
    ),
    sample(
      '14px SVG 已阅弧与宽／窄读数',
      ['forge.review-ring', 'forge.review-count'],
      '27；ReviewControls.tsx:162–189、ReviewControls.module.css:121–162。沿用旧样例的圆尺寸及弧结构；零总量两者不挂。',
      variants([
        ['partial', '宽 · 部分已阅', ring(3, 5, '已阅 3 / 5 个文件')],
        ['compact', '窄 · 部分已阅', ring(3, 5, '3 / 5')],
        ['start', '尚未审阅', ring(0, 5, '已阅 0 / 5 个文件')],
        ['complete', '全部已阅', ring(5, 5, '已阅 5 / 5 个文件')],
        ['none', '总数为零', muted('没有可计量的文件。')]
      ]),
      'interactive',
      [experimentLibrary('forge.review-ring', 'renderForgeReviewRing'), experimentLibrary('forge.review-count', 'renderForgeReviewCount')]
    )
  ),
  card(
    'forge-review',
    'Forge · 评注、审阅提交及工作树',
    sample(
      '行内评注、会话草稿与线程',
      ['forge.comment-thread'],
      '28；ReviewComposer.tsx:78–128、ReviewThreads.tsx、ThreadList.tsx；.TMP/dsh-final-experiments.md:12。选定提交时无托管侧发布座。',
      `
      <details open><summary>src/App.tsx · 第 24 行 · 2 条评注</summary>
        ${renderForgeReviewSurface(
          'editor',
          '<label>评注 <textarea class="dsh-forge-review-input" rows="2" placeholder="写下评注">建议保留空状态提示。</textarea></label>',
          `${action('取消', '模拟：取消编辑。', 'ghost')}${action('加入会话输入', '模拟：评注加入会话草稿。')}${action('排入评审', '模拟：评注排队。', 'primary')}${action('直接发布', '模拟：未发送评注。', 'primary')}`
        )}
        ${renderForgeReviewSurface('thread', '<strong>林青 · 行 24</strong><p>没有数据时，建议保留说明。</p><details><summary>1 条回复</summary><p>周原：已补空态文案。</p></details>')}
      </details>${renderForgeReviewSurface('editor', '<label>空白评注 <textarea class="dsh-forge-review-input" rows="2" placeholder="写下评注"></textarea></label>', off('发布', 'primary'))}
      ${muted('仅查看特定提交：没有托管侧评注动作。')}${error('无法读取此文件的线程。')}${result}`,
      'interactive',
      [experimentLibrary('forge.comment-thread', 'renderForgeReviewSurface')]
    ),
    sample(
      '草稿、裁决、提交受阻与放弃确认',
      ['forge.review-submit'],
      '28；SubmitReview.tsx:43–91、SubmitReview.module.css:4–24。用同一提交对话框的状态按钮重现各分支；不发布。',
      `
      ${open('forge-submit', '打开提交审阅')}${result}
      ${renderModal({
        name: 'forge-submit',
        title: '提交审阅',
        classes: 'dsh-forge-submit',
        body: variants([
          [
            'ready',
            '可提交',
            `${reviewFields('ready')}${split(`${buttonWithAttrs({ label: '放弃草稿' }, 'data-select="discard" aria-pressed="false"')}${close('提交审阅', '模拟：已提交；未发送评审。', 'primary')}`)}`
          ],
          ['own', '自己的请求', `${reviewFields('own', false, true)}${close('仅提交评论', '模拟：已提交评论。', 'primary')}`],
          ['pending', '忙碌', `${reviewFields('busy', true)}${off('正在提交…', 'primary', false)}`],
          ['blocked', '受阻', `${reviewFields('blocked')}${error('请求存在待发布审阅，浏览器草稿暂不能并入。')}${off('提交审阅', 'primary', false)}`],
          ['failed', '失败', `${reviewFields('failed')}${error('提交评审失败。')}${select('ready', '返回重试')}`],
          [
            'uncertain',
            '结果未定',
            `${reviewFields('uncertain', true)}${error('无法确认上一次提交结果。')}${split(`${action('核对', '模拟：检查提交结果。')}${action('确认重试', '模拟：重试未发送。')}`)}${off('提交审阅', 'primary', false)}`
          ],
          [
            'discard',
            '放弃确认',
            `<div class="dsh-forge-discard">${muted('确定放弃 2 条审阅草稿吗？')}${split(`${select('ready', '返回审阅')}${close('确认放弃', '模拟：已放弃草稿。', 'primary', true)}`)}</div>`
          ]
        ]),
        actions: close('取消')
      })}`,
      'interactive',
      [experimentLibrary('forge.review-submit', 'renderModal', 'reuse')]
    ),
    sample(
      '创建／恢复的等待、运行、完成、失败和明细',
      ['forge.worktree-steps', 'forge.worktree-error'],
      '29；WorktreeProgress.tsx:65–157,215–280。步骤独立于已阅 SVG；不创建检出、不执行终端。',
      variants([
        [
          'create',
          '创建工作树',
          renderForgeWorktreeCard({
            title: '创建工作树',
            steps: [
              { state: 'done', text: '已完成 · 准备分支' },
              { state: 'running', text: '进行中 · 创建检出' },
              { state: 'waiting', text: '等待 · 初始化会话' }
            ],
            actions: action('取消', '模拟：取消创建。')
          })
        ],
        [
          'recover',
          '恢复失败',
          renderForgeWorktreeCard({
            title: '恢复工作树',
            note: '需要恢复原检出。',
            error: '示例位置已被占用。',
            steps: [
              { state: 'done', text: '已完成 · 定位工作树' },
              { state: 'failed', text: '失败 · 恢复检出' }
            ],
            actions: split(`${select('recovering', '重试')}${action('取消', '模拟：停止恢复。')}`)
          })
        ],
        [
          'recovering',
          '恢复中',
          renderForgeWorktreeCard({
            title: '恢复工作树',
            steps: [
              { state: 'done', text: '已完成 · 定位工作树' },
              { state: 'running', text: '正在恢复检出' }
            ],
            actions: select('done', '查看完成状态')
          })
        ],
        [
          'done',
          '恢复完成',
          renderForgeWorktreeCard({
            title: '恢复工作树',
            steps: [
              { state: 'done', text: '已完成 · 定位工作树' },
              { state: 'done', text: '已完成 · 恢复检出' }
            ]
          })
        ]
      ]) + result,
      'interactive',
      [experimentLibrary('forge.worktree-steps', 'renderForgeWorktreeCard'), experimentLibrary('forge.worktree-error', 'renderForgeWorktreeCard')]
    )
  )
]

const voiceCancel = renderVoiceInputButton({ kind: 'cancel', label: '取消', attributes: 'data-select="idle"' })
const voiceRetry = renderVoiceInputButton({ kind: 'retry', label: '重新录音', attributes: 'data-select="record"' })
const voiceFeedback = (message: string, end = '', indicator = '', start = voiceCancel) => renderVoiceInputActivity({ start, message, indicator, end })
const voiceModelTitle = '准备语音模型'
const voiceWaveform = renderVoiceWaveform('示例录音波形', [2, 4, 6, 9, 4, 1, 5, 9, 2, 5, 6, 2, 7, 5, 2, 4, 9, 5, 2, 8, 5, 2, 3, 1, 2])
const voice = [
  card(
    'voice-input',
    '语音 · 输入、录音与插入',
    sample(
      '麦克风紧凑按钮、展开行和转写反馈',
      ['voice.input-seat', 'voice.waveform', 'voice.input-feedback'],
      '37–38；VoiceInput.tsx:64–182、Waveform.tsx:29–31；.TMP/dsh-final-experiments.md:16–17。录音由固定 SVG 表示；不请求许可、麦克风或音频。',
      variants([
        [
          'idle',
          '紧凑',
          `${split(
            renderVoiceInputButton({ kind: 'trigger', label: '模拟录音', attributes: 'data-select="record"' }) + open('voice-setup', '未准备时的入口')
          )}${muted('就绪／待机时可开始。')}`
        ],
        ['locked', '输入锁定', renderVoiceInputButton({ kind: 'trigger', label: '语音输入', disabled: true })],
        ['waking', '唤醒等待', voiceFeedback('正在唤醒语音服务…', '', dot)],
        [
          'record',
          '录音',
          renderVoiceInputActivity({
            start: voiceCancel,
            waveform: voiceWaveform,
            end: renderVoiceInputButton({ kind: 'stop', label: '停止录音', attributes: 'data-select="transcribe"' })
          })
        ],
        ['transcribe', '转写', voiceFeedback('正在转写…', '', dot)],
        ['oversized', '录音过长', voiceFeedback('录音过长。', voiceRetry)],
        ['no-text', '无结果', voiceFeedback('未识别到可插入的文字。', voiceRetry)],
        ['failed', '失败', voiceFeedback('转写失败。', voiceRetry)],
        [
          'conflict',
          '插入冲突',
          `${voiceFeedback(
            '录音期间输入框内容已变化。',
            select('insert', '手动插入'),
            '',
            renderVoiceInputButton({ kind: 'cancel', label: '丢弃', attributes: 'data-select="idle"' })
          )}<p>请整理示例笔记。</p>`
        ],
        [
          'insert',
          '插入样例',
          `<p>会话输入</p>${renderComposerFrame({ draft: renderComposerEditor({ label: '会话输入', value: '已有草稿。请整理示例笔记。' }) })}`
        ]
      ]) +
        dialog(
          'voice-setup',
          '语音输入不可用',
          muted('尚未准备语音模型。') + result,
          close('取消') + action('查看插件详情', '模拟：有导航时可查看详情；未打开新窗口。')
        ),
      'interactive',
      [
        { ref: 'experiment.voice.input-seat', status: 'library', library: { export: 'renderVoiceInputButton' } },
        { ref: 'experiment.voice.waveform', status: 'library', library: { export: 'renderVoiceWaveform' } },
        { ref: 'experiment.voice.input-feedback', status: 'library', library: { export: 'renderVoiceInputActivity' } }
      ]
    )
  ),
  card(
    'voice-setup',
    '语音 · 设备与模型准备',
    sample(
      '设备选择、不可用项及音量格',
      ['voice.device-list'],
      '39；MicrophonePicker.tsx:17–32,120–140；选择与音量为固定样本，不枚举系统设备。',
      variants([
        [
          'ready',
          '有设备',
          renderVoiceDeviceField({
            id: 'voice-device-ready',
            label: '麦克风',
            options: [{ label: '系统默认' }, { label: '示例 USB 麦克风' }, { label: '示例设备 · 不可用', disabled: true }],
            meter: { label: '固定示例音量：3 格，共 8 格', active: 3 }
          })
        ],
        ['missing', '不可用', renderVoiceDeviceField({ id: 'voice-device-missing', label: '麦克风', options: [{ label: '未找到可用设备' }], disabled: true })],
        [
          'failed',
          '设备错误',
          renderVoiceDeviceField({ id: 'voice-device-failed', label: '麦克风', options: [{ label: '系统默认' }], disabled: true, error: '无法读取示例设备。' })
        ]
      ]),
      'interactive',
      [{ ref: 'experiment.voice.device-list', status: 'library', library: { export: 'renderVoiceDeviceField' } }]
    ),
    sample(
      '原生模型下载进度与两种读数',
      ['voice.download-progress', 'voice.download-readout'],
      '40；PreparationCard.tsx:15–41,73–105、VoiceInput.module.css:12–28。已知挂原生 progress，未知只显示已下载量；不下载、未验证各端绘制。',
      variants([
        [
          'known',
          '总量已知',
          renderVoicePreparation({
            title: voiceModelTitle,
            content: renderVoiceDownloadReadout('12.0 / 20.0 MB · 60%') + renderVoiceDownloadProgress('模型下载', 12, 20)
          })
        ],
        ['unknown', '总量未知', renderVoicePreparation({ title: voiceModelTitle, content: renderVoiceDownloadReadout('12.0 MB') })],
        ['failed', '准备失败', renderVoicePreparation({ title: voiceModelTitle, error: '模型准备失败。', actions: select('known', '重试') })]
      ]),
      'interactive',
      [
        { ref: 'experiment.voice.download-progress', status: 'library', library: { export: 'renderVoiceDownloadProgress' } },
        { ref: 'experiment.voice.download-readout', status: 'library', library: { export: 'renderVoiceDownloadReadout' } }
      ]
    )
  )
]

const shareDraft = (disabled = false) => renderLiveshareOwnerField({ label: 'Relay 地址', placeholder: '未设置地址', value: 'relay.example.invalid', disabled })
const shareFields = `<fieldset><legend>分享配置</legend><label>访问对象 <select><option>仅已验证的观看者</option><option>持有链接的观看者</option></select></label>
  <label><input type="checkbox" checked> 允许查看会话</label><label><input type="checkbox"> 允许发送消息</label></fieldset>`
const ownerHint = (text: string) => renderLiveshareOwnerFeedback(text, 'hint')
const ownerError = (text: string) => renderLiveshareOwnerFeedback(text, 'error')
const shareCreateButton = (label = '创建分享') => renderButton({ label, variant: 'primary', disabled: true })
const shareCreateStates = [
  ['unset', '条件不足', renderLiveshareOwnerField({ label: 'Relay 地址', placeholder: '未设置地址' }) + ownerHint('请先保存地址。'), shareCreateButton()],
  ['draft', '未保存', shareDraft() + ownerHint('Relay 地址有未保存的改动。') + select('testing', '保存并检测'), shareCreateButton()],
  ['testing', '检测中', shareDraft(true) + renderLiveshareOwnerFeedback('正在检测连接…', 'testing'), shareCreateButton('正在检测…')],
  [
    'identity',
    '待验证',
    shareDraft() + renderLiveshareOwnerFeedback('连接正常；尚未验证所有者身份。', 'warning') + select('ready', '模拟完成验证'),
    shareCreateButton()
  ],
  [
    'ready',
    '可以创建',
    shareDraft() +
      renderLiveshareOwnerFeedback('连接正常', 'success') +
      split(renderLiveshareOwnerFeedback('示例所有者', 'identity') + select('identity', '重新验证')) +
      shareFields,
    buttonWithAttrs({ label: '创建分享', variant: 'primary' }, 'data-select="creating"')
  ],
  ['creating', '创建中', shareDraft(true) + renderLiveshareOwnerFeedback('已验证 · 示例所有者', 'identity'), shareCreateButton('正在创建…')],
  ['failed', '连接失败', shareDraft() + ownerError('无法连接 Relay。') + select('testing', '重试检测'), shareCreateButton()],
  ['blocked', '身份阻止', shareDraft() + renderLiveshareOwnerFeedback('当前账户不能创建分享。', 'warning'), shareCreateButton()]
] as const
const shareOwnerModal = (name: string, title: string, body: string, footer: string, closeLabel: string) =>
  renderModal({
    name,
    title,
    classes: 'dsh-liveshare-owner',
    headless: renderLiveshareOwnerPanel({ title, sessionTitle: '会话：完善示例面板', closeLabel, body, footer })
  })
const shareInventory = renderLiveshareInventory(
  ['完善示例面板', '前期记录'].map((title, index) => ({
    title,
    online: index === 0,
    status: index === 0 ? '在线' : '离线',
    actions:
      renderButton({ label: '管理', variant: 'outline', small: true, resultText: '模拟：未打开会话。' }) +
      buttonWithAttrs({ label: '取消分享', variant: 'ghost', small: true }, 'data-open="share-stop"')
  }))
)
const shareModalClose = `<button type="button" class="dsh-modal-close" data-close-dialog aria-label="完成">
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-linecap="round" aria-hidden="true"><path d="m4 4 8 8m0-8-8 8"/></svg></button>`
const shareStopModal = renderRiskConfirmation({
  name: 'share-stop',
  title: '停止分享？',
  description: '已发布的链接会立即失效，正在查看的人将无法继续访问。',
  acknowledgement: '我明白已发布的链接会立即失效',
  gate: true,
  actions:
    buttonWithAttrs({ label: '取消' }, 'data-close-dialog autofocus').replace('dsh-button-outline', 'dsh-button-outline dsh-risk-cancel') +
    buttonWithAttrs({ label: '停止分享', variant: 'primary', disabled: true }, 'data-confirm').replace(
      'dsh-button-primary',
      'dsh-button-primary dsh-risk-confirm'
    )
})
  .replace('aria-label="停止分享？"', 'aria-labelledby="share-stop-title" aria-describedby="share-stop-description"')
  .replace('<h2 ', '<h2 id="share-stop-title" ')
  .replace('<p>', '<p id="share-stop-description">')
  .replace('aria-label="关闭弹层"', 'aria-label="完成"')
// 样例内只模拟停止结果；通用预览脚本仍负责打开弹层、取消和勾选门控。
const shareStopDemo = `<script>
(() => {
  const demo = document.currentScript.closest('[data-demo]')
  const manager = demo.querySelector('[data-dialog="share-manage"]')
  const risk = demo.querySelector('[data-dialog="share-stop"]')
  const ack = risk.querySelector('[data-gate]')
  const confirm = risk.querySelector('[data-confirm]')
  const outcome = manager.querySelector('[data-share-stop-outcome]')
  const error = manager.querySelector('[data-share-stop-error]')
  let row
  let busy = false
  manager.addEventListener('click', event => {
    const trigger = event.target.closest('[data-open="share-stop"]')
    if (trigger) row = trigger.closest('li')
  })
  confirm.addEventListener('click', () => {
    if (busy || !row || !ack.checked) return
    const targetRow = row
    const fail = outcome.value === 'failure'
    outcome.value = 'success'
    error.hidden = true
    busy = true
    ack.disabled = confirm.disabled = true
    confirm.setAttribute('aria-busy', 'true')
    setTimeout(() => {
      busy = false
      ack.disabled = false
      confirm.disabled = !ack.checked
      confirm.removeAttribute('aria-busy')
      if (fail) {
        error.hidden = false
        if (risk.open && !confirm.disabled) confirm.focus({ preventScroll: true })
        return
      }
      if (risk.open && row === targetRow) risk.close()
      const list = targetRow.parentElement
      targetRow.remove()
      if (row === targetRow) row = undefined
      manager.querySelector('[data-share-stop-empty]').hidden = list.children.length !== 0
      if (manager.open && !risk.open) manager.querySelector('[data-share-manage-done]').focus({ preventScroll: true })
    }, 800)
  })
})()
</script>`
const banner = (text: string, detail = '', label = '', feedback = '') => `<div class="gallery-exp-view-canvas">
  ${renderLiveshareViewerBanner(text, detail, label ? action(label, feedback) : '')}</div>`
const viewerPermission = renderLiveshareViewerSeat({ kind: 'permission', value: '权限', note: '只读' })
const liveshare = [
  card(
    'liveshare-owner',
    'Liveshare · 所有者创建和编辑',
    sample(
      '自有头部／正文／底部与创建条件',
      ['liveshare.owner-layout', 'liveshare.owner-draft', 'liveshare.owner-submit'],
      '48–50；ShareDialog.tsx:206–377、ShareDialog.module.css:1–85,89–156,185–221。访问配置只作字段演示，不验证身份或连接。',
      `
        ${open('share-create', '打开创建面板')}${result}
        ${shareOwnerModal(
          'share-create',
          '创建 Liveshare',
          variants(shareCreateStates.map(([key, label, body]) => [key, label, body] as const)),
          close('取消') + shareCreateStates.map(([key, , , submit], index) => panel(key, submit, index === 0)).join(''),
          '取消'
        )}`,
      'interactive',
      [
        { ref: 'experiment.liveshare.owner-layout', status: 'library', library: { export: 'renderLiveshareOwnerPanel' } },
        { ref: 'experiment.liveshare.owner-draft', status: 'library', library: { export: 'renderLiveshareOwnerFeedback' } },
        { ref: 'experiment.liveshare.owner-submit', status: 'reuse', library: { export: 'renderButton' } }
      ]
    ),
    sample(
      '编辑、未保存与只读链接的复制反馈',
      ['liveshare.owner-layout', 'liveshare.owner-draft', 'liveshare.owner-link'],
      '48–49；ShareDialog.tsx:243–344,359–374；ShareEditPanel.tsx:436–488。复制只切文案，不访问剪贴板。',
      `
        ${open('share-edit', '打开编辑面板')}${result}
        ${shareOwnerModal(
          'share-edit',
          '编辑 Liveshare',
          `${shareDraft()}${renderLiveshareOwnerField({
            label: '分享链接',
            value: 'https://example.invalid/share/sample',
            readOnly: true,
            actions: variants([
              ['copy', '复制', select('copied', '复制链接')],
              ['copied', '已复制反馈', select('copy', '已复制（模拟）')]
            ])
          })}${ownerHint('示例链接仅可选择；复制反馈不访问剪贴板。')}${shareFields}
          <details><summary>未保存退出提示</summary>${renderLiveshareOwnerFeedback('再次关闭将放弃更改。', 'warning')}
            ${close('放弃并关闭', '模拟：未保存改动。')}</details>`,
          ownerHint('权限有未保存的改动。') + close('完成') + close('保存权限', '模拟：已保存编辑；未修改任何权限。'),
          '完成'
        )}`,
      'interactive',
      [
        { ref: 'experiment.liveshare.owner-layout', status: 'library', library: { export: 'renderLiveshareOwnerPanel' } },
        { ref: 'experiment.liveshare.owner-draft', status: 'library', library: { export: 'renderLiveshareOwnerFeedback' } },
        { ref: 'experiment.liveshare.owner-link', status: 'library', library: { export: 'renderLiveshareOwnerField' } }
      ]
    )
  ),
  card(
    'liveshare-manage',
    'Liveshare · 所有者管理与停止',
    sample(
      '管理库存及勾选式停止确认',
      ['liveshare.owner-inventory', 'liveshare.stop-feedback'],
      '51；ManageSharesDialog.tsx:27–135、ShareDialog.module.css:3–18,239–295,312–332。共用风险确认；忙时锁定，成功移除示例条目，失败写回管理正文并保留确认层。',
      `
        ${open('share-manage', '管理分享')}
        <dialog class="dsh-modal dsh-liveshare-manager" data-dialog="share-manage" aria-labelledby="share-manage-title">
          <div class="dsh-modal-content"><header class="dsh-modal-header"><h2 class="dsh-modal-title" id="share-manage-title">分享管理</h2>${shareModalClose}</header>
            <div class="dsh-modal-body">${ownerHint('查看每个分享的在线状态与访问范围。')}
              <div class="gallery-exp-controls" data-demo-controls role="group" aria-label="分享管理演示状态">
                ${select('inventory', '在线／离线', true)}${select('loading', '加载')}${select('empty', '空')}${select('failed', '读取失败')}
                <label>下次停止结果 <select data-share-stop-outcome><option value="success">成功</option><option value="failure">失败（一次）</option></select></label>
              </div>
              ${panel('inventory', shareInventory + renderLiveshareOwnerFeedback('还没有分享出去的会话。', 'hint', 'data-share-stop-empty hidden'), true)}
              ${panel('loading', ownerHint('正在加载分享…'))}${panel('empty', ownerHint('还没有分享出去的会话。'))}
              ${panel('failed', ownerError('无法获取分享列表，显示的是最后一次已知状态。'))}
              ${renderLiveshareOwnerFeedback('停止分享失败，请稍后重试。', 'error', 'data-share-stop-error hidden')}${result}
            </div></div>
          <footer class="dsh-modal-footer">${buttonWithAttrs({ label: '完成', variant: 'primary' }, 'data-close-dialog data-share-manage-done')}</footer>
        </dialog>${shareStopModal}${shareStopDemo}`,
      'interactive',
      [
        { ref: 'experiment.liveshare.owner-inventory', status: 'library', library: { export: 'renderLiveshareInventory' } },
        {
          ref: 'experiment.liveshare.stop-feedback',
          status: 'host',
          evidence: 'DSH实验功能映射核对.md:51；ManageSharesDialog.tsx:50–65,119–134。',
          reason: '失败文案在库的管理正文呈现；真实停止、风险确认叠层、勾选门控与焦点由宿主负责，未验证。'
        }
      ]
    )
  ),
  card(
    'liveshare-viewer',
    'Liveshare · 观看页横幅、品牌与控件',
    sample(
      '独立观看页的连接、重试及就绪留白',
      ['liveshare.viewer-banner'],
      '52；viewer-status-banner.ts:32–67,87–151 及同名 CSS。只画样例画布内横幅；真正横幅固定在独立观看文档，且就绪不显示。按钮不联网或开窗口。',
      variants([
        ['connect', '连接中', banner('正在连接到共享会话…')],
        ['retry', '离线', banner('连接已断开', '你处于离线状态。', '重试', '模拟：请求重新连接。')],
        ['invalid', '无效', banner('分享链接无效', '', '前往目录', '模拟：未打开目录。')],
        ['ended', '已停止', banner('所有者已停止分享', '', '前往目录', '模拟：未打开目录。')],
        ['expired', '已过期', banner('分享已过期', '', '前往目录', '模拟：未打开目录。')],
        ['auth', '登录失效', banner('登录已失效', '', '重新登录', '模拟：未打开登录窗口。')],
        ['unavailable', '服务不可用', banner('服务暂不可用', '', '重载', '模拟：未重新加载页面。')],
        ['ready', '就绪', '<div class="gallery-exp-view-canvas">共享会话内容占位</div>']
      ]) + result,
      'interactive',
      [{ ref: 'experiment.liveshare.viewer-banner', status: 'library', library: { export: 'renderLiveshareViewerBanner' } }]
    ),
    sample(
      '观看模型／权限座与来源标记',
      ['liveshare.viewer-model', 'liveshare.viewer-brand'],
      '53；viewer-model.tsx:174–210、viewer-permission.tsx:43–89、viewer-seat.tsx:46–76、viewer-brand.tsx:56–117、user-origin.tsx:45–93。' +
        '随包两个座位均只读；按钮仅演示通用座位的条件外观。来源为合成标记，不复刻访客消息。',
      `
        <div class="gallery-exp-view-body">${renderLiveshareViewerBrand('Liveshare', '所有者 · 示例所有者', '示例版本')}
          ${renderLiveshareViewerOrigin('共享会话来源 · 合成示例')}</div>
        ${variants([
          [
            'pick',
            '可选模型（仅条件外观）',
            split(
              renderLiveshareViewerSeat({
                kind: 'model',
                value: 'DeepSeek V4',
                note: '共享模型',
                attributes: 'data-open="viewer-model"'
              }) + viewerPermission
            )
          ],
          ['readonly', '只读模型', split(renderLiveshareViewerSeat({ kind: 'model', value: 'DeepSeek V4', note: '只读模型' }) + viewerPermission)],
          ['unknown', '权限未确认', renderLiveshareViewerSeat({ kind: 'permission', value: '权限尚未确认' }) + muted('共享路径或会话输入不可用。')]
        ])}${result}
        ${dialog(
          'viewer-model',
          '模型',
          `<label>离线模型外观 <select><option>DeepSeek V4</option><option>示例推理模型</option></select></label>`,
          close('应用', '模拟：未切换会话模型。')
        )}`,
      'interactive',
      [
        { ref: 'experiment.liveshare.viewer-model', status: 'library', library: { export: 'renderLiveshareViewerSeat' } },
        { ref: 'experiment.liveshare.viewer-brand', status: 'library', library: { export: 'renderLiveshareViewerBrand' } }
      ]
    )
  )
]

const logRows = (
  chat = false
) => `<div class="dsh-session-inspector-scroll"><table class="dsh-session-inspector-table" aria-label="${chat ? 'Chat group' : 'Raw log'}">
  <thead><tr><th scope="col">${chat ? '组' : 'ID'}</th><th scope="col">事件</th><th scope="col">摘要</th></tr></thead><tbody>
  <tr><td>${chat ? '回合 #3' : '17'}</td><td>user</td><td>整理示例笔记</td></tr>
  <tr class="dsh-session-inspector-current"><td>18</td><td><button type="button" data-open="${chat ? 'chat-detail' : 'raw-detail'}">message</button></td><td>已选 · 文本输出</td></tr>
  <tr><td>19</td><td>tool</td><td>已完成</td></tr></tbody></table></div>`
const statsDetails = `
  <details><summary>工具失败 · 查看步骤详情</summary><div class="dsh-stats-tool-detail">${heading('工具：示例记录读取')}
    ${variants([
      ['pretty', '格式化', '<p class="dsh-stats-answer">读取失败：没有找到示例笔记。</p>'],
      ['raw', '原始', '<pre class="dsh-stats-answer">{"result":"not found","source":"sample"}</pre>']
    ])}
    <details><summary>图片预览状态</summary><div class="gallery-exp-skeleton" aria-label="缩略图加载"></div>${muted('示例缩略图加载失败。')}</details>
    ${action('复制详情', '模拟：已复制反馈；未访问剪贴板。')}${result}</div></details>`
const statsTable = renderStatsTable({
  label: 'Statistics',
  headers: ['范围', '提示／动作', '用量', '耗时'],
  rows: `<tr><th scope="row">回合 3</th><td>整理示例笔记</td><td>1,280</td><td>${renderStatsDuration('3.6 秒：首字、生成、工具、其他四段', [1, 2, 1, 1])}3.6 s</td></tr>
    <tr class="dsh-stats-error"><th scope="row">步骤 2</th><td><span class="dsh-stats-error-badge">工具失败</span></td><td>—</td><td>1.4 s</td></tr>
    <tr class="dsh-stats-event gallery-exp-stats-event" hidden><th scope="row">事件</th><td>示例事件</td><td>—</td><td>0.2 s</td></tr>
    <tr class="gallery-exp-stats-delta" hidden><th scope="row">上下文增量</th><td>回合 3</td><td>+320</td><td>—</td></tr>`,
  totals: '<tfoot class="gallery-exp-stats-total" hidden><tr><th scope="row">窗口总计</th><td>1 回合／2 步骤</td><td>1,280</td><td>3.6 s</td></tr></tfoot>'
})
const inspectors = [
  card(
    'inspector',
    'Node.js Inspector · 宿主底栏',
    sample(
      '未打开、底栏可见与收起',
      ['inspector.bottom-shell'],
      '61；inspector/src/client/bottom/page.tsx:28–97、page.module.css:1–60、resize.tsx。仅画宿主外壳和内容边界，未加载 DevTools。',
      variants([
        ['unopened', '未打开', select('open', '打开 Node.js Inspector')],
        [
          'open',
          '底栏打开',
          renderInspectorBottomShell({
            title: 'Node.js Inspector',
            body: '<div class="gallery-exp-inspector-placeholder">独立文档区域 · 不加载 iframe</div>',
            close: buttonWithAttrs({ label: '×', variant: 'ghost', small: true }, 'data-select="collapsed" aria-label="关闭底栏"')
          })
        ],
        ['collapsed', '已收起', `${select('open', '再打开底栏')}${muted('原宿主会保留已创建的内容；离线样例只切外壳。')}`]
      ]),
      'interactive',
      [experimentLibrary('inspector.bottom-shell', 'renderInspectorBottomShell')]
    )
  ),
  card(
    'session-inspector',
    'Session Inspector · 日志与详情',
    sample(
      'Raw／Chat group、类型过滤和当前行',
      ['session-inspector.log-view'],
      '63；View.tsx:70–109、TypeFilter.tsx:74–125、InspectorTable.tsx:278–350；.TMP/dsh-final-experiments.md:34。数据为固定示例。',
      renderSessionInspectorLog(
        `<div role="group" aria-label="日志视图">${select('raw', 'Raw log', true)}${select('group', 'Chat group')}</div>
        <button type="button" data-open="types">类型筛选</button><label><input type="checkbox" checked> 跟随最新</label>`,
        `
        ${panel('raw', logRows(), true)}${panel(
          'group',
          `<details open><summary>第 3 回合 · 消息组</summary>${logRows(true)}</details>
          <details><summary>Chat 定位</summary><div class="dsh-session-inspector-reveal">定位到第 18 条示例消息</div>${action('定位消息', '模拟：已定位示例消息。')}</details>`
        )}
        ${action('加载更早的日志', '模拟：读取更早的示例日志。')}${result}
        ${dialog(
          'types',
          '日志类型筛选',
          `<div class="dsh-session-inspector-filter"><label>搜索类型 <input type="search" data-local-filter="session-log-types"></label>
          <div class="dsh-session-inspector-option" data-filter-item="session-log-types"><label><input type="checkbox" checked> message</label></div>
          <label data-filter-item="session-log-types"><input type="checkbox"> tool</label>
          <p class="gallery-exp-muted" data-filter-empty="session-log-types" hidden>没有匹配的日志类型。</p>
          <details><summary>读取筛选候选的反馈</summary>${wait('正在查询…')}${muted('无法读取候选。')}${action('重试', '模拟：重新读取类型。')}${result}</details></div>`,
          '<div class="dsh-session-inspector-filter-actions"><button type="button" data-close-dialog>取消</button><button type="button" data-close-dialog data-result-text="模拟：已应用日志过滤。">应用</button></div>'
        )}
        ${dialog('raw-detail', '日志 18', '<pre>{"type":"message","value":"示例内容"}</pre>', close())}
        ${dialog('chat-detail', '消息事件 18', '<p>回合 #3 → message</p><details><summary>内容</summary><p>示例内容</p></details>', close())}`
      ),
      'interactive',
      [experimentLibrary('session-inspector.log-view', 'renderSessionInspectorLog')]
    ),
    sample(
      '可调整的详情座、JSON 与可展开对象树',
      ['session-inspector.detail-panel'],
      '64；InspectorTable.tsx:278–350、InspectorDetails.tsx、InspectorObjectTree.tsx；详情与选中行不同。样例可调尺寸为 CSS 本地替代。',
      renderSessionInspectorDetails(`
        ${variants([
          [
            'json',
            'Raw JSON',
            '<div class="gallery-exp-detail"><pre class="dsh-session-inspector-json">{\n  "type": "message",\n  "value": "示例内容"\n}</pre></div>'
          ],
          [
            'object',
            'Chat 对象树',
            `<div class="gallery-exp-detail dsh-session-inspector-object"><div class="dsh-session-inspector-crumb">回合 #3 › message › 内容</div>
            <details open><summary>message · Object</summary><p>type: <code>"message"</code></p><details><summary>items · Array(1)</summary><p>0: <code>"示例内容"</code></p></details>
            <p>empty: <code>[]</code>　parent: <code>[Circular]</code>　value: <code>[Getter]</code></p></details>
            ${action('跳转引用', '模拟：选中对象树引用。')}${result}</div>`
          ]
        ])}`),
      'interactive',
      [experimentLibrary('session-inspector.detail-panel', 'renderSessionInspectorDetails')]
    )
  ),
  card(
    'stats',
    'Statistics · 会话独立表格',
    sample(
      '回合／步骤、时长分段、汇总和详情',
      ['stats.table'],
      '65；StatsView.tsx:197–303、StatsTable.tsx:610–626,904–987,1358–1407；.TMP/dsh-final-experiments.md:35。数据与图片状态均为样本；耗时不是进度。',
      `
        ${heading('Statistics')}
        <div class="gallery-exp-stats-demo">
          <div class="gallery-exp-controls">${renderSwitch({ label: '显示总计', checked: true }).replace('<input ', '<input class="gallery-exp-toggle-total" ')}
            ${renderSwitch({ label: '显示事件' }).replace('<input ', '<input class="gallery-exp-toggle-event" ')}
            ${renderSwitch({ label: '上下文增量' }).replace('<input ', '<input class="gallery-exp-toggle-delta" ')}</div>
          ${statsTable}<details><summary>展开回合 3 的步骤</summary>${statsDetails}</details>
          <footer class="dsh-stats-footer"><span>已显示 1 回合 · 2 步骤</span><div data-select-group="stats-context-mode">上下文基准
            ${renderSegmentedControl({
              label: '上下文基准',
              options: [
                { panel: 'latest', label: '最近', selected: true },
                { panel: 'cumulative', label: '累计' }
              ]
            })}</div></footer>
          <details><summary>整会话统计对照</summary><div class="dsh-stats-session-total">全会话总计：3 回合 · 7 步骤；3,920 tokens</div></details>
        </div>`,
      'interactive',
      [experimentLibrary('stats.table', 'renderStatsTable')]
    ),
    sample(
      '空表与旧页加载／已尽／失败重试',
      ['stats.table-feedback'],
      '66；StatsView.tsx:207–227、stats.module.css:32–35,148–156,936–955。空表不挂旧页；错误按钮沿用加载更多材质。',
      variants([
        ['empty', '空表', renderStatsFeedback('empty', '暂无会话统计')],
        ['older', '有历史页', `${renderStatsFeedback('older', '加载更早的回合', 'loading')}${muted('已有回合：#3、#4')}`],
        ['loading', '加载旧页', `${renderStatsFeedback('older', '正在加载更早的回合…')}${muted('已有回合：#3、#4')}`],
        ['end', '已尽', `${renderStatsFeedback('older', '已加载全部回合。')}${muted('已有回合：#3、#4')}`],
        ['retry', '旧页失败', `${renderStatsFeedback('older', '无法加载更早的回合，重试', 'loading')}${muted('已有回合：#3、#4')}`]
      ]),
      'interactive',
      [experimentLibrary('stats.table-feedback', 'renderStatsFeedback')]
    )
  )
]

const translationText = '<p>First, group the sample notes by topic. Then keep the unresolved items in a separate list.</p>'
const translation = [
  card(
    'translation',
    '推理翻译 · 展开正文',
    sample(
      '原文、译文、等待及失败回原文',
      ['translation.reasoning-toolbar', 'translation.feedback'],
      '74；TranslationBody.tsx:30–61、Translation.module.css:1–10、mount.ts:52–110。只在展开后显示工具条，不请求翻译服务。',
      `
        <details><summary>思考过程 · 展开正文</summary>
          ${variants([
            ['source', '原文', `${renderTranslationToolbar({ label: '显示译文', next: 'translating' })}${translationText}`],
            ['translated', '译文', `${renderTranslationToolbar({ label: '显示原文', next: 'source' })}<p>先按主题归类示例笔记，再把未处理的条目单独列出。</p>`],
            ['translating', '等待', `${renderTranslationToolbar({ label: '显示译文', waiting: '正在翻译…' })}${translationText}`],
            [
              'failed',
              '失败',
              `${renderTranslationToolbar({ label: '显示译文', failure: { text: '翻译失败，显示原文。', retryLabel: '重试', retryPanel: 'translating' } })}${translationText}`
            ]
          ])}</details>`,
      'interactive',
      [
        { ref: 'experiment.translation.reasoning-toolbar', status: 'library', library: { export: 'renderTranslationToolbar' } },
        { ref: 'experiment.translation.feedback', status: 'library', library: { export: 'renderTranslationToolbar' } }
      ]
    )
  ),
  card(
    'translation-settings',
    '推理翻译 · 发行包设置',
    sample(
      '服务、目标语言、保存与撤销',
      [],
      '74 的翻译包；.TMP/dsh-final-experiments.md:41、TranslationSettings.tsx:37–68。此处不是正文候选，不复用正文 refs。',
      `
        <div class="gallery-exp-box">${renderTranslationServiceField({
          id: 'translation-preview-service',
          label: '翻译服务',
          options: [{ label: '示例翻译服务' }, { label: '缺失的服务', disabled: true }]
        })}
          <label for="exp-translation-language">目标语言</label> ${renderSettingsField({ id: 'exp-translation-language', value: '简体中文' })}
          ${split(
            renderButton({ label: '保存', variant: 'primary', resultText: '模拟：保存偏好，未写入配置。' }) +
              renderButton({ label: '撤销', resultText: '模拟：撤销编辑。' })
          )}
          <details><summary>无效或不可写状态</summary><label for="exp-translation-language-invalid">目标语言</label>
            ${renderSettingsField({ id: 'exp-translation-language-invalid', invalid: true })}${off('保存中…', 'primary', false)}${off('撤销', 'outline', false)}
          </details>${result}</div>`
    )
  )
]
const cua = [
  card(
    'cua',
    'CUA · 设置里的系统权限和应用授权',
    sample(
      '新会话的 PTC 默认项、持久模式及权限行',
      ['cua.permission-rows', 'cua.permission-feedback'],
      '75；PermissionPanel.tsx:28–260、PermissionPanel.module.css:1–55；.TMP/dsh-final-experiments.md:42。正式列表限 macOS Host；不是会话审批，不调用系统。',
      `
        <div class="gallery-exp-cua"><div class="gallery-exp-cua-row">${heading('新会话默认启用 PTC')}
          ${action('启用', '模拟：未写入新会话的默认设置。', 'primary')}${muted('不改变现有会话。')}</div>
        <div class="gallery-exp-cua-row">${renderCuaPermissionRow({ title: 'PTC 持久模式', configured: '已配置 · 只读' })}</div>
        ${variants([
          [
            'system',
            '系统权限',
            renderCuaPermissionCard(
              renderCuaPermissionRow({
                title: '辅助功能',
                description: muted('检查 <span class="gallery-exp-app">示例应用</span> 的辅助功能权限。'),
                actions: split(`${action('请求权限', '模拟：没有请求系统权限。')}${action('打开系统设置', '模拟：没有打开系统窗口。')}`)
              }) +
                renderCuaPermissionRow({
                  title: '屏幕录制',
                  description: muted('已允许'),
                  configured: '已配置',
                  actions: action('设置', '模拟：未打开系统设置。')
                })
            )
          ],
          [
            'unknown',
            '查询中',
            renderCuaPermissionCard(
              renderCuaPermissionRow({
                title: '系统权限 · 未知',
                pending: true,
                description: '<div class="gallery-exp-skeleton" aria-label="权限状态占位"></div>',
                actions: off('正在查询…')
              })
            )
          ],
          [
            'apps',
            '应用授权',
            renderCuaPermissionCard(
              renderCuaApplications('已授权应用', [
                { name: '示例编辑器', details: '应用图标占位 · 已授权', actions: action('撤销授权', '模拟：未修改应用授权。') + off('处理中…') }
              ])
            )
          ],
          ['empty', '没有应用', renderCuaPermissionCard(renderCuaEmpty('暂无应用授权。'))],
          [
            'failed',
            '警告／错误',
            renderCuaPermissionCard(
              renderCuaPermissionRow({
                title: '权限查询',
                description: '<p>部分系统权限可能尚未配置。</p>',
                error: '无法读取应用授权列表。',
                actions: select('unknown', '重试')
              })
            )
          ],
          [
            'source-win',
            'Windows 源码分支',
            renderCuaPermissionCard(
              renderCuaPermissionRow({
                title: 'Desktop／Capture',
                description: muted('仅为源码分支，不代表 Windows Host 有正式入口。'),
                actions: off('检查权限')
              })
            )
          ]
        ])}</div>${open('cua-prompt', '查看启用引导')}${result}
        ${dialog(
          'cua-prompt',
          '配置 Computer Use 权限',
          muted('使用前请在设置中查看系统权限。'),
          close('稍后') + close('打开设置', '模拟：未打开系统窗口。')
        )}`,
      'interactive',
      [
        { ref: 'experiment.cua.permission-rows', status: 'library', library: { export: 'renderCuaPermissionRow' } },
        { ref: 'experiment.cua.permission-feedback', status: 'library', library: { export: 'renderCuaPermissionRow' } }
      ]
    )
  )
]
const importOpen = (phase: string, label: string) =>
  buttonWithAttrs({ label, small: phase !== 'editing' }, `data-open="session-import" data-import-start="${phase}"`)
const importFields = renderSessionImportFields([
  {
    label: '导出文件',
    labelId: 'import-file-label',
    value: `<span class="dsh-import-name" data-import-name hidden></span><span class="dsh-import-size" data-import-size hidden></span>
      ${buttonWithAttrs(
        { label: '选择文件…', id: 'import-file-button', variant: 'outline', small: true },
        'data-import-picker="file" aria-labelledby="import-file-label import-file-button" aria-controls="import-file-options" aria-expanded="false" autofocus'
      )}`,
    after: `<div class="gallery-exp-import-options" id="import-file-options" data-import-options="file" role="group" aria-label="合成 ZIP 文件" hidden>
      <button type="button" data-import-file="sample" data-size="12.0 MB">deepseek_data-sample.zip</button>
      <button type="button" data-import-file="invalid" data-size="4.0 MB">deepseek_data-invalid.zip</button>
    </div>`
  },
  {
    label: '工作区',
    labelId: 'import-workspace-label',
    value: renderSessionImportWorkspaceButton(
      '<span id="import-workspace-value" data-import-workspace-value>选择工作区</span>',
      'data-import-picker="workspace" aria-labelledby="import-workspace-label import-workspace-value" aria-controls="import-workspace-options" aria-expanded="false"'
    ),
    after: `<div class="gallery-exp-import-options" id="import-workspace-options" data-import-options="workspace" role="group" aria-label="示例工作区" hidden>
      <button type="button" data-import-workspace>示例工作区</button><button type="button" data-import-workspace>示例归档区</button>
    </div>`
  }
])
const importModal = renderModal({
  name: 'session-import',
  title: '导入 DeepSeek 会话记录',
  classes: 'gallery-exp-import',
  description: '选择从 DeepSeek 官网导出的 ZIP 文件（deepseek_data-*.zip），以及接收这些会话的工作区。',
  body: `<div data-import-form>
    ${importFields}
    ${renderNativeProgress({ variant: 'import', label: '正在导入…', hidden: true })}
    <div class="dsh-import-error" data-import-error role="alert" hidden>这不是 DeepSeek 导出数据：缺少 manifest.json。</div>
  </div>
  ${renderSessionImportSummary(
    `<p>已导入 3 个会话到工作区 <span data-import-summary-workspace></span>。</p>
    <p>2 个较早的会话超出导入上限，未导入。</p><p>1 个会话无法导入。</p>`,
    true
  )}`,
  actions: `${buttonWithAttrs({ label: '取消', variant: 'outline' }, 'data-import-cancel data-close-dialog')}
    ${buttonWithAttrs({ label: '导入', variant: 'primary', disabled: true }, 'data-import-submit')}
    ${buttonWithAttrs({ label: '完成', variant: 'primary' }, 'data-import-done data-close-dialog hidden')}`
})
  .replace('<dialog ', '<dialog aria-labelledby="import-title" aria-describedby="import-description" ')
  .replace('<h2 class="dsh-modal-title"', '<h2 class="dsh-modal-title" id="import-title"')
  .replace('<p class="dsh-modal-description"', '<p class="dsh-modal-description" id="import-description"')
// 独立快照无需等待；实际试用只在当前弹窗里推进固定样本。
const importDemo = `<script>
(() => {
  const demo = document.currentScript.closest('.gallery-exp')
  const dialog = demo.querySelector('.gallery-exp-import')
  const find = selector => dialog.querySelector(selector)
  const description = find('.dsh-modal-description')
  const form = find('[data-import-form]')
  const fileButton = find('[data-import-picker="file"]')
  const workspaceButton = find('[data-import-picker="workspace"]')
  const fileName = find('[data-import-name]')
  const fileSize = find('[data-import-size]')
  const workspaceName = find('[data-import-workspace-value]')
  const progress = find('progress')
  const error = find('[data-import-error]')
  const summary = find('.dsh-import-summary')
  const summaryWorkspace = find('[data-import-summary-workspace]')
  const cancel = find('[data-import-cancel]')
  const submit = find('[data-import-submit]')
  const doneButton = find('[data-import-done]')
  const stages = {
    uploading: ['正在上传 65%', 0.65, 1],
    reading: ['正在导入…'],
    importing: ['正在导入 2/4', 2, 4]
  }
  let file, workspace, timer
  const togglePicker = (button, expanded) => {
    find('[data-import-options="' + button.dataset.importPicker + '"]').hidden = !expanded
    button.setAttribute('aria-expanded', String(expanded))
  }
  const render = phase => {
    const stage = stages[phase]
    const running = Boolean(stage)
    const done = phase === 'done'
    togglePicker(fileButton, false)
    togglePicker(workspaceButton, false)
    fileName.hidden = fileSize.hidden = !file
    fileName.title = fileName.textContent = file?.textContent || ''
    fileSize.textContent = file?.dataset.size || ''
    workspaceName.textContent = workspace?.textContent || '选择工作区'
    fileButton.textContent = file ? '重新选择' : '选择文件…'
    fileButton.disabled = workspaceButton.disabled = running
    fileButton.autofocus = !running && !done
    cancel.autofocus = running
    doneButton.autofocus = done
    description.hidden = form.hidden = cancel.hidden = submit.hidden = done
    summary.hidden = doneButton.hidden = !done
    if (done) dialog.removeAttribute('aria-describedby')
    else dialog.setAttribute('aria-describedby', description.id)
    summaryWorkspace.textContent = workspace?.textContent || ''
    error.hidden = phase !== 'failed'
    progress.hidden = !running
    if (stage) {
      const [label, value, max] = stage
      progress.setAttribute('aria-label', label)
      if (max === undefined) {
        progress.removeAttribute('value')
        progress.removeAttribute('max')
      } else {
        progress.max = max
        progress.value = value
      }
    }
    submit.textContent = stage?.[0] || '导入'
    submit.disabled = running || !file || !workspace
  }
  demo.addEventListener('click', event => {
    const start = event.target.closest('[data-import-start]')
    if (!start || dialog.open) return
    clearTimeout(timer)
    const phase = start.dataset.importStart
    file = phase === 'editing' ? null : find(phase === 'failed' ? '[data-import-file="invalid"]' : '[data-import-file="sample"]')
    workspace = phase === 'editing' ? null : find('[data-import-workspace]')
    render(phase)
  })
  dialog.addEventListener('close', () => { if (!dialog.open) clearTimeout(timer) })
  dialog.addEventListener('click', event => {
    const button = event.target.closest('button')
    if (!button || button.disabled) return
    if (button.hasAttribute('data-import-picker')) {
      const expanded = button.getAttribute('aria-expanded') === 'false'
      togglePicker(button === fileButton ? workspaceButton : fileButton, false)
      togglePicker(button, expanded)
    } else if (button.hasAttribute('data-import-file') || button.hasAttribute('data-import-workspace')) {
      const pickingFile = button.hasAttribute('data-import-file')
      if (pickingFile) file = button
      else workspace = button
      render('editing')
      const trigger = pickingFile ? fileButton : workspaceButton
      trigger.focus()
    } else if (button === submit) {
      const phases = file.dataset.importFile === 'invalid' ? ['uploading', 'reading', 'failed'] : ['uploading', 'reading', 'importing', 'done']
      const advance = index => {
        if (!dialog.open) return
        const phase = phases[index]
        render(phase)
        if (index + 1 < phases.length) timer = setTimeout(() => advance(index + 1), 1000)
        else if (phase === 'done') doneButton.focus()
      }
      render('uploading')
      cancel.focus()
      timer = setTimeout(() => advance(1), 1000)
    }
  })
})()
</script>`
const importer = [
  card(
    'import',
    '会话导入 · 表单、分阶段进度与结果',
    sample(
      'ZIP／工作区、失败返回、原生进度和完成摘要',
      ['import.source-form', 'import.stage-progress', 'import.result-summary'],
      '77–78；ImportSessions.tsx:100–255、ImportSessions.module.css:41–166；.TMP/dsh-final-experiments.md:43。真实 ZIP 文件对话框归系统，workspace.picker 菜单归宿主；样例只演示已证字段和按钮表面。阶段入口在弹窗外；读取态进度无 value。',
      `
        ${importOpen('editing', '打开会话导入')}
        <div class="gallery-exp-controls" data-demo-controls role="group" aria-label="查看各阶段演示">
          <span class="gallery-exp-muted">直接查看阶段：</span>${importOpen('uploading', '上传')}${importOpen('reading', '读取')}
          ${importOpen('importing', '导入中')}${importOpen('failed', '失败回表单')}${importOpen('done', '完成')}
        </div>${muted('离线样例：仅使用合成 ZIP 和工作区，不访问磁盘或宿主。')}
        ${importModal}${importDemo}`,
      'interactive',
      [
        { ref: 'experiment.import.source-form', status: 'library', library: { export: 'renderSessionImportFields' } },
        { ref: 'experiment.import.stage-progress', status: 'library', library: { export: 'renderNativeProgress' } },
        { ref: 'experiment.import.result-summary', status: 'library', library: { export: 'renderSessionImportSummary' } }
      ]
    )
  )
]

const recommendSelect = (key: string, label: string, variant: 'ghost' | 'primary' = 'ghost', attributes = '') =>
  buttonWithAttrs({ label, variant, small: true }, `data-select="${key}"${attributes ? ` ${attributes}` : ''}`)
const recommendOff = (label: string, variant: 'ghost' | 'primary' = 'ghost') => renderButton({ label, variant, small: true, disabled: true })
const fallbackTitle = '创建笔记摘要视图'
const fallbackCard = (key: string, status?: { text: string; alert?: boolean }, dismiss = '', busy = false) =>
  renderActionCardFrame(
    fallbackTitle,
    renderActionCardFeedback(
      renderActionCardDescription({
        title: fallbackTitle,
        text: '把本回合笔记整理成摘要，按话题展开示例笔记和未处理事项。说明展开不代表已创建。',
        fold: { id: `exp-action-brief-${key}`, preview: '把本回合笔记整理成摘要…', expand: '展开说明', collapse: '收起说明' }
      }),
      status,
      dismiss
    ),
    busy
  )
const proposalRows = [
  ['preparing', '准备中'],
  ['running', '运行中'],
  ['ok', '完成'],
  ['error', '错误'],
  ['stopped', '中止']
]
  .map(([state, label]) =>
    renderActionCardProcessRow({
      heading: '提出创建建议',
      state,
      label,
      title: state === 'preparing' ? undefined : '推荐创建笔记视图',
      ...(state === 'error'
        ? {
            reason: '回合多次整理同类笔记。',
            inspect: { label: '检查', attributes: 'data-result-text="模拟：查看推荐检查结果。"' }
          }
        : {})
    })
  )
  .join('')

const creationTitle = '创建笔记摘要视图'
const creationChoices = [
  ['right', '右栏', '与当前会话并排查看'],
  ['tab', '会话标签', '在对话和轨迹旁打开'],
  ['global', '全局页', '从左侧栏打开'],
  ['custom', '自定义', '描述你想放在哪里']
]
const creationChevron = '<svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" aria-hidden="true"><path d="m3 5 4 4 4-4"/></svg>'
const creationPicker = (key: string, disabled: boolean) => `<div class="dsh-creation-location-picker">
  ${buttonWithAttrs(
    { label: '', variant: 'outline', small: true, disabled },
    `aria-label="安装位置：右栏"${disabled ? '' : ` aria-controls="exp-creation-location-options-${key}" aria-expanded="false" data-creation-picker`}`
  )
    .replace('dsh-button-small', 'dsh-button-small dsh-creation-location-button')
    .replace('</button>', `<span>右栏</span>${creationChevron}</button>`)}
  ${
    disabled
      ? ''
      : `<div class="dsh-creation-location-menu" id="exp-creation-location-options-${key}" hidden>${renderMenu(
          creationChoices
            .map(([key, label, hint]) =>
              renderMenuItem(
                `<span class="dsh-creation-location-option"><span>${label}</span><span>${hint}</span></span>`,
                `data-creation-location="${key}"${key === 'right' ? ' aria-current="true"' : ''}`
              )
            )
            .join('')
        )}</div>`
  }</div>`
const creationNoticeButton = buttonWithAttrs(
  { label: '', variant: 'ghost', small: true },
  'aria-label="创建信息及费用说明" aria-expanded="true" aria-controls="exp-creation-info" data-creation-notice'
)
  .replace('dsh-button-small', 'dsh-button-small dsh-creation-info-button')
  .replace(
    '</button>',
    `<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" aria-hidden="true">
    <path d="M8 2 15 14H1Z M8 6v4m0 1.5v1" stroke-linejoin="round"/></svg></button>`
  )
const creationNotice =
  '<div class="dsh-creation-info" role="note" id="exp-creation-info"><p>创建信息及费用说明</p><p><strong>创建可能使用模型资源。</strong></p><p>本样例不发送模型请求。</p></div>'
const creationOffer = (key: 'new' | 'busy' | 'cancel' | 'failed') =>
  renderCreationActions({
    locationInput: renderCreationLocationInput(
      '安装位置',
      creationPicker(key, key === 'busy'),
      key === 'busy'
        ? undefined
        : {
            id: `exp-creation-custom-${key}`,
            label: '自定义位置',
            placeholder: '说明你想放在哪里',
            hidden: true
          }
    ),
    actions:
      key === 'busy'
        ? recommendOff('暂不') + recommendOff('创建', 'primary')
        : renderButton({ label: '暂不', variant: 'ghost', small: true, resultText: '模拟：暂不创建。' }) +
          recommendSelect('busy', key === 'new' ? '模拟创建' : '重试创建', 'primary', 'data-creation-submit')
  })
const creationPlacement = (actions = '') => renderCreationActions({ placement: '位置：右栏', actions })
const creationCard = (actions: string, phase?: string, status?: { text: string; alert?: boolean }, notice = false) =>
  renderActionCardFrame(
    creationTitle,
    renderCreationRecommendation({
      heading: '个性化页面',
      phase,
      status,
      actions,
      noticeButton: notice ? creationNoticeButton : undefined,
      notice: notice ? creationNotice : undefined,
      summary: renderActionCardDescription({ title: creationTitle, text: '把同主题笔记汇在一起。' })
    })
  )

const pluginTitle = '笔记整理辅助'
const pluginCard = (
  key: string,
  options: {
    loading?: boolean
    busy?: boolean
    available?: boolean
    status?: { text: string; alert?: boolean }
    actions?: string
  } = {}
) =>
  renderActionCardFrame(
    pluginTitle,
    renderPluginRecommendationCatalog({
      heading: '推荐插件',
      badge: '官方',
      title: pluginTitle,
      detailsLabel: `查看详情：${pluginTitle}`,
      detailsAttributes: 'data-open="recommend-detail"',
      loading: options.loading,
      description: options.available ? { id: `exp-plugin-description-${key}`, text: '整理本地示例笔记的推荐插件。' } : undefined,
      result: renderPluginRecommendationResult(
        options.status ? [options.status] : [],
        options.actions ? { scope: '启用后可在所有会话中使用', actions: options.actions } : undefined
      )
    }),
    options.busy
  )

// 只切换用点内的合成文字、位置和空白校验；不模拟 Host 菜单、开关、权限或业务请求。
const recommendationDemo = `<script>
(() => {
  const demo = document.currentScript.closest('.gallery-exp')
  for (const picker of demo.querySelectorAll('[data-creation-picker]')) {
    const menu = demo.querySelector('#' + picker.getAttribute('aria-controls'))
    const controls = picker.closest('.dsh-creation-controls')
    const custom = controls.querySelector('.dsh-creation-custom-input')
    const submit = controls.querySelector('[data-creation-submit]')
    const showMenu = open => {
      picker.setAttribute('aria-expanded', String(open))
      menu.hidden = !open
    }
    const syncCreate = () => { submit.disabled = !custom.parentElement.hidden && !custom.value.trim() }
    custom.addEventListener('input', syncCreate)
    picker.addEventListener('click', () => showMenu(menu.hidden))
    menu.addEventListener('click', event => {
      const option = event.target.closest('[data-creation-location]')
      if (!option) return
      const label = option.querySelector('.dsh-creation-location-option > span').textContent
      picker.firstElementChild.textContent = label
      picker.setAttribute('aria-label', '安装位置：' + label)
      menu.querySelector('[aria-current]').removeAttribute('aria-current')
      option.setAttribute('aria-current', 'true')
      custom.parentElement.hidden = option.dataset.creationLocation !== 'custom'
      syncCreate()
      showMenu(false)
      picker.focus()
    })
    picker.parentElement.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || menu.hidden) return
      event.preventDefault()
      showMenu(false)
      picker.focus()
    })
  }
  demo.addEventListener('click', event => {
    const trigger = event.target.closest('button')
    if (!trigger) return
    const expanded = trigger.getAttribute('aria-expanded') === 'true'
    if (trigger.matches('.dsh-action-card-toggle, [data-creation-notice]')) {
      const content = demo.querySelector('#' + trigger.getAttribute('aria-controls'))
      trigger.setAttribute('aria-expanded', String(!expanded))
      if (trigger.matches('[data-creation-notice]')) content.hidden = expanded
      else {
        content.textContent = expanded ? trigger.dataset.compactText : trigger.dataset.fullText
        trigger.textContent = expanded ? trigger.dataset.expandLabel : trigger.dataset.collapseLabel
      }
    }
  })
})()
</script>`

const recommendations = [
  card(
    'action-cards',
    'Action Cards · 过程行与回合尾共用卡',
    sample(
      '过程行与回合尾的不同挂载座位',
      ['action-card.mount'],
      '86；Action Cards mount.ts:46–63、Card.tsx:90–120、ProposeRow.tsx:10–43、ProposeRow.module.css:1–6。离线切换不是回合、配置或宿主挂载。',
      variants([
        ['tools', '过程行', proposalRows],
        [
          'tail',
          '回合关闭并有最终回答',
          `<p>我整理了本回合的示例笔记。</p>${renderActionCardFrame(
            '推荐创建笔记视图',
            renderActionCardFeedback(renderActionCardDescription({ title: '推荐创建笔记视图', text: '把同主题笔记汇在一起。' }))
          )}`
        ],
        ['pending', '回合未结束', '<p>正在整理本回合，没有回合尾卡。</p>'],
        ['absent', '无提议', '<p>已给出最终回答，没有回合尾卡。</p>']
      ]) + result,
      'interactive',
      [
        {
          ref: 'experiment.action-card.mount',
          status: 'host',
          evidence: 'DSH实验功能映射核对.md:86；mount.ts:46–63；Card.tsx:87–92。',
          reason: '离线只画过程行、原因和回合尾表面；真实开关、回合结束、最终回答和正文贡献由宿主决定。'
        }
      ]
    ),
    sample(
      '共用卡说明、正文缺席退化及「暂不」反馈',
      ['action-card.description', 'action-card.feedback'],
      '87；Action Cards Card.tsx:38–150、Card.module.css:1–7。共用框仍在才展示标题摘要退化；固定折叠文本不模拟字素预算或行数；反馈文字非警告红。',
      variants([
        ['ready', '卡框与摘要', fallbackCard('ready', undefined, recommendSelect('busy', '暂不'))],
        ['busy', '暂不处理中', fallbackCard('busy', { text: '正在搁置…' }, recommendOff('暂不'), true)],
        ['dismiss', '已搁置', fallbackCard('dismiss', { text: '已搁置' })],
        ['replace', '已取代', fallbackCard('replace', { text: '已被新提议取代' })],
        ['error', '动作失败', fallbackCard('error', { text: '暂时无法搁置。', alert: true }, recommendSelect('busy', '暂不'))]
      ]) + recommendationDemo,
      'interactive',
      [
        { ref: 'experiment.action-card.description', status: 'library', library: { export: 'renderActionCardDescription' } },
        { ref: 'experiment.action-card.feedback', status: 'library', library: { export: 'renderActionCardFeedback' } }
      ]
    )
  ),
  card(
    'creation',
    '创建推荐 · 位置与任务状态',
    sample(
      '位置菜单、自定义输入、创建与撤销',
      ['creation.location-input', 'creation.actions'],
      '88；创建推荐 Card.tsx:43–61,105–158、Card.module.css:1–28；.TMP/dsh-final-experiments.md:49。下拉选项在样例内联展示，不模拟宿主 portal；没有创建或安装真实页面。',
      variants([
        ['new', '未提交', creationCard(creationOffer('new'), undefined, undefined, true)],
        [
          'busy',
          '创建中',
          creationCard(creationOffer('busy'), '创建请求处理中') + creationCard(creationPlacement(recommendSelect('cancel', '取消')), '正在创建')
        ],
        ['cancel', '已取消', creationCard(creationOffer('cancel'), '创建已取消。') + recommendSelect('new', '返回')],
        ['created', '已安装', creationCard(creationPlacement(recommendSelect('removed', '撤销')), '已创建 · 笔记摘要')],
        ['removed', '已移除', creationCard(creationPlacement(recommendSelect('created', '恢复', 'primary')), '已移除创建结果。')],
        [
          'failed',
          '创建失败',
          creationCard(creationOffer('failed'), '创建失败', { text: '无法创建推荐项。', alert: true }) + recommendSelect('new', '返回创建')
        ]
      ]) +
        result +
        recommendationDemo,
      'interactive',
      [
        { ref: 'experiment.creation.location-input', status: 'library', library: { export: 'renderCreationLocationInput' } },
        { ref: 'experiment.creation.actions', status: 'library', library: { export: 'renderCreationActions' } }
      ]
    )
  ),
  card(
    'plugin-recommendation',
    '插件推荐 · 目录、忙态与结算',
    sample(
      '目录占位、详情、重试和结果分支',
      ['plugin-recommendation.catalog-feedback', 'plugin-recommendation.result-state'],
      '89；插件推荐 Card.tsx:83–159、Card.module.css:1–13；.TMP/dsh-final-experiments.md:50。未查目录、未打开管理页、未安装或启用插件。',
      `
        ${variants([
          ['placeholder', '目录占位', pluginCard('placeholder', { loading: true, actions: recommendOff('暂不') + recommendOff('启用', 'primary') })],
          [
            'directory-error',
            '目录失败',
            pluginCard('directory-error', {
              status: { text: '无法读取插件目录。', alert: true },
              actions: recommendSelect('placeholder', '重试') + recommendSelect('settled', '暂不')
            })
          ],
          [
            'found',
            '可操作',
            pluginCard('found', { available: true, actions: recommendSelect('settled', '暂不') + recommendSelect('busy', '启用', 'primary') })
          ],
          ['busy', '动作忙', pluginCard('busy', { available: true, busy: true, actions: recommendOff('暂不') + recommendOff('正在启用…', 'primary') })],
          ['version', '版本不符', pluginCard('version', { status: { text: '此版本与当前 DSH 不兼容。', alert: true } })],
          ['enabled', '已启用', pluginCard('enabled', { available: true, status: { text: '已启用 · 仅固定样本' } })],
          ['settled', '已结算', pluginCard('settled', { status: { text: '推荐已结算。' } })],
          [
            'manage-error',
            '管理失败',
            pluginCard('manage-error', { status: { text: '无法取得管理状态。', alert: true }, actions: recommendSelect('placeholder', '重试') })
          ],
          [
            'enable-error',
            '启用失败',
            pluginCard('enable-error', {
              available: true,
              status: { text: '无法启用插件。', alert: true },
              actions: recommendSelect('settled', '暂不') + recommendSelect('busy', '重试启用', 'primary')
            })
          ]
        ])}${dialog('recommend-detail', '推荐插件详情', muted('目录详情样例 · 不请求网络。'), close())}`,
      'interactive',
      [
        { ref: 'experiment.plugin-recommendation.catalog-feedback', status: 'library', library: { export: 'renderPluginRecommendationCatalog' } },
        { ref: 'experiment.plugin-recommendation.result-state', status: 'library', library: { export: 'renderPluginRecommendationResult' } }
      ]
    )
  )
]

export const experimentsPack: GalleryPack = {
  files,
  cards: [...forge, ...voice, ...liveshare, ...inspectors, ...translation, ...cua, ...importer, ...recommendations],
  gaps: [
    {
      refs: ['experiment.voice.input-seat', 'experiment.voice.input-feedback', 'experiment.voice.waveform'],
      status: 'host',
      reason:
        'DSH实验功能映射核对.md:33–38；VoiceInput.tsx:64–180、Waveform.tsx:7–31。真实输入座位、可用性和锁定、麦克风授权与采样、转写及会话插入仍由宿主负责。'
    },
    {
      refs: ['experiment.voice.device-list', 'experiment.voice.download-progress'],
      status: 'host',
      reason:
        'DSH实验功能映射核对.md:39–40；MicrophonePicker.tsx:40–117、PreparationCard.tsx:28–31,44–65。设备枚举与下载状态不是样式；系统下拉层及原生进度轨道／填充由系统或浏览器绘制。'
    },
    {
      refs: ['experiment.liveshare.owner-draft', 'experiment.liveshare.owner-submit', 'experiment.liveshare.owner-link'],
      status: 'host',
      reason: 'DSH实验功能映射核对.md:48–50；ShareDialog.tsx:243–374。真实身份、Relay 检测、创建或保存、链接生成与剪贴板不由离线样例实现。'
    },
    {
      refs: ['experiment.liveshare.viewer-banner', 'experiment.liveshare.viewer-model', 'experiment.liveshare.viewer-brand'],
      status: 'host',
      reason:
        'DSH实验功能映射核对.md:44,52–53；index.ts、viewer-status-banner.ts:87–151。横幅实际定位和恢复动作属于独立观看文档；真实模型、权限、身份与分享来源由宿主给定，Relay 目录与登录另属文档。'
    },
    {
      refs: ['experiment.liveshare.viewer-banner', 'experiment.liveshare.viewer-model', 'experiment.liveshare.viewer-brand'],
      status: 'unverified',
      reason: 'DSH实验功能映射核对.md:44,93。只证观看文档本身消费变量，不证所有者或 DSS 的主题写入跨文档传播，也不证 CSS 附件的最终绑定。'
    },
    {
      refs: ['experiment.forge.entry', 'experiment.forge.compare-controls', 'experiment.forge.file-navigation', 'experiment.forge.changes-feedback'],
      status: 'host',
      reason: 'DSH实验功能映射核对.md:18,22–26；Forge mount.ts:357–414、ChangesTab.tsx:1068–1258。Git 检出、真实差异/文件树、托管登录及请求探测仍由宿主提供。'
    },
    {
      refs: [
        'experiment.forge.diff-card',
        'experiment.forge.review-submit',
        'experiment.forge.comment-thread',
        'experiment.forge.review-ring',
        'experiment.forge.review-count',
        'experiment.forge.worktree-steps',
        'experiment.forge.worktree-error'
      ],
      status: 'host',
      reason:
        'DSH实验功能映射核对.md:25,27–29；DiffFile.tsx、ReviewControls.tsx、ReviewComposer.tsx、SubmitReview.tsx、WorktreeProgress.tsx。差异渲染器、原生复选/单选本体、真实已阅总量、评注发布、工作树创建或恢复均不由离线外观实现。'
    },
    {
      refs: ['experiment.inspector.bottom-shell'],
      status: 'host',
      reason:
        'DSH实验功能映射核对.md:61；inspector/src/client/bottom/page.tsx:28–97、resize.tsx。shell.bottom 挂载、实际尺寸与首次打开后保留 iframe 均属宿主；不连接调试器。'
    },
    {
      refs: ['experiment.inspector.devtools-document'],
      status: 'unverified',
      reason:
        'DSH实验功能映射核对.md:62,93；devtools_app.html:6–24。独立 Chrome DevTools iframe 有自有明暗启动与工具 token；未见 DSH 跨文档主题桥，不把宿主底栏当正文样例。'
    },
    {
      refs: ['experiment.inspector.devtools-document'],
      status: 'host',
      reason: 'Chrome DevTools 独立文档负责正文绘制和连接；预览不创建 iframe。'
    },
    {
      refs: ['experiment.session-inspector.log-view', 'experiment.session-inspector.detail-panel'],
      status: 'host',
      reason:
        'DSH实验功能映射核对.md:63–64；View.tsx:70–109、InspectorTable.tsx:278–350。日志获取、实时跟随、Chat 选取/定位和宿主拖柄归宿主；筛选对话框仅为离线承载，不宣称原生 portal 走位或 bg-overlay 映射。'
    },
    {
      refs: ['experiment.stats.table', 'experiment.stats.table-feedback'],
      status: 'host',
      reason:
        'DSH实验功能映射核对.md:65–66；StatsView.tsx:197–303。实际挂载、数据与旧页获取、耗时计算和媒体渲染不进入预览；样例的回合、读数与媒体状态均为固定数据。'
    },
    {
      refs: ['experiment.cua.session-approval'],
      status: 'unverified',
      reason: '仅见单条匹配审批的 slot 调用、风险参数和长期授权参数，没有 CUA 专属审批卡的样式映射；未复刻通用审批。'
    },
    {
      refs: ['experiment.import.source-form'],
      status: 'host',
      reason:
        'DSH实验功能映射核对.md:77；ImportSessions.tsx:171–196,202–226。真实 ZIP 选择弹层由系统绘制，实际工作区菜单由宿主 workspace.picker 提供；样例中的合成选项不覆盖这两个部位。'
    },
    {
      refs: ['experiment.action-card.mount'],
      status: 'host',
      reason: '画了两个用点及离线可见／隐藏分支；真实挂载依赖对应开关、回合及贡献状态，不由静态样例推出。'
    }
  ],
  styles: `
    .gallery-exp { --gallery-exp-success: #01a241; min-width: 0; color: var(--primary); font-size: .875rem; overflow-wrap: anywhere; }
    .gallery-exp [hidden] { display: none; }
    .gallery-exp p { margin: .35rem 0; }
    :where(.gallery-exp) button:where(:not(.dsh-button, .dsh-modal-close, .dsh-segment-tabs *, .dsh-segment-control *, .dsh-import-workspace,
      .dsh-action-process-inspect, .dsh-plugin-recommend-details, .dsh-creation-location-menu *, .dsh-liveshare-owner-close, .dsh-liveshare-viewer-seat)),
    .gallery-exp select:where(:not(.dsh-voice-device-field *, .dsh-translation-field *)),
    .gallery-exp input:is([type="text"], [type="search"]):where(:not(.dsh-input > input, .dsh-settings-field, .dsh-liveshare-owner-field *)),
    .gallery-exp textarea:where(:not(.dsh-creation-custom-input, .dsh-composer-editor)) {
      min-width: 0; max-width: 100%; padding: .25rem .5rem; border: 1px solid var(--edge-2); border-radius: 8px;
      color: var(--primary); background: var(--layer-2); font: inherit;
    }
    .gallery-exp button:where(:not(.dsh-button)):not(:disabled) { cursor: pointer; }
    :where(.gallery-exp) button:where(:not(.dsh-button, .dsh-modal-close, .dsh-segment-tabs *, .dsh-segment-control *, .dsh-import-workspace,
      .dsh-action-process-inspect, .dsh-plugin-recommend-details, .dsh-creation-location-menu *, .dsh-liveshare-owner-close, .dsh-liveshare-viewer-seat)):not(:disabled):hover,
    .gallery-exp button[aria-pressed="true"].dsh-button-outline { background: var(--hover); }
    .gallery-exp button[aria-pressed="true"].dsh-button-outline { border-color: var(--edge-3); font-weight: 600; }
    :where(.gallery-exp) button:where(:not(.dsh-button, .dsh-segment-tabs *, .dsh-segment-control *)):disabled { opacity: .55; }
    :where(.gallery-exp :is(button, input, textarea, select, summary, div[tabindex]):focus-visible) { outline: 2px solid var(--business); outline-offset: 2px; }
    .gallery-exp textarea:where(:not(.dsh-creation-custom-input, .dsh-composer-editor)) { display: block; width: 100%; resize: vertical; }
    .gallery-exp fieldset { min-width: 0; margin: .5rem 0; padding: .5rem; border: 1px solid var(--edge-2); border-radius: 8px; }
    .gallery-exp pre { margin: .5rem 0; padding: .45rem; overflow: auto; }
    .gallery-exp label:where(:not(.dsh-liveshare-owner-field > label, .dsh-switch)) { display: inline-block; max-width: 100%; }
    .gallery-exp label:has(textarea) { display: block; }
    .gallery-exp-controls { display: flex; flex-wrap: wrap; align-items: center; gap: .35rem; margin-block: .35rem; }
    .gallery-exp-box { padding: .6rem; border: 1px solid var(--edge-2); border-radius: 10px; background: var(--layer-1); }
    .gallery-exp-box + .gallery-exp-box { margin-block-start: .45rem; }
    .gallery-exp-heading { margin-bottom: .35rem; font-weight: 600; }
    .gallery-exp-muted { color: var(--secondary); }
    .gallery-exp-result { min-height: 1em; }
    .gallery-exp-result:empty { display: none; }
    .gallery-exp-error { color: var(--error); }
    .gallery-exp-warning { color: var(--warning); }
    .gallery-exp-ok { color: var(--gallery-exp-success); }
    .gallery-exp-dot { display: inline-block; width: 7px; height: 7px; border-radius: 50%; background: var(--tertiary); }
    .dsh-voice-feedback > .gallery-exp-dot { flex: none; }
    .gallery-exp-dialog {
      width: min(32rem, calc(100% - 2rem)); max-height: calc(100% - 2rem); padding: 0; overflow: hidden;
      border: 1px solid var(--edge-3); border-radius: 16px; color: var(--primary); background: var(--layer-2);
    }
    .gallery-exp-dialog[open] { display: flex; flex-direction: column; }
    .gallery-exp-dialog::backdrop { background: var(--mask, rgb(0 0 0 / .4)); }
    .gallery-exp-dialog-head, .gallery-exp-dialog-foot { display: flex; flex: none; flex-wrap: wrap; gap: .4rem; align-items: center; padding: .65rem .8rem; }
    .gallery-exp-dialog-head { justify-content: space-between; border-bottom: 1px solid var(--edge-2); }
    .gallery-exp-dialog-body { min-height: 0; padding: .65rem .8rem; overflow: auto; }
    .gallery-exp-dialog-foot { justify-content: flex-end; border-top: 1px solid var(--edge-2); }
    .gallery-exp-narrow { max-inline-size: 18rem; }
    .gallery-exp-split { display: flex; flex-wrap: wrap; align-items: flex-start; gap: .6rem; }
    .gallery-exp-tree { min-inline-size: min(100%, 12rem); max-inline-size: 100%; resize: horizontal; overflow: auto; }
    .gallery-exp-tree details { padding-inline-start: .55rem; }
    .gallery-exp-forge-meter { display: inline-flex; align-items: center; gap: 6px; padding-inline: 4px; }
    .gallery-exp-view-canvas { min-height: 5rem; padding: .45rem; border: 1px solid var(--edge-1); background: var(--base); }
    .gallery-exp-view-body { padding: .55rem; border: 1px solid var(--edge-2); }
    .gallery-exp-inspector-placeholder, .gallery-exp-detail { min-height: 3rem; max-height: 12rem; overflow: auto; resize: vertical; }
    .gallery-exp-inspector-placeholder { padding: .45rem; color: var(--secondary); }
    .gallery-exp-stats-demo:has(.gallery-exp-toggle-total:checked) .gallery-exp-stats-total { display: table-footer-group; }
    .gallery-exp-stats-demo:has(.gallery-exp-toggle-event:checked) .gallery-exp-stats-event,
    .gallery-exp-stats-demo:has(.gallery-exp-toggle-delta:checked) .gallery-exp-stats-delta { display: table-row; }
    .gallery-exp-spinner { width: 14px; height: 14px; border: 1.5px solid var(--edge-2); border-top-color: currentColor; border-radius: 50%; }
    .gallery-exp-cua { border: 1px solid var(--edge-3); border-radius: 9px; }
    .gallery-exp-cua-row { padding: .45rem; border-bottom: 1px solid var(--edge-3); }
    .gallery-exp-app { padding: .12rem .3rem; border: 1px solid var(--edge-1); border-radius: .3rem; color: var(--primary); }
    .gallery-exp-skeleton { width: min(14rem, 85%); height: .65rem; margin: .45rem 0; border-radius: 4px; background: var(--edge-2); }
    .gallery-exp-import:modal { overscroll-behavior: contain; }
    .gallery-exp-import .dsh-import-field { row-gap: 6px; }
    .gallery-exp-import-options { grid-column: 2; display: grid; justify-items: start; gap: 4px; }
    .gallery-exp-import-options > button { text-align: start; }
    .gallery-exp-import .dsh-progress { margin-top: 16px; }
  `
}
