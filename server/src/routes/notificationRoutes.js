import { Router } from 'express'
import { authMiddleware } from '../middleware/authMiddleware.js'
import { listNotifications, markRead, markAllRead } from '../controllers/notificationController.js'

const router = Router()

router.use(authMiddleware)

router.get('/', listNotifications)
router.patch('/read-all', markAllRead)
router.patch('/:id/read', markRead)

export default router
