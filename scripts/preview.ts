import { buildNativePreview } from './build-native-preview.ts'
import './build-protocol.ts'
import { buildSkinPreview } from './build-skin-preview.ts'
import { prepareGallery } from './preview/prepare-gallery.ts'

const gallery = prepareGallery()
await buildNativePreview(gallery)
await buildSkinPreview(gallery)
