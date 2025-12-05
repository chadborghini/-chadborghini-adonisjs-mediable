import Media from './models/media.js'
import Mediable from './models/mediable.js'

export type ModelIdType = string | number

export interface MediableModelInterface {
  getModelId(): ModelIdType
}

export interface MclModelManagerBindings {
  media: typeof Media
  mediable: typeof Mediable
}

export type MclModelManagerInterface = {
  [K in keyof MclModelManagerBindings]?: MclModelManagerBindings[K]
}

export interface MediaInterface {
  id: ModelIdType
  disk: string
  directory: string
  filename: string
  extension: string
  mimeType: string
  aggregateType: string
  size: number
  createdAt: any
  updatedAt: any
}

export interface MediableInterface {
  id: number
  mediaId: ModelIdType
  mediableType: string
  mediableId: ModelIdType
  tag: string
  createdAt: any
  updatedAt: any
}
