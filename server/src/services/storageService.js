import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
export const UPLOAD_DIR = path.join(__dirname, '..', '..', 'uploads')

fs.mkdirSync(UPLOAD_DIR, { recursive: true })

/**
 * Saves a file to local disk and returns its public URL and size.
 * Swap this implementation for an S3-compatible client later; callers only rely on
 * the { url, sizeBytes } shape, not on how/where the bytes are stored.
 */
export const saveFile = async (file) => {
  const filename = `${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(file.originalname)}`
  await fs.promises.writeFile(path.join(UPLOAD_DIR, filename), file.buffer)

  return {
    url: `/uploads/${filename}`,
    sizeBytes: file.size,
  }
}

/** Deletes a previously saved file given its public URL. No-op for non-local URLs. */
export const deleteFile = async (url) => {
  if (!url || !url.startsWith('/uploads/')) return
  const filePath = path.join(UPLOAD_DIR, path.basename(url))
  await fs.promises.unlink(filePath).catch(() => {})
}
