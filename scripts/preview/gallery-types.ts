export interface SkinPreview {
  renderPage(name: string, html: string): string | Promise<string>
  finish?(output: URL): void | Promise<void>
}

export interface SkinPreviewModule {
  createPreview(context: { compiledSkinDirectory: URL }): SkinPreview | Promise<SkinPreview>
}
