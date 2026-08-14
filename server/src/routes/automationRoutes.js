import { Router } from 'express'
import { authMiddleware } from '../middleware/authMiddleware.js'
import {
  listAutomations,
  getAutomation,
  createAutomation,
  updateAutomation,
  deleteAutomation,
  toggleAutomation,
} from '../controllers/automationController.js'

const router = Router()

router.use(authMiddleware)

router.get('/', listAutomations)
router.get('/:id', getAutomation)
router.post('/', createAutomation)
router.patch('/:id', updateAutomation)
router.patch('/:id/toggle', toggleAutomation)
router.delete('/:id', deleteAutomation)

export default router
