import { Router } from 'express'
import { authMiddleware } from '../middleware/authMiddleware.js'
import upload from '../middleware/upload.js'
import { listMedia, uploadMedia, deleteMedia } from '../controllers/mediaController.js'

const router = Router()

router.use(authMiddleware)

router.get('/', listMedia)
router.post('/', upload.single('file'), uploadMedia)
router.delete('/:id', deleteMedia)

export default router
