import Notification from '../models/Notification.js'
import { ok, fail } from '../utils/apiResponse.js'
import { parseListQuery, buildMeta } from '../utils/queryBuilder.js'

export const listNotifications = async (req, res) => {
  try {
    const { page, limit, skip, sort, filter } = parseListQuery(req.query, {
      allowedSort: ['createdAt'],
      allowedFilters: { read: 'boolean', type: 'string' },
    })

    const scopedFilter = { ...filter, userId: req.user._id }

    const [notifications, total] = await Promise.all([
      Notification.find(scopedFilter).sort(sort).skip(skip).limit(limit),
      Notification.countDocuments(scopedFilter),
    ])

    ok(res, notifications, buildMeta(page, limit, total))
  } catch (error) {
    fail(res, 500, error.message)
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
