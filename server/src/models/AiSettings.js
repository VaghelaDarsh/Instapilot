import mongoose from 'mongoose'

// One document per team; holds defaults for the AI Content Studio (Phase 9).
const aiSettingsSchema = new mongoose.Schema(
  {
    teamId: { type: mongoose.Schema.Types.ObjectId, ref: 'Team', required: true, unique: true },
    openaiApiKey: { type: String, default: '' },
    defaultPrompt: { type: String, default: '', trim: true },
    brandVoice: { type: String, default: 'Energetic & motivating' },
    defaultLanguage: { type: String, default: 'English' },
    defaultCaptionLength: { type: String, enum: ['short', 'medium', 'long'], default: 'medium' },
    defaultCreativity: { type: Number, min: 0, max: 100, default: 70 },
    defaultImageStyle: { type: String, default: 'Cinematic' },
  },
  { timestamps: true },
)

export default mongoose.model('AiSettings', aiSettingsSchema)
