import Drive from '@adonisjs/drive/services/main'
import Media from '../models/media.js'
import { MultipartFile } from '@adonisjs/core/bodyparser'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { generateUniqueFilename } from '../utils/generate_unique_filename.js' // ← ADDED

type UploadSource = MultipartFile | Buffer | string | null

export class MediaUploader {
  private source: UploadSource | null = null
  private disk: string | null = null
  private directory = ''
  private customFilename: string | null = null

  static fromSource(source: UploadSource) {
    if (!source) {
      throw new Error('No upload source provided.')
    }

    const up = new MediaUploader()
    up.source = source
    return up
  }

  toDisk(disk: string) {
    this.disk = disk
    return this
  }

  toDirectory(directory: string) {
    this.directory = directory
    return this
  }

  toDestination(disk: string, directory: string) {
    this.disk = disk
    this.directory = directory
    return this
  }

  useFilename(name: string) {
    this.customFilename = name
    return this
  }

  /**
   * -------------------------------------------
   *  MAIN UPLOAD
   * -------------------------------------------
   */
  async upload(): Promise<Media> {
    if (!this.source) {
      throw new Error('No source provided to MediaUploader')
    }

    const { bytes, ext, mime, size, originalName } = await this.extractFileInfo(this.source)

    // Prefer custom filename → original filename → "file"
    const rawName = this.customFilename || originalName || 'file'

    // USE THE UTIL INSTEAD OF INTERNAL METHOD
    const filename = await generateUniqueFilename(
      rawName,
      ext,
      this.directory,
      this.disk ?? undefined
    )

    const key = this.directory ? `${this.directory}/${filename}` : filename

    const disk = this.disk ? Drive.use(this.disk) : Drive.use()
    await disk.put(key, bytes)

    return Media.create({
      disk: this.disk ?? 'default',
      directory: this.directory,
      filename,
      extension: ext,
      mimeType: mime, // EXACTLY AS YOUR ORIGINAL CODE USED
      aggregateType: mime.split('/')[0],
      size,
    })
  }

  /**
   * -------------------------------------------
   *  Extract bytes + extension + mimetype + name
   * -------------------------------------------
   */
  private async extractFileInfo(source: UploadSource) {
    // MultipartFile upload
    if (source instanceof MultipartFile) {
      const fsBytes = await readFile(source.tmpPath!)

      return {
        bytes: new Uint8Array(fsBytes),
        ext: source.extname ?? 'bin',
        mime: source.type ?? 'application/octet-stream',
        size: source.size,
        originalName: source.clientName
          ? path.basename(source.clientName, path.extname(source.clientName))
          : null,
      }
    }

    // Buffer upload
    if (source instanceof Buffer) {
      return {
        bytes: new Uint8Array(source),
        ext: 'bin',
        mime: 'application/octet-stream',
        size: source.byteLength,
        originalName: null,
      }
    }

    // Upload from string path
    if (typeof source === 'string') {
      const disk = this.disk ? Drive.use(this.disk) : Drive.use()

      try {
        const driveBytes = await disk.getBytes(source)
        return {
          bytes: driveBytes,
          ext: path.extname(source).replace('.', '') || 'bin',
          mime: 'application/octet-stream',
          size: driveBytes.byteLength,
          originalName: path.basename(source, path.extname(source)),
        }
      } catch {
        const fsBytes = await readFile(source)
        return {
          bytes: new Uint8Array(fsBytes),
          ext: path.extname(source).replace('.', '') || 'bin',
          mime: 'application/octet-stream',
          size: fsBytes.byteLength,
          originalName: path.basename(source, path.extname(source)),
        }
      }
    }

    throw new Error('Invalid upload source')
  }

  static async fromExistingMedia(media: Media) {
    const storage = media.disk ? Drive.use(media.disk) : Drive.use()

    const sourcePath = `${media.directory}/${media.filename}.${media.extension}`
    const bytes = await storage.getBytes(sourcePath)

    const up = new MediaUploader()
    up.source = Buffer.from(bytes)
    up.disk = media.disk
    up.directory = media.directory
    up.customFilename = media.filename // keep original filename (increment if needed)

    return up
  }
}
