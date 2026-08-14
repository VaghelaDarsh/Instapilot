import { Router } from 'express'
import { authMiddleware, requireRole } from '../middleware/authMiddleware.js'
import { listMembers, inviteMember, removeMember } from '../controllers/teamController.js'

const router = Router()

router.use(authMiddleware)

router.get('/members', listMembers)
router.post('/invite', requireRole('owner', 'admin'), inviteMember)
router.delete('/members/:userId', requireRole('owner', 'admin'), removeMember)

export default router
