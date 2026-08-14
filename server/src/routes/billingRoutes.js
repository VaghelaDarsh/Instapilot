import { Router } from 'express'
import { authMiddleware } from '../middleware/authMiddleware.js'
import { getBillingOverview } from '../controllers/billingController.js'

const router = Router()

router.use(authMiddleware)

router.get('/', getBillingOverview)

export default router
