import type { SkinRule, StylePart } from '../../packages/ui/index.ts'

export interface SkinPreview {
  renderPage(name: string, html: string): string | Promise<string>
  finish?(output: URL): void | Promise<void>
}

export interface SkinPreviewModule {
  createPreview(context: { compiledSkinDirectory: URL }): SkinPreview | Promise<SkinPreview>
}

export type GalleryLibraryRef = Readonly<{ part: StylePart } | { export: string }>

export type GalleryMigration = Readonly<
  ({ status: 'library' | 'reuse'; library: GalleryLibraryRef } | { status: 'host' | 'gap' | 'na' | 'pending'; evidence: string; reason: string }) & {
    mappingRule?: SkinRule
  }
>

export type GalleryMigrationState = GalleryMigration | Readonly<{ status: 'pending' }>

/** Ref 使用现有联结语法，只标注本示例已经关联的登记部位。 */
export type GalleryMigrationMark = GalleryMigration & Readonly<{ ref: string }>

export interface GalleryExample {
  readonly title: string
  readonly evidence: string
  readonly markup: string
  readonly kind: 'interactive' | 'static'
  readonly refs: readonly string[]
  readonly migration?: readonly GalleryMigrationMark[]
}

export interface GalleryCard {
  readonly id: string
  readonly title: string
  readonly section: string
  readonly keywords?: string
  readonly examples: readonly GalleryExample[]
}

export interface GalleryGap {
  readonly refs: readonly string[]
  readonly status: 'unverified' | 'host' | 'na'
  readonly reason: string
}

export interface GalleryPack {
  readonly files: readonly string[]
  readonly cards: readonly GalleryCard[]
  readonly gaps?: readonly GalleryGap[]
  readonly styles?: string
}
