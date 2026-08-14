import Automation from '../models/Automation.js'
import InstagramAccount from '../models/InstagramAccount.js'
import { ok, fail } from '../utils/apiResponse.js'
import { parseListQuery, buildMeta } from '../utils/queryBuilder.js'

const getTeamAccountIds = async (teamId) => {
  const accounts = await InstagramAccount.find({ ownerTeamId: teamId }).select('_id')
  return accounts.map((account) => account._id)
}

// Loads an automation and confirms its Instagram account belongs to the requesting user's team.
const findScopedAutomation = async (automationId, teamId) => {
  const automation = await Automation.findById(automationId)
  if (!automation) return null

  const account = await InstagramAccount.findOne({ _id: automation.instagramAccountId, ownerTeamId: teamId })
  if (!account) return null

  return automation
}

export const listAutomations = async (req, res) => {
  try {
    const accountIds = await getTeamAccountIds(req.user.teamId)
    const { page, limit, skip, sort, filter } = parseListQuery(req.query, {
      allowedSort: ['createdAt', 'name'],
      allowedFilters: { enabled: 'boolean', contentType: 'string' },
      searchFields: ['name', 'prompt'],
    })

    const scopedFilter = { ...filter, instagramAccountId: { $in: accountIds } }

    const [automations, total] = await Promise.all([
      Automation.find(scopedFilter).sort(sort).skip(skip).limit(limit),
      Automation.countDocuments(scopedFilter),
    ])

    ok(res, automations, buildMeta(page, limit, total))
  } catch (error) {
    fail(res, 500, error.message)
  }
}

export const getAutomation = async (req, res) => {
  try {
    const automation = await findScopedAutomation(req.params.id, req.user.teamId)
    if (!automation) {
      return res.status(404).json({ success: false, error: 'Automation not found' })
    }

    res.json({ success: true, data: automation })
  } catch (error) {
    res.status(500).json({ success: false, error: error.message })
  }
}

export const createAutomation = async (req, res) => {
  try {
    const { name, cronExpression, contentType, prompt, autoPublish, enabled, instagramAccountId } = req.body
    if (!name || !cronExpression || !contentType || !prompt || !instagramAccountId) {
      return res
        .status(400)
        .json({ success: false, error: 'name, cronExpression, contentType, prompt and instagramAccountId are required' })
    }

    const account = await InstagramAccount.findOne({ _id: instagramAccountId, ownerTeamId: req.user.teamId })
    if (!account) {
      return res.status(404).json({ success: false, error: 'Instagram account not found' })
    }

    const automation = await Automation.create({
      name,
      cronExpression,
      contentType,
      prompt,
      autoPublish,
      enabled,
      instagramAccountId,
    })

    res.status(201).json({ success: true, data: automation })
  } catch (error) {
    res.status(400).json({ success: false, error: error.message })
  }
}

export const updateAutomation = async (req, res) => {
  try {
    const automation = await findScopedAutomation(req.params.id, req.user.teamId)
    if (!automation) {
      return res.status(404).json({ success: false, error: 'Automation not found' })
    }

    const allowedFields = ['name', 'cronExpression', 'contentType', 'prompt', 'autoPublish', 'enabled']
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        automation[field] = req.body[field]
      }
    })

    await automation.save()
    res.json({ success: true, data: automation })
  } catch (error) {
    res.status(400).json({ success: false, error: error.message })
  }
}

export const deleteAutomation = async (req, res) => {
  try {
    const automation = await findScopedAutomation(req.params.id, req.user.teamId)
    if (!automation) {
      return res.status(404).json({ success: false, error: 'Automation not found' })
    }

    await automation.deleteOne()
    res.json({ success: true, data: null })
  } catch (error) {
    res.status(500).json({ success: false, error: error.message })
  }
}

export const toggleAutomation = async (req, res) => {
  try {
    const automation = await findScopedAutomation(req.params.id, req.user.teamId)
    if (!automation) {
      return res.status(404).json({ success: false, error: 'Automation not found' })
    }

    automation.enabled = !automation.enabled
    await automation.save()

    res.json({ success: true, data: automation })
  } catch (error) {
    res.status(400).json({ success: false, error: error.message })
  }
}
