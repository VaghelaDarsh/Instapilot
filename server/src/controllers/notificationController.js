import Notification from '../models/Notification.js'

export const listNotifications = async (req, res) => {
  try {
    const { limit } = req.query
    let query = Notification.find({ userId: req.user._id }).sort({ createdAt: -1 })
    if (limit) query = query.limit(Number(limit))

    const notifications = await query
    res.json({ success: true, data: notifications })
  } catch (error) {
    res.status(500).json({ success: false, error: error.message })
  }
}

export const markRead = async (req, res) => {
  try {
    const notification = await Notification.findOne({ _id: req.params.id, userId: req.user._id })
    if (!notification) {
      return res.status(404).json({ success: false, error: 'Notification not found' })
    }

    notification.read = true
    await notification.save()

    res.json({ success: true, data: notification })
  } catch (error) {
    res.status(400).json({ success: false, error: error.message })
  }
}

export const markAllRead = async (req, res) => {
  try {
    await Notification.updateMany({ userId: req.user._id, read: false }, { $set: { read: true } })
    res.json({ success: true, data: null })
  } catch (error) {
    res.status(500).json({ success: false, error: error.message })
  }
}
