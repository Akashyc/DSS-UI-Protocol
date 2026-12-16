import { buildNativePreview } from './build-native-preview.ts'
import { buildSkinPreview } from './build-skin-preview.ts'
import { resolveSkin } from './skin-target.ts'

const skin = await resolveSkin()
await buildNativePreview()
await buildSkinPreview(skin)
