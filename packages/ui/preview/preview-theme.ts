/** 从此目录按序读取；预览装配器与其他离线消费者共用，非宿主注入清单。 */
export const previewStyleFiles = [
  'preview.css',
  'preview-shell.css',
  'preview-form.css',
  'preview-progress.css',
  'preview-overlay.css',
  'preview-content.css',
  'preview-settings-fields.css',
  'preview-settings-shell.css',
  'preview-model-picker.css',
  'preview-conversation-cards.css',
  'preview-conversation-work.css',
  'preview-session-import.css',
  'preview-desktop-windows.css',
  'preview-rightbar.css',
  'preview-recommendations.css',
  'preview-plugin-catalog.css',
  'preview-composer.css',
  'preview-app-shell.css',
  'preview-trajectory.css',
  'preview-experiment-surfaces.css',
  'preview-schedule.css',
  'preview-conversation-messages.css',
  'preview-tool-results.css',
  'preview-tool-details.css',
  'preview-model-management.css',
  'preview-forge-inspect.css',
  'preview-extension-config.css',
  'preview-conversation-remnants.css'
] as const

const sharedTokens = `
  --dsw-radius-xs: 6px;
  --dsw-radius-sm: 8px;
  --dsw-radius-md: 12px;
  --dsw-radius-lg: 16px;
  --dsw-radius-xl: 20px;
  --dsw-radius-panel: 16px;
  --dsw-focus-ring-width: 2px;
  --dsw-focus-ring-color: var(--business);
  --dsw-font: system-ui, -apple-system, sans-serif;
  --dsw-font-mono: ui-monospace, Consolas, monospace;
  --ds-font-family-code: var(--dsw-font-mono);
  --shared-mono: var(--dsw-font-mono);
  --dsw-font-xs-13: 13px/20px var(--dsw-font);
  --dsw-font-xxs-12: 12px/18px var(--dsw-font);
  --dsw-font-markdown-small: 13px/20px var(--dsw-font);
  --dsw-font-markdown-code-block: 13px/1.55 var(--dsw-font-mono);
  --dsw-font-markdown-code-block-small: 12px/1.5 var(--dsw-font-mono);
  --dsh-content-font-size: 14px;
  --dsh-content-font-size-secondary: 13px;
  --dsh-content-font-delta: 0px;
  --dsh-overlay-mask-blur: 6px;
  --dsw-mask-blur: 6px;
  --dsw-menu-backdrop-filter: blur(40px) saturate(150%);
  --dsl-guide-entry-radius: 12px;
  --dsw-static-deepseek-500: #4d6bfe;
  --dsw-static-neutral-00: #ffffff;
  --dsw-static-neutral-400: #9ca3af;
  --dsw-static-neutral-bluish-300: #b0b8cc;
  --dsh-trajectory-size: 10px;
  --dsh-trajectory-position: 0px;
  --dsh-trajectory-event-size: 8px;
  --dsh-trajectory-event-start: 0px;
  --dsh-trajectory-search-opacity: 1;
  --schedule-digits: 2ch;
  --segment-width: 50%;
  --dsw-alias-bg-base: var(--base);
  --dsw-alias-bg-layer-1: var(--layer-1);
  --dsw-alias-bg-l1: var(--layer-1);
  --dsw-alias-bg-layer-2: var(--layer-2);
  --dsw-alias-bg-l2: var(--layer-2);
  --dsw-alias-bg-layer-3: var(--layer-3);
  --dsw-alias-bg-mask-1: var(--mask);
  --dsw-alias-border-l1: var(--edge-1);
  --dsw-alias-border-l2: var(--edge-2);
  --dsw-alias-border-l3: var(--edge-3);
  --dsw-alias-border-l4: var(--edge-4);
  --dsw-alias-border-selected: var(--business);
  --dsw-alias-label-primary: var(--primary);
  --dsw-alias-label-secondary: var(--secondary);
  --dsw-alias-label-tertiary: var(--tertiary);
  --dsw-alias-label-caption: var(--caption);
  --dsw-alias-label-document-preview: var(--primary);
  --dsw-alias-link: var(--business);
  --dsw-alias-brand-primary-new-colorprimary-new-color: var(--brand);
  --dsw-alias-interactive-bg-hover: var(--hover);
  --dsw-alias-interactive-bg-active: var(--dsh-sample-active);
  --dsw-alias-interactive-bg-hover-solid: var(--dsh-sample-hover-solid);
  --dsw-alias-state-business-primary: var(--business);
  --dsw-alias-state-error-primary: var(--error);
  --dsw-alias-state-warn-tertiary: var(--warn-bg);
  --dsw-specific-input-major: var(--input-major);
  --dsw-specific-menu: var(--material);
  --dsw-specific-sidebar-nav-item-active: var(--dsh-sample-active);
  --dss-input-border: var(--edge-3);
  --dss-input-focus-border: var(--business);
  --dss-switch-fill: var(--edge-3);
  --dss-switch-checked-fill: var(--brand);
  --dsh-read-ink: var(--primary);
  --dsh-sample-input-fill: var(--input-major);
  --dsh-upload-fill: var(--brand);
  --dsh-model-picker-trigger-focus: var(--business);
`

/** 随包 Windows rc.5 ui-theme 的离线基准。类名仅为预览色域，不是宿主映射。 */
export const previewThemeStyles = `
.specimen-light, .specimen-dark { color: var(--primary); background: var(--base); ${sharedTokens} }
.specimen-light {
  color-scheme: light; --base:#fff; --layer-1:#fff; --layer-2:#fff; --primary:#0f1115; --secondary:#61666b;
  --brand:#0f1115; --on-brand:#fff; --switch-thumb:#fff; --edge-1:rgb(0 0 0 / .04); --edge-2:rgb(0 0 0 / .1);
  --edge-3:rgb(0 0 0 / .12); --edge-4:rgb(0 0 0 / .16); --business:#4176e6; --warning:#f59e0b;
  --hover:rgb(38 49 72 / .06); --material:rgb(252 253 254 / .7); --menu-stroke:var(--edge-1); --mask:rgb(0 0 0 / .24); --caption:#adb2b8;
  --layer-3:#f7f8fa; --layer-4:#eef1f4; --tertiary:#81858c; --error:#ec1313; --warn-edge:#f7ad31; --warn-bg:#fef5e7; --input-major:#fff;
  --success:#16a34a; --shared-success:#16a34a; --idle:#81858c; --disabled:#adb2b8;
  --dsh-sample-primary-hover:#43454a; --dsh-sample-active:rgb(38 49 72 / 10%); --dsh-sample-hover-solid:#f1f3f5; --dsh-sample-dimmed:#e1e5ee;
  --dsw-alias-bg-module-platform:#f5f6f8; --dsw-alias-bg-skeleton:rgb(0 0 0 / .06);
  --dsw-alias-bg-document-preview:#ebeef2; --dsw-alias-bg-document-selection:rgb(65 118 230 / .16);
  --dsw-alias-border-inverted:rgb(0 0 0 / .12); --dsw-alias-label-quaternary:#adb2b8; --dsw-alias-label-dimmed:#adb2b8;
  --dsw-alias-hovercard-label-primary:#0f1115; --dsw-alias-hovercard-label-secondary:#61666b; --dsw-alias-hovercard-label-tertiary:#81858c;
  --dsw-alias-interactive-bg-hover-accent:rgb(65 118 230 / .1); --dsw-alias-interactive-bg-hover-danger:rgb(236 19 19 / .08);
  --dsw-alias-card-fill:#f8f9fb; --dsw-alias-card-fill-hover:#f1f3f6; --dsw-alias-card-tile-fill:#f4f6f8;
  --dsw-alias-button-floating-fill:#fff; --dsw-alias-button-floating-hover:#f5f6f8; --dsw-alias-button-ghost-active-fill:rgb(38 49 72 / .1);
  --dsw-alias-markdown-code-block:#f6f8fa; --dsw-alias-markdown-code-block-banner:#eef1f4;
  --dsw-alias-onboarding-accent:#4176e6; --dsw-alias-onboarding-card-fill:#f8f9fb;
  --dsw-alias-onboarding-checkbox-border:rgb(0 0 0 / .2); --dsw-alias-onboarding-secondary-fill:#eef1f4;
  --dsw-gradient-onboarding-blue-stops:#dbeafe, #eff6ff; --dsw-gradient-onboarding-cyan-stops:#cffafe, #ecfeff; --dsw-gradient-onboarding-violet-stops:#ede9fe, #f5f3ff;
  --dsw-alias-scrollbar-bg-l2:rgb(0 0 0 / .16); --dsw-alias-settings-card-fill:#f8f9fb; --dsw-alias-settings-card-stroke:rgb(0 0 0 / .08);
  --dsw-alias-state-error-secondary:rgb(236 19 19 / .12); --dsw-alias-state-success-primary:#16a34a; --dsw-alias-state-warn-label:#b45309;
  --dsw-elevation-panel:0 4px 16px rgb(0 0 0 / .08); --dsw-elevation-prominent:0 8px 28px rgb(0 0 0 / .14);
}
.specimen-dark {
  color-scheme: dark; --base:#151517; --layer-1:#232324; --layer-2:#2c2c2e; --primary:#f9fafb; --secondary:#cfd3d6;
  --brand:#f9fafb; --on-brand:#0f1115; --switch-thumb:#adb2b8; --edge-1:rgb(255 255 255 / .06); --edge-2:rgb(255 255 255 / .12);
  --edge-3:rgb(255 255 255 / .16); --edge-4:rgb(255 255 255 / .2); --business:#7aaaff; --warning:#f59e0b;
  --hover:rgb(255 255 255 / .08); --material:rgb(48 49 54 / .64); --menu-stroke:var(--edge-3); --mask:rgb(0 0 0 / .5); --caption:#81858c;
  --layer-3:#353638; --layer-4:#3f4043; --tertiary:#adb2b8; --error:#f25a5a; --warn-edge:#f7ad31; --warn-bg:#27241f; --input-major:#2c2c2e;
  --success:#4ade80; --shared-success:#4ade80; --idle:#81858c; --disabled:#61666b;
  --dsh-sample-primary-hover:#ebeef2; --dsh-sample-active:rgb(255 255 255 / 14%); --dsh-sample-hover-solid:#353638; --dsh-sample-dimmed:#43454a;
  --dsw-alias-bg-module-platform:#2c2c2e; --dsw-alias-bg-skeleton:rgb(255 255 255 / .08);
  --dsw-alias-bg-document-preview:#151517; --dsw-alias-bg-document-selection:rgb(122 170 255 / .22);
  --dsw-alias-border-inverted:rgb(255 255 255 / .16); --dsw-alias-label-quaternary:#61666b; --dsw-alias-label-dimmed:#81858c;
  --dsw-alias-hovercard-label-primary:#f9fafb; --dsw-alias-hovercard-label-secondary:#cfd3d6; --dsw-alias-hovercard-label-tertiary:#adb2b8;
  --dsw-alias-interactive-bg-hover-accent:rgb(122 170 255 / .14); --dsw-alias-interactive-bg-hover-danger:rgb(242 90 90 / .12);
  --dsw-alias-card-fill:#232324; --dsw-alias-card-fill-hover:#2c2c2e; --dsw-alias-card-tile-fill:#2c2c2e;
  --dsw-alias-button-floating-fill:#2c2c2e; --dsw-alias-button-floating-hover:#353638; --dsw-alias-button-ghost-active-fill:rgb(255 255 255 / .14);
  --dsw-alias-markdown-code-block:#1e1f22; --dsw-alias-markdown-code-block-banner:#2c2c2e;
  --dsw-alias-onboarding-accent:#7aaaff; --dsw-alias-onboarding-card-fill:#232324;
  --dsw-alias-onboarding-checkbox-border:rgb(255 255 255 / .22); --dsw-alias-onboarding-secondary-fill:#2c2c2e;
  --dsw-gradient-onboarding-blue-stops:#1e3a5f, #172554; --dsw-gradient-onboarding-cyan-stops:#164e63, #083344; --dsw-gradient-onboarding-violet-stops:#3b0764, #2e1065;
  --dsw-alias-scrollbar-bg-l2:rgb(255 255 255 / .18); --dsw-alias-settings-card-fill:#232324; --dsw-alias-settings-card-stroke:rgb(255 255 255 / .1);
  --dsw-alias-state-error-secondary:rgb(242 90 90 / .16); --dsw-alias-state-success-primary:#4ade80; --dsw-alias-state-warn-label:#fbbf24;
  --dsw-elevation-panel:0 4px 16px rgb(0 0 0 / .28); --dsw-elevation-prominent:0 8px 28px rgb(0 0 0 / .42);
}
`
