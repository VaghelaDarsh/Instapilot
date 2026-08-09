import bcrypt from 'bcrypt'
import User from '../models/User.js'
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../utils/token.js'

const SALT_ROUNDS = 12
const REFRESH_COOKIE_NAME = 'refreshToken'
const REFRESH_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict',
  maxAge: 7 * 24 * 60 * 60 * 1000,
}

const toSafeUser = (user) => ({
  id: user._id,
  fullName: user.fullName,
  companyName: user.companyName,
  email: user.email,
  role: user.role,
  twoFactorEnabled: user.twoFactorEnabled,
})

// Signs a fresh token pair, sets the refresh token as an httpOnly cookie, and returns the access token.
const issueTokens = (res, user) => {
  const payload = { id: user._id, role: user.role }
  const accessToken = signAccessToken(payload)
  const refreshToken = signRefreshToken(payload)
  res.cookie(REFRESH_COOKIE_NAME, refreshToken, REFRESH_COOKIE_OPTIONS)
  return accessToken
}

export const register = async (req, res) => {
  try {
    const { fullName, companyName, email, password, role } = req.body
    if (!fullName || !email || !password) {
      return res.status(400).json({ success: false, error: 'fullName, email and password are required' })
    }

    const existing = await User.findOne({ email: email.toLowerCase() })
    if (existing) {
      return res.status(409).json({ success: false, error: 'Email already registered' })
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS)
    const user = await User.create({ fullName, companyName, email, passwordHash, role })

    const accessToken = issueTokens(res, user)
    res.status(201).json({ success: true, data: { user: toSafeUser(user), accessToken } })
  } catch (error) {
    res.status(500).json({ success: false, error: error.message })
  }
}

export const login = async (req, res) => {
  try {
    const { email, password } = req.body
    if (!email || !password) {
      return res.status(400).json({ success: false, error: 'email and password are required' })
    }

    const user = await User.findOne({ email: email.toLowerCase() })
    const isMatch = user && (await bcrypt.compare(password, user.passwordHash))
    if (!isMatch) {
      return res.status(401).json({ success: false, error: 'Invalid credentials' })
    }

    const accessToken = issueTokens(res, user)
    res.json({ success: true, data: { user: toSafeUser(user), accessToken } })
  } catch (error) {
    res.status(500).json({ success: false, error: error.message })
  }
}

export const refresh = async (req, res) => {
  try {
    const token = req.cookies?.[REFRESH_COOKIE_NAME]
    if (!token) {
      return res.status(401).json({ success: false, error: 'Missing refresh token' })
    }

    const decoded = verifyRefreshToken(token)
    const user = await User.findById(decoded.id)
    if (!user) {
      return res.status(401).json({ success: false, error: 'Invalid refresh token' })
    }

    const accessToken = issueTokens(res, user)
    res.json({ success: true, data: { user: toSafeUser(user), accessToken } })
  } catch (error) {
    res.status(401).json({ success: false, error: 'Invalid or expired refresh token' })
  }
}

export const logout = async (req, res) => {
  res.clearCookie(REFRESH_COOKIE_NAME, REFRESH_COOKIE_OPTIONS)
  res.json({ success: true, data: null })
}
