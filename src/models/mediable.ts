// src/models/mediable.ts
import { DateTime } from 'luxon'
import { BaseModel, column } from '@adonisjs/lucid/orm'
import { MediableInterface, ModelIdType } from '../types.js'

export default class Mediable extends BaseModel implements MediableInterface {
  public static table = 'mediables'

  @column({ isPrimary: true })
  declare id: number

  @column({ columnName: 'media_id' })
  declare mediaId: ModelIdType

  @column({ columnName: 'mediable_type' })
  declare mediableType: string

  @column({ columnName: 'mediable_id' })
  declare mediableId: ModelIdType

  @column()
  declare tag: string

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime
}
