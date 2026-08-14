import mongoose from 'mongoose'

const mediaAssetSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    type: { type: String, enum: ['image', 'video'], required: true },
    folder: {
      type: String,
      enum: ['Generated Images', 'Videos', 'Reels', 'Drafts', 'Published'],
      default: 'Generated Images',
    },
    sizeBytes: { type: Number, required: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true },
)

export default mongoose.model('MediaAsset', mediaAssetSchema)
