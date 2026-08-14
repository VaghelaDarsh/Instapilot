import MediaAsset from '../models/MediaAsset.js'
import { saveFile, deleteFile } from '../services/storageService.js'

export const listMedia = async (req, res) => {
  try {
    const { folder } = req.query
    const filter = { createdBy: req.user._id }
    if (folder) filter.folder = folder

    const assets = await MediaAsset.find(filter).sort({ createdAt: -1 })
    res.json({ success: true, data: assets })
  } catch (error) {
    res.status(500).json({ success: false, error: error.message })
  }
}

export const uploadMedia = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, error: 'No file uploaded' })
    }

    const { folder } = req.body
    const type = req.file.mimetype.startsWith('video') ? 'video' : 'image'
    const { url, sizeBytes } = await saveFile(req.file)

    const asset = await MediaAsset.create({
      url,
      type,
      folder,
      sizeBytes,
      createdBy: req.user._id,
    })

    res.status(201).json({ success: true, data: asset })
  } catch (error) {
    res.status(400).json({ success: false, error: error.message })
  }
}

export const deleteMedia = async (req, res) => {
  try {
    const asset = await MediaAsset.findOne({ _id: req.params.id, createdBy: req.user._id })
    if (!asset) {
      return res.status(404).json({ success: false, error: 'Media asset not found' })
    }

    await deleteFile(asset.url)
    await asset.deleteOne()

    res.json({ success: true, data: null })
  } catch (error) {
    res.status(500).json({ success: false, error: error.message })
  }
}
