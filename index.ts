/*
|--------------------------------------------------------------------------
| Package entrypoint
|--------------------------------------------------------------------------
|
| Export values from the package entrypoint as you see fit.
|
*/
import media from './src/models/media.js'
import mediable from './src/models/mediable.js'

export const Media = media
export const Mediable = mediable

export { configure } from './configure.js'
export { stubsRoot } from './stubs/main.js'
export { MediableMorphMap, getClassPath } from './src/decorators.js'
export { hasMedia } from './src/mixins/has_media.js'
export { Mcl, MclManager } from './src/mcl.js'
export { MediaUploader } from './src/services/media_uploader.js'
