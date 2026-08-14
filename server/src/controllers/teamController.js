import crypto from 'crypto'
import bcrypt from 'bcrypt'
import Team from '../models/Team.js'
import User from '../models/User.js'
import Notification from '../models/Notification.js'
import { ok, created, fail } from '../utils/apiResponse.js'
import { paginateArray } from '../utils/queryBuilder.js'

const SALT_ROUNDS = 12

export const listMembers = async (req, res) => {
  try {
    const team = await Team.findById(req.user.teamId).populate('members.userId', 'fullName email role twoFactorEnabled')
    if (!team) {
      return fail(res, 404, 'Team not found')
    }

    const page = Math.max(parseInt(req.query.page, 10) || 1, 1)
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 200)
    const { role, search } = req.query

    let members = team.members
    if (role) members = members.filter((member) => member.role === role)
    if (search) {
      const term = search.toLowerCase()
      members = members.filter((member) => {
        const user = member.userId
        return user?.fullName?.toLowerCase().includes(term) || user?.email?.toLowerCase().includes(term)
      })
    }

    const { data, meta } = paginateArray(members, { page, limit })
    ok(res, data, meta)
  } catch (error) {
    fail(res, 500, error.message)
  }
}

export const inviteMember = async (req, res) => {
  try {
    const { email, fullName, role = 'editor' } = req.body
    if (!email || !fullName) {
      return res.status(400).json({ success: false, error: 'email and fullName are required' })
    }

    const team = await Team.findById(req.user.teamId)
    if (!team) {
      return res.status(404).json({ success: false, error: 'Team not found' })
    }

    // Invited users get a pending account with an unguessable, unknown password
    // until a proper accept-invite/reset-password flow lands.
    let invitedUser = await User.findOne({ email: email.toLowerCase() })
    if (!invitedUser) {
      const placeholderPassword = crypto.randomBytes(32).toString('hex')
      const passwordHash = await bcrypt.hash(placeholderPassword, SALT_ROUNDS)
      invitedUser = await User.create({ fullName, email, passwordHash, role, teamId: team._id })
    }

    const alreadyMember = team.members.some((member) => member.userId.equals(invitedUser._id))
    if (!alreadyMember) {
      team.members.push({ userId: invitedUser._id, role })
      await team.save()
    }

    await Notification.create({
      type: 'team_invite',
      message: `You've been invited to join ${team.name} as ${role}.`,
      userId: invitedUser._id,
    })

    res.status(201).json({ success: true, data: { userId: invitedUser._id, email: invitedUser.email, role } })
  } catch (error) {
    res.status(400).json({ success: false, error: error.message })
  }
}

export const removeMember = async (req, res) => {
  try {
    const team = await Team.findById(req.user.teamId)
    if (!team) {
      return res.status(404).json({ success: false, error: 'Team not found' })
    }

    team.members = team.members.filter((member) => !member.userId.equals(req.params.userId))
    await team.save()

    res.json({ success: true, data: null })
  } catch (error) {
    res.status(500).json({ success: false, error: error.message })
  }
}
