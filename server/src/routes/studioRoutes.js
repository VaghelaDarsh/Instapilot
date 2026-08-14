import { Router } from 'express'
import { authMiddleware } from '../middleware/authMiddleware.js'
import aiRateLimiter from '../middleware/aiRateLimiter.js'
import { generateContent } from '../controllers/studioController.js'

const router = Router()

router.use(authMiddleware)

router.post('/generate', aiRateLimiter, generateContent)

export default router
