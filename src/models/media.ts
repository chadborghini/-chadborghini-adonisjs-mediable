// src/models/media.ts
import { DateTime } from 'luxon'
import { BaseModel, beforeDelete, column } from '@adonisjs/lucid/orm'
import { MediaInterface, ModelIdType } from '../types.js'
import { MorphMap } from '@holoyan/morph-map-js'
import drive from '@adonisjs/drive/services/main'

@MorphMap('media') // you can choose another alias
export default class Media extends BaseModel implements MediaInterface {
  public static table = 'media'

  getModelId(): ModelIdType {
    return this.id
  }

  @column({ isPrimary: true })
  declare id: ModelIdType

  @column()
  declare disk: string

  @column()
  declare directory: string

  @column()
  declare filename: string

  @column()
  declare extension: string

  @column({ columnName: 'mime_type' })
  declare mimeType: string

  @column({ columnName: 'aggregate_type' })
  declare aggregateType: string

  @column()
  declare size: number

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime

  /**
   * Delete the physical file before the DB record is deleted.
   */
  @beforeDelete()
  public static async removeFile(media: Media) {
    try {
      const disk = drive.use(media.disk)
      const fullPath = `${media.directory}/${media.filename}`

      const exists = await disk.exists(fullPath)
      if (exists) {
        await disk.delete(fullPath)
      }
    } catch (error) {
      console.error('Failed to delete media file:', error)
    }
  }

  /**
   * Returns a public URL for this media file.
   */
  public async getUrl(): Promise<string> {
    const disk = drive.use(this.disk)
    const fullPath = `${this.directory}/${this.filename}`

    return disk.getUrl(fullPath)
  }
}
