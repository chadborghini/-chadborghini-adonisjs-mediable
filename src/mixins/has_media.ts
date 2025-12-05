// src/mixins/has_media.ts

import type { NormalizeConstructor } from '@adonisjs/core/types/helpers'
import { BaseModel, beforeDelete } from '@adonisjs/lucid/orm'

import { Mcl } from '../mcl.js'
import { MediableModelInterface, ModelIdType } from '../types.js'
import Media from '../models/media.js'

export function hasMedia() {
  return <Model extends NormalizeConstructor<typeof BaseModel>>(superclass: Model) => {
    class HasMediaMixin extends superclass implements MediableModelInterface {
      @beforeDelete()
      public static async cleanupMedia(model: any) {
        const morph = model.constructor.name
        const id = model.getModelId()

        // 1. Delete pivot rows
        await model
          .related('media')
          .pivotQuery()
          .where('mediable_type', morph)
          .where('mediable_id', id)
          .delete()

        // 2. Delete actual media records (which triggers file deletion)
        const mediaList = await Mcl.model(model).getMedia()

        for (const media of mediaList) {
          await media.delete()
        }
      }

      /**
       * Must be implemented by the consumer model.
       */
      getModelId(): ModelIdType {
        throw new Error('You must implement getModelId() when using hasMedia()')
      }

      // ---------------------------------------------------------
      // MEDIA QUERY HELPERS
      // ---------------------------------------------------------

      media(tag?: string) {
        return Mcl.model(this).mediaQuery(tag)
      }

      async firstMedia(tag?: string) {
        return Mcl.model(this).firstMedia(tag)
      }

      async getMedia(tag?: string) {
        return Mcl.model(this).getMedia(tag)
      }

      // ---------------------------------------------------------
      // ATTACH / DETACH / SYNC
      // ---------------------------------------------------------

      async attachMedia(input: Media | number | (Media | number)[], tag: string = 'default') {
        return Mcl.model(this).attach(input, tag)
      }

      async detachMedia(input?: Media | number | (Media | number)[]) {
        return Mcl.model(this).detach(input)
      }

      async syncMedia(input: Media | number | (Media | number)[], tag: string = 'default') {
        return Mcl.model(this).sync(input, tag)
      }

      // ---------------------------------------------------------
      // CHECK
      // ---------------------------------------------------------

      async hasMedia(input: Media | number) {
        return Mcl.model(this).hasMedia(input)
      }

      // ---------------------------------------------------------
      // CLONE & ATTACH
      // ---------------------------------------------------------
      /**
       * cloneMedia(media, options)
       *
       * Example:
       *    await post.cloneMedia(avatar, { directory: 'posts/1', tag: 'avatar' })
       *
       * Options:
       *    directory: string (required)
       *    disk?: string
       *    tag?: string (defaults to "default")
       */
      async cloneMedia(media: Media, options: { directory: string; disk?: string; tag?: string }) {
        return Mcl.model(this).cloneMedia(media, options)
      }
    }

    return HasMediaMixin
  }
}
