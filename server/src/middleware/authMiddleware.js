import User from '../models/User.js'
import { verifyAccessToken } from '../utils/token.js'

/** Verifies the Bearer access token and attaches the authenticated user to req.user. */
export const authMiddleware = async (req, res, next) => {
  try {
    const [scheme, token] = (req.headers.authorization || '').split(' ')
    if (scheme !== 'Bearer' || !token) {
      return res.status(401).json({ success: false, error: 'Missing or malformed authorization header' })
    }

    const decoded = verifyAccessToken(token)
    const user = await User.findById(decoded.id).select('-passwordHash')
    if (!user) {
      return res.status(401).json({ success: false, error: 'User not found' })
    }

    req.user = user
    next()
  } catch (error) {
    res.status(401).json({ success: false, error: 'Invalid or expired token' })
  }
}

/** RBAC guard; use after authMiddleware, e.g. requireRole('owner', 'admin'). */
export const requireRole = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return res.status(403).json({ success: false, error: 'Insufficient permissions' })
  }
  next()
}
