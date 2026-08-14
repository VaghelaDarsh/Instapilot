import { Router } from 'express'
import { authMiddleware } from '../middleware/authMiddleware.js'
import { getInstagramSettings, updateInstagramSettings } from '../controllers/instagramSettingsController.js'

const router = Router()

router.use(authMiddleware)

router.get('/', getInstagramSettings)
router.patch('/', updateInstagramSettings)

export default router
