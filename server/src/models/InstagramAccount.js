import mongoose from 'mongoose'

const instagramAccountSchema = new mongoose.Schema(
  {
    handle: { type: String, required: true, trim: true },
    displayName: { type: String, required: true, trim: true },
    accountType: { type: String, enum: ['business', 'creator'], required: true },
    followers: { type: Number, default: 0 },
    following: { type: Number, default: 0 },
    postsCount: { type: Number, default: 0 },
    connected: { type: Boolean, default: true },
    autoPosting: { type: Boolean, default: false },
    ownerTeamId: { type: mongoose.Schema.Types.ObjectId, ref: 'Team', required: true },
    // Instagram-scoped user id from the Graph API; set once the account completes OAuth.
    igUserId: { type: String, trim: true },
    // AES-256-GCM encrypted long-lived access token; excluded from queries unless explicitly selected.
    accessTokenEncrypted: { type: String, select: false },
    tokenExpiresAt: { type: Date },
  },
  { timestamps: true },
)

// A handle only needs to be unique within a given team, not globally.
instagramAccountSchema.index({ ownerTeamId: 1, handle: 1 }, { unique: true })

export default mongoose.model('InstagramAccount', instagramAccountSchema)
