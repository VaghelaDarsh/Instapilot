import bcrypt from 'bcrypt'
import User from '../models/User.js'

const SALT_ROUNDS = 12

const toSafeUser = (user) => ({
  id: user._id,
  fullName: user.fullName,
  companyName: user.companyName,
  email: user.email,
  role: user.role,
  twoFactorEnabled: user.twoFactorEnabled,
  createdAt: user.createdAt,
})

export const getMe = async (req, res) => {
  res.json({ success: true, data: toSafeUser(req.user) })
}

export const updateMe = async (req, res) => {
  try {
    const { fullName, companyName, twoFactorEnabled, password } = req.body
    const user = await User.findById(req.user._id)

    if (fullName !== undefined) user.fullName = fullName
    if (companyName !== undefined) user.companyName = companyName
    if (twoFactorEnabled !== undefined) user.twoFactorEnabled = twoFactorEnabled
    if (password) user.passwordHash = await bcrypt.hash(password, SALT_ROUNDS)

    await user.save()
    res.json({ success: true, data: toSafeUser(user) })
  } catch (error) {
    res.status(400).json({ success: false, error: error.message })
  }
}
