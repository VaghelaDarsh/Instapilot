import { Router } from 'express'
import healthRoutes from './health.routes.js'
import authRoutes from './authRoutes.js'
import instagramRoutes from './instagramRoutes.js'
import postRoutes from './postRoutes.js'
import automationRoutes from './automationRoutes.js'
import mediaRoutes from './mediaRoutes.js'
import analyticsRoutes from './analyticsRoutes.js'
import teamRoutes from './teamRoutes.js'
import notificationRoutes from './notificationRoutes.js'
import billingRoutes from './billingRoutes.js'
import studioRoutes from './studioRoutes.js'
import aiSettingsRoutes from './aiSettingsRoutes.js'
import instagramSettingsRoutes from './instagramSettingsRoutes.js'
import userRoutes from './userRoutes.js'

const router = Router()

router.use('/health', healthRoutes)
router.use('/auth', authRoutes)
router.use('/instagram-accounts', instagramRoutes)
router.use('/posts', postRoutes)
router.use('/automations', automationRoutes)
router.use('/media', mediaRoutes)
router.use('/analytics', analyticsRoutes)
router.use('/team', teamRoutes)
router.use('/notifications', notificationRoutes)
router.use('/billing', billingRoutes)
router.use('/studio', studioRoutes)
router.use('/ai-settings', aiSettingsRoutes)
router.use('/instagram-settings', instagramSettingsRoutes)
router.use('/users', userRoutes)

export default router
