import mongoose from 'mongoose'

const postSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ['post', 'reel', 'story', 'carousel'], required: true },
    caption: { type: String, trim: true },
    hashtags: { type: [String], default: [] },
    mediaUrl: { type: String },
    status: { type: String, enum: ['draft', 'scheduled', 'published', 'failed'], default: 'draft' },
    scheduledAt: { type: Date },
    publishedAt: { type: Date },
    // Instagram media id returned by the Graph API once the post is actually published.
    externalMediaId: { type: String },
    instagramAccountId: { type: mongoose.Schema.Types.ObjectId, ref: 'InstagramAccount', required: true },
    generatedByAI: { type: Boolean, default: false },
  },
  { timestamps: true },
)

// Scheduled posts must declare a scheduledAt that isn't in the past.
postSchema.pre('save', function rejectPastSchedule(next) {
  if (this.status === 'scheduled') {
    if (!this.scheduledAt) {
      return next(new Error('scheduledAt is required for scheduled posts'))
    }
    if (this.scheduledAt.getTime() < Date.now()) {
      return next(new Error('scheduledAt cannot be in the past for a scheduled post'))
    }
  }
  next()
})

export default mongoose.model('Post', postSchema)
