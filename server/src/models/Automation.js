import mongoose from 'mongoose'

const automationSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    cronExpression: { type: String, required: true },
    contentType: { type: String, enum: ['post', 'reel', 'story', 'carousel'], required: true },
    prompt: { type: String, required: true, trim: true },
    autoPublish: { type: Boolean, default: false },
    enabled: { type: Boolean, default: true },
    instagramAccountId: { type: mongoose.Schema.Types.ObjectId, ref: 'InstagramAccount', required: true },
  },
  { timestamps: true },
)

export default mongoose.model('Automation', automationSchema)
