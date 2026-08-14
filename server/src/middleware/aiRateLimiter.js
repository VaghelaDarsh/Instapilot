import rateLimit from 'express-rate-limit'

const WINDOW_MS = 60 * 60 * 1000
const MAX_GENERATIONS_PER_WINDOW = 20

// Scoped per authenticated user (falls back to IP) so one user can't burn the team's AI credits for everyone.
const aiRateLimiter = rateLimit({
  windowMs: WINDOW_MS,
  max: MAX_GENERATIONS_PER_WINDOW,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => req.user?._id?.toString() || req.ip,
  handler: (req, res) => {
    res.status(429).json({ success: false, error: 'AI generation rate limit exceeded. Please try again later.' })
  },
})

export default aiRateLimiter
