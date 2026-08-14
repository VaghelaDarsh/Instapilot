import mongoose from 'mongoose'

const teamSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    members: [
      {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
        role: { type: String, enum: ['owner', 'admin', 'editor', 'viewer'], required: true },
      },
    ],
  },
  { timestamps: true },
)

export default mongoose.model('Team', teamSchema)
