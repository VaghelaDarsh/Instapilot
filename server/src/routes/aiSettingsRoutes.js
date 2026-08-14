import { Router } from 'express'
import { authMiddleware } from '../middleware/authMiddleware.js'
import { getAiSettings, updateAiSettings } from '../controllers/aiSettingsController.js'

const router = Router()

router.use(authMiddleware)

router.get('/', getAiSettings)
router.patch('/', updateAiSettings)

export default router
