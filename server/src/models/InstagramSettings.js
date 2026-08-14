import mongoose from 'mongoose'

// One document per team; holds default publishing/engagement/region toggles (Phase 10).
const instagramSettingsSchema = new mongoose.Schema(
  {
    teamId: { type: mongoose.Schema.Types.ObjectId, ref: 'Team', required: true, unique: true },
    defaultPostTime: { type: String, default: '09:00' },
    autoPublish: { type: Boolean, default: true },
    requireApproval: { type: Boolean, default: false },
    autoReplyComments: { type: Boolean, default: true },
    autoStoryReposts: { type: Boolean, default: true },
    autoHashtags: { type: Boolean, default: true },
    timezone: { type: String, default: '(GMT-5) New York' },
    watermark: { type: Boolean, default: false },
    notifyOnPublish: { type: Boolean, default: true },
    notifyOnError: { type: Boolean, default: true },
    weeklySummaryEmail: { type: Boolean, default: true },
  },
  { timestamps: true },
)

export default mongoose.model('InstagramSettings', instagramSettingsSchema)
