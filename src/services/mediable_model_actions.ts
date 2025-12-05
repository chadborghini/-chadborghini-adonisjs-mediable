// src/services/mediable_model_actions.ts

import { getClassPath } from '../decorators.js'
import ModelManager from '../model_manager.js'
import { ModelIdType, MediableModelInterface } from '../types.js'
import Media from '../models/media.js'
import { MediaUploader } from './media_uploader.js'

export type MediaInput = Media | number | (Media | number)[]

export class MediableModelActions<T extends MediableModelInterface> {
  constructor(
    private modelManager: ModelManager,
    private model: T
  ) {}

  private getModelId(): ModelIdType {
    return this.model.getModelId()
  }

  private getModelType(): string {
    const ctor = this.model.constructor as any
    return ctor.prototype.__morphMapName || getClassPath(ctor)
  }

  private resolveMediaId(media: Media | number): ModelIdType {
    return media instanceof Media ? media.id : media
  }

  private normalize(input: MediaInput): (Media | number)[] {
    return Array.isArray(input) ? input : [input]
  }

  // ---------------------------------------------------------
  // ATTACH (with optional tag)
  // ---------------------------------------------------------
  async attach(input: MediaInput, tag: string = 'default') {
    const MediableModel = this.modelManager.getModel('mediable')
    const items = this.normalize(input)

    for (const item of items) {
      await MediableModel.create({
        mediableType: this.getModelType(),
        mediableId: this.getModelId(),
        mediaId: this.resolveMediaId(item),
        tag,
      })
    }
  }

  // ---------------------------------------------------------
  // DETACH (NO TAG PARAM)
  // ---------------------------------------------------------
  async detach(input?: MediaInput) {
    const MediableModel = this.modelManager.getModel('mediable')

    const baseQuery = MediableModel.query()
      .where('mediable_type', this.getModelType())
      .where('mediable_id', this.getModelId())

    if (!input) {
      await baseQuery.delete()
      return
    }

    const items = this.normalize(input)
    const ids = items.map((item) => this.resolveMediaId(item))

    await baseQuery.whereIn('media_id', ids).delete()
  }

  // ---------------------------------------------------------
  // SYNC (tag required)
  // ---------------------------------------------------------
  async sync(input: MediaInput, tag: string = 'default') {
    const MediableModel = this.modelManager.getModel('mediable')

    await MediableModel.query()
      .where('mediable_type', this.getModelType())
      .where('mediable_id', this.getModelId())
      .where('tag', tag)
      .delete()

    await this.attach(input, tag)
  }

  // ---------------------------------------------------------
  // MEDIA QUERY (TAG OPTIONAL)
  // ---------------------------------------------------------
  mediaQuery(tag?: string) {
    const MediaModel = this.modelManager.getModel('media')
    const MediableModel = this.modelManager.getModel('mediable')

    const subquery = MediableModel.query()
      .select('media_id')
      .where('mediable_type', this.getModelType())
      .where('mediable_id', this.getModelId())

    // Only apply tag filter if provided
    if (tag) {
      subquery.where('tag', tag)
    }

    return MediaModel.query().whereIn('id', subquery)
  }

  // ---------------------------------------------------------
  // GET (TAG OPTIONAL)
  // ---------------------------------------------------------
  async getMedia(tag?: string) {
    return this.mediaQuery(tag)
  }

  async firstMedia(tag?: string) {
    return this.mediaQuery(tag).first()
  }

  // ---------------------------------------------------------
  // HAS MEDIA?
  // ---------------------------------------------------------
  async hasMedia(input: Media | number) {
    const MediableModel = this.modelManager.getModel('mediable')

    const query = MediableModel.query()
      .where('mediable_type', this.getModelType())
      .where('mediable_id', this.getModelId())
      .where('media_id', this.resolveMediaId(input))

    return !!(await query.first())
  }

  async cloneMedia(
    media: Media,
    { directory, disk, tag = 'default' }: { directory: string; disk?: string; tag?: string }
  ) {
    if (!directory) {
      throw new Error('cloneAndAttach() requires a "directory" parameter.')
    }

    // 1. Convert existing media into uploader
    const uploader = await MediaUploader.fromExistingMedia(media)

    // 2. Apply overrides
    uploader.toDirectory(directory)
    if (disk) uploader.toDisk(disk)

    // 3. Upload clone (uses filename incrementing, mimeType, aggregateType, etc)
    const cloned = await uploader.upload()

    // 4. Attach using existing attach()
    await this.attach(cloned, tag)

    return cloned
  }
}
