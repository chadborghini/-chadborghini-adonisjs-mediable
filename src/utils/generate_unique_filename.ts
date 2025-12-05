import Drive from '@adonisjs/drive/services/main'

/**
 * Generate an incrementing filename if the target already exists.
 *
 * base: "pic"
 * ext: "png"
 * directory: "avatars"
 *
 * Result: "pic.png" OR "pic_01.png" OR "pic_02.png"
 */
export async function generateUniqueFilename(
  base: string,
  ext: string,
  directory: string = '',
  diskName?: string
): Promise<string> {
  const disk = diskName ? Drive.use(diskName) : Drive.use()

  const cleanedExt = ext.replace('.', '')
  const original = `${base}.${cleanedExt}`

  const dir = directory ? `${directory}/` : ''
  const originalKey = `${dir}${original}`

  if (!(await disk.exists(originalKey))) {
    return original
  }

  let counter = 1
  while (true) {
    const suffix = counter.toString().padStart(2, '0')
    const attempt = `${base}_${suffix}.${cleanedExt}`
    const attemptKey = `${dir}${attempt}`

    if (!(await disk.exists(attemptKey))) {
      return attempt
    }

    counter++
  }
}
