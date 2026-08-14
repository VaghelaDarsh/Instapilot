import InstagramSettings from '../models/InstagramSettings.js'

const ALLOWED_FIELDS = [
  'defaultPostTime',
  'autoPublish',
  'requireApproval',
  'autoReplyComments',
  'autoStoryReposts',
  'autoHashtags',
  'timezone',
  'watermark',
  'notifyOnPublish',
  'notifyOnError',
  'weeklySummaryEmail',
]

export const getInstagramSettings = async (req, res) => {
  try {
    const settings = await InstagramSettings.findOneAndUpdate(
      { teamId: req.user.teamId },
      { $setOnInsert: { teamId: req.user.teamId } },
      { new: true, upsert: true },
    )
    res.json({ success: true, data: settings })
  } catch (error) {
    res.status(500).json({ success: false, error: error.message })
  }
}

export const updateInstagramSettings = async (req, res) => {
  try {
    const updates = {}
    ALLOWED_FIELDS.forEach((field) => {
      if (req.body[field] !== undefined) updates[field] = req.body[field]
    })

    const settings = await InstagramSettings.findOneAndUpdate(
      { teamId: req.user.teamId },
      { $set: updates, $setOnInsert: { teamId: req.user.teamId } },
      { new: true, upsert: true, runValidators: true },
    )
    res.json({ success: true, data: settings })
  } catch (error) {
    res.status(400).json({ success: false, error: error.message })
  }
}
