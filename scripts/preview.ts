import { buildNativePreview } from './build-native-preview.ts'
import './build-protocol.ts'
import { buildSkinPreview } from './build-skin-preview.ts'

await buildNativePreview()
await buildSkinPreview()
