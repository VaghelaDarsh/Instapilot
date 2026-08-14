import { Router } from 'express'
import { authMiddleware } from '../middleware/authMiddleware.js'
import { listPosts, createPost, updatePost, deletePost, publishPost } from '../controllers/postController.js'

const router = Router()

router.use(authMiddleware)

router.get('/', listPosts)
router.post('/', createPost)
router.patch('/:id', updatePost)
router.delete('/:id', deletePost)
router.post('/:id/publish', publishPost)

export default router
