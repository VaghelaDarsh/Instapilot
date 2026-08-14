import mongoose from 'mongoose'

// Historical data point for an Instagram account; populated once real Graph API
// polling/webhooks land. Analytics falls back to mock series while this is empty.
const analyticsSnapshotSchema = new mongoose.Schema(
  {
    instagramAccountId: { type: mongoose.Schema.Types.ObjectId, ref: 'InstagramAccount', required: true },
    followers: { type: Number, default: 0 },
    reach: { type: Number, default: 0 },
    likes: { type: Number, default: 0 },
    comments: { type: Number, default: 0 },
    shares: { type: Number, default: 0 },
    capturedAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
)

export default mongoose.model('AnalyticsSnapshot', analyticsSnapshotSchema)
